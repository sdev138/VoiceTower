"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ConversationProvider, useConversation } from "@elevenlabs/react";
import {
  Mic,
  MicOff,
  PhoneOff,
  Send,
  Volume2,
  Wrench,
} from "lucide-react";
import {
  controlAgent,
  getAgentDetail,
  getMissionSummary,
  getPriorities,
  getVoiceSignedUrl,
  mutatePriorities,
  runAuditNow,
  sendDirective,
} from "@/lib/api";
import type { TranscriptEntry } from "@/lib/types";

interface VoiceDockProps {
  missionId: string | null;
  elevenlabsConfigured: boolean;
  onDataMutated: (kind?: "priorities" | "agents" | "audit") => void;
}

function nowTimeLabel(): string {
  try {
    return new Intl.DateTimeFormat(undefined, {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    }).format(new Date());
  } catch {
    return "";
  }
}

function VoiceDockInner({
  missionId,
  elevenlabsConfigured,
  onDataMutated,
}: VoiceDockProps) {
  const missionIdRef = useRef<string | null>(missionId);
  const mutatedRef = useRef(onDataMutated);
  useEffect(() => {
    missionIdRef.current = missionId;
  }, [missionId]);
  useEffect(() => {
    mutatedRef.current = onDataMutated;
  }, [onDataMutated]);

  const [transcript, setTranscript] = useState<TranscriptEntry[]>([]);
  const [textInput, setTextInput] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [starting, setStarting] = useState(false);

  const pushEntry = useCallback(
    (role: TranscriptEntry["role"], text: string, toolName?: string) => {
      setTranscript((prev) => [
        ...prev.slice(-39),
        {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          role,
          text,
          toolName,
          timestamp: nowTimeLabel(),
        },
      ]);
    },
    []
  );

  const requireMission = () => {
    const mid = missionIdRef.current;
    if (!mid) {
      return { error: "No active mission is deployed yet." } as const;
    }
    return { mid } as const;
  };

  const conversation = useConversation({
    onConnect: () => {
      setError(null);
      setStarting(false);
    },
    onDisconnect: () => {
      setStarting(false);
    },
    onError: (msg) => {
      setError(typeof msg === "string" ? msg : "Voice connection error.");
      setStarting(false);
    },
    onMessage: (payload) => {
      pushEntry(payload.role === "user" ? "user" : "agent", payload.message);
    },
    clientTools: {
      get_fleet_status: async () => {
        const res = requireMission();
        if ("error" in res) return JSON.stringify(res);
        const summary = await getMissionSummary(res.mid);
        pushEntry("tool", "Fetched live fleet telemetry & LDM scores", "get_fleet_status");
        return JSON.stringify(summary);
      },
      get_agent_detail: async (params: Record<string, unknown>) => {
        const res = requireMission();
        if ("error" in res) return JSON.stringify(res);
        const agentRef = String(params.agent_ref ?? "");
        const detail = await getAgentDetail(res.mid, agentRef);
        pushEntry("tool", `Inspected ${detail.name} (MEMORY + CHANGELOG)`, "get_agent_detail");
        return JSON.stringify({
          name: detail.name,
          role: detail.role,
          status: detail.status,
          latest_score: detail.latest_score,
          drift_reason: detail.latest_drift_reason,
          current_action: detail.current_action,
          memory_excerpt: detail.memory_md.slice(-1200),
          changelog_excerpt: detail.changelog_md.slice(-1200),
          artifacts: detail.artifacts.map((a) => a.name),
        });
      },
      redirect_agent: async (params: Record<string, unknown>) => {
        const res = requireMission();
        if ("error" in res) return JSON.stringify(res);
        const agentRef = String(params.agent_ref ?? "");
        const instruction = String(params.instruction ?? "");
        const updated = await sendDirective(res.mid, agentRef, instruction, "voice");
        pushEntry("tool", `Redirected ${updated.name}: ${instruction}`, "redirect_agent");
        mutatedRef.current("agents");
        return JSON.stringify({ ok: true, agent: updated.name, status: updated.status });
      },
      control_agent: async (params: Record<string, unknown>) => {
        const res = requireMission();
        if ("error" in res) return JSON.stringify(res);
        const agentRef = String(params.agent_ref ?? "all");
        const action = String(params.action ?? "pause") as "pause" | "resume" | "stop";
        const updated = await controlAgent(res.mid, agentRef, action);
        pushEntry("tool", `Set ${agentRef} → ${action} (${updated.length} affected)`, "control_agent");
        mutatedRef.current("agents");
        return JSON.stringify({ ok: true, affected: updated.map((a) => ({ name: a.name, status: a.status })) });
      },
      list_priorities: async () => {
        const res = requireMission();
        if ("error" in res) return JSON.stringify(res);
        const items = await getPriorities(res.mid);
        pushEntry("tool", `Listed ${items.length} mission priorities`, "list_priorities");
        return JSON.stringify(items.map((p) => ({ rank: p.rank, title: p.title, status: p.status })));
      },
      update_priorities: async (params: Record<string, unknown>) => {
        const res = requireMission();
        if ("error" in res) return JSON.stringify(res);
        const operation = String(params.operation ?? "add") as
          | "set_all"
          | "add"
          | "remove"
          | "prioritize";
        const items = Array.isArray(params.items)
          ? params.items.map((x) => String(x))
          : [];
        const title = params.title ? String(params.title) : undefined;
        const updated = await mutatePriorities(res.mid, { operation, items, title });
        pushEntry(
          "tool",
          `Priorities (${operation}) → ${updated.length} items`,
          "update_priorities"
        );
        mutatedRef.current("priorities");
        return JSON.stringify({
          ok: true,
          priorities: updated.map((p) => ({ rank: p.rank, title: p.title })),
        });
      },
      run_alignment_check: async () => {
        const res = requireMission();
        if ("error" in res) return JSON.stringify(res);
        const audit = await runAuditNow(res.mid);
        pushEntry("tool", `Completed LDM audit across ${audit.count} agents`, "run_alignment_check");
        mutatedRef.current("audit");
        return JSON.stringify(audit);
      },
    },
  });

  const isConnected = conversation.status === "connected";
  const isConnecting = starting || conversation.status === "connecting";

  const handleStart = async () => {
    setError(null);
    setStarting(true);
    try {
      await navigator.mediaDevices.getUserMedia({ audio: true });
      const { signed_url } = await getVoiceSignedUrl();
      conversation.startSession({ signedUrl: signed_url });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to start ElevenLabs voice session. Check microphone permission."
      );
      setStarting(false);
    }
  };

  const handleSendText = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = textInput.trim();
    if (!cleaned || !isConnected) return;
    conversation.sendUserMessage(cleaned);
    pushEntry("user", cleaned);
    setTextInput("");
  };

  return (
    <section
      aria-labelledby="voice-commander-heading"
      className="flex flex-col rounded-2xl border border-zinc-800/90 bg-zinc-900/75 p-4"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <div
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${
              isConnected
                ? "border-sky-500/50 bg-sky-500/20 text-sky-300"
                : "border-zinc-700 bg-zinc-800/80 text-zinc-400"
            }`}
          >
            {conversation.isSpeaking ? (
              <Volume2 className="h-4.5 w-4.5" aria-hidden="true" />
            ) : (
              <Mic className="h-4.5 w-4.5" aria-hidden="true" />
            )}
          </div>
          <div className="min-w-0">
            <h2
              id="voice-commander-heading"
              className="truncate text-xs font-semibold uppercase tracking-wider text-zinc-100"
            >
              Voice Commander
            </h2>
            <p className="text-[11px] text-zinc-400">
              {isConnected
                ? conversation.isSpeaking
                  ? "Speaking briefing…"
                  : conversation.isMuted
                    ? "Mic muted"
                    : "Listening live…"
                : isConnecting
                  ? "Connecting…"
                  : "ElevenLabs standby"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1" aria-hidden="true">
          {[0, 1, 2, 3].map((i) => (
            <span
              key={i}
              className={`h-4 w-1 rounded-full ${
                isConnected && (conversation.isSpeaking || !conversation.isMuted)
                  ? "vt-eq-bar bg-sky-400"
                  : "bg-zinc-700"
              }`}
              style={{ animationDelay: `${i * 0.14}s` }}
            />
          ))}
        </div>
      </div>

      <div className="mt-3 flex items-center gap-2">
        {isConnected ? (
          <>
            <button
              type="button"
              onClick={() => conversation.setMuted(!conversation.isMuted)}
              aria-label={conversation.isMuted ? "Unmute microphone" : "Mute microphone"}
              className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
                conversation.isMuted
                  ? "border-amber-500/40 bg-amber-500/15 text-amber-200"
                  : "border-zinc-700 bg-zinc-800 text-zinc-100 hover:bg-zinc-700"
              }`}
            >
              {conversation.isMuted ? (
                <>
                  <MicOff className="h-3.5 w-3.5" aria-hidden="true" />
                  Unmute
                </>
              ) : (
                <>
                  <Mic className="h-3.5 w-3.5" aria-hidden="true" />
                  Mute
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => conversation.endSession()}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-rose-500/35 bg-rose-500/15 px-3 py-2 text-xs font-semibold text-rose-200 transition-colors hover:bg-rose-500/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
            >
              <PhoneOff className="h-3.5 w-3.5" aria-hidden="true" />
              End Briefing
            </button>
          </>
        ) : (
          <button
            type="button"
            disabled={isConnecting || !elevenlabsConfigured}
            onClick={handleStart}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-sky-500 px-4 py-2.5 text-xs font-semibold text-zinc-950 transition-colors hover:bg-sky-400 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
          >
            <Mic className="h-3.5 w-3.5" aria-hidden="true" />
            {isConnecting ? "Connecting…" : "Start Voice Briefing"}
          </button>
        )}
      </div>

      {!elevenlabsConfigured ? (
        <p className="mt-2.5 rounded-lg border border-amber-500/25 bg-amber-500/10 px-2.5 py-2 text-[11px] text-amber-200">
          Set <code className="font-mono">ELEVENLABS_AGENT_ID</code> in backend <code className="font-mono">.env</code> to enable voice briefings.
        </p>
      ) : null}

      {error ? (
        <p className="mt-2.5 rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-2 text-[11px] text-rose-200" role="alert">
          {error}
        </p>
      ) : null}

      <div
        aria-live="polite"
        className="mt-3 max-h-56 min-h-[112px] flex-1 space-y-2 overflow-y-auto rounded-xl border border-zinc-800/80 bg-zinc-950/75 p-2.5 vt-scroll"
      >
        {transcript.length === 0 ? (
          <p className="px-1 py-4 text-center text-[11px] leading-relaxed text-zinc-500">
            Ask: “Give me a fleet status report”, “Redirect Agent 2 back to security”, or “Make monitoring priority #1”.
          </p>
        ) : (
          transcript.map((item) =>
            item.role === "tool" ? (
              <div
                key={item.id}
                className="flex items-start gap-1.5 rounded-lg border border-sky-500/25 bg-sky-500/10 px-2.5 py-1.5 text-[11px] text-sky-200"
              >
                <Wrench className="mt-0.5 h-3 w-3 shrink-0 text-sky-400" aria-hidden="true" />
                <div className="min-w-0">
                  <span className="font-mono text-[10px] font-semibold text-sky-300">
                    {item.toolName}
                  </span>
                  <span className="ml-1.5 break-words text-sky-100/85">{item.text}</span>
                </div>
              </div>
            ) : (
              <div
                key={item.id}
                className={`rounded-lg px-2.5 py-1.5 text-xs leading-relaxed ${
                  item.role === "user"
                    ? "ml-6 bg-zinc-800 text-zinc-100"
                    : "mr-6 border border-zinc-800/80 bg-zinc-900 text-zinc-200"
                }`}
              >
                <span className="mb-0.5 block font-mono text-[10px] uppercase text-zinc-500">
                  {item.role === "user" ? "You" : "Commander"} · {item.timestamp}
                </span>
                <span className="break-words">{item.text}</span>
              </div>
            )
          )
        )}
      </div>

      <form onSubmit={handleSendText} className="mt-2.5 flex items-center gap-2">
        <label htmlFor="voice-text-command" className="sr-only">
          Send text message to voice agent
        </label>
        <input
          id="voice-text-command"
          name="voice_text"
          type="text"
          autoComplete="off"
          disabled={!isConnected}
          value={textInput}
          onChange={(e) => setTextInput(e.target.value)}
          placeholder={isConnected ? "Type a command to Commander…" : "Start briefing to type commands…"}
          className="min-w-0 flex-1 rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-1.5 text-xs text-zinc-100 placeholder:text-zinc-500 disabled:opacity-50 focus-visible:border-sky-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35"
        />
        <button
          type="submit"
          disabled={!isConnected || !textInput.trim()}
          aria-label="Send text command"
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-zinc-700 bg-zinc-800 text-zinc-200 transition-colors hover:bg-zinc-700 disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
        >
          <Send className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </form>
    </section>
  );
}

export function VoiceDock(props: VoiceDockProps) {
  return (
    <ConversationProvider>
      <VoiceDockInner {...props} />
    </ConversationProvider>
  );
}
