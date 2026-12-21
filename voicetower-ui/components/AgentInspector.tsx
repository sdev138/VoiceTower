"use client";

import { useEffect, useState } from "react";
import {
  Activity,
  FileCode2,
  FileText,
  History,
  Send,
  ShieldAlert,
  X,
} from "lucide-react";
import type { AgentDetail } from "@/lib/types";
import { getScoreTone } from "./ScoreSparkline";

export type InspectorTab = "activity" | "memory" | "changelog" | "artifacts" | "audits";

const TABS: Array<{ id: InspectorTab; label: string; icon: typeof Activity }> = [
  { id: "activity", label: "Activity", icon: Activity },
  { id: "memory", label: "MEMORY.md", icon: FileText },
  { id: "changelog", label: "CHANGELOG.md", icon: History },
  { id: "artifacts", label: "Artifacts", icon: FileCode2 },
  { id: "audits", label: "LDM Audits", icon: ShieldAlert },
];

function formatTime(iso: string): string {
  try {
    return new Intl.DateTimeFormat(undefined, {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function AgentInspector({
  detail,
  loading,
  activeTab,
  onTabChange,
  onClose,
  onSendDirective,
}: {
  detail: AgentDetail | null;
  loading: boolean;
  activeTab: InspectorTab;
  onTabChange: (tab: InspectorTab) => void;
  onClose: () => void;
  onSendDirective: (agentId: string, instruction: string) => Promise<void>;
}) {
  const [directive, setDirective] = useState("");
  const [sending, setSending] = useState(false);
  const [selectedArtifact, setSelectedArtifact] = useState<string | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const effectiveArtifactName =
    detail?.artifacts.some((a) => a.name === selectedArtifact)
      ? selectedArtifact
      : (detail?.artifacts[0]?.name ?? null);

  const handleDirective = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!detail || !directive.trim()) return;
    setSending(true);
    try {
      await onSendDirective(detail.id, directive.trim());
      setDirective("");
    } finally {
      setSending(false);
    }
  };

  const tone = getScoreTone(detail?.latest_score ?? null);
  const currentArtifact = detail?.artifacts.find(
    (a) => a.name === effectiveArtifactName
  );

  return (
    <aside
      aria-label="Agent inspector"
      className="flex h-full max-h-[calc(100vh-5.5rem)] flex-col overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900/95 shadow-xl overscroll-contain"
    >
      <div className="flex items-start justify-between gap-3 border-b border-zinc-800/80 px-4 py-3.5">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h2 className="truncate text-sm font-semibold text-zinc-100">
              {detail ? detail.name : loading ? "Loading…" : "Agent Inspector"}
            </h2>
            {detail ? (
              <span
                className={`rounded-md border px-2 py-0.5 font-mono text-xs font-semibold tabular-nums ${tone.bg} ${tone.border} ${tone.text}`}
              >
                {detail.latest_score !== null ? detail.latest_score.toFixed(2) : "—"}
              </span>
            ) : null}
          </div>
          {detail ? (
            <p className="mt-0.5 truncate text-xs text-zinc-400">{detail.role}</p>
          ) : null}
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close inspector"
          className="rounded-lg p-1.5 text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {detail ? (
        <>
          <div className="border-b border-zinc-800/70 bg-zinc-950/50 px-4 py-3">
            <p className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">
              Assigned Subtask
            </p>
            <p className="mt-1 text-xs leading-relaxed text-zinc-300">{detail.subtask}</p>
            <form onSubmit={handleDirective} className="mt-3 flex items-center gap-2">
              <label htmlFor="inspector-directive" className="sr-only">
                Send directive to {detail.name}
              </label>
              <input
                id="inspector-directive"
                name="inspector_directive"
                type="text"
                autoComplete="off"
                value={directive}
                onChange={(e) => setDirective(e.target.value)}
                placeholder={`Redirect ${detail.name}…`}
                className="min-w-0 flex-1 rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-1.5 text-xs text-zinc-100 placeholder:text-zinc-500 focus-visible:border-sky-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35"
              />
              <button
                type="submit"
                disabled={sending || !directive.trim()}
                className="inline-flex items-center gap-1 rounded-lg bg-sky-500 px-3 py-1.5 text-xs font-semibold text-zinc-950 transition-colors hover:bg-sky-400 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
              >
                <Send className="h-3 w-3" aria-hidden="true" />
                {sending ? "Sending…" : "Send"}
              </button>
            </form>
          </div>

          <div
            role="tablist"
            aria-label="Agent details sections"
            className="flex items-center gap-1 overflow-x-auto border-b border-zinc-800/80 px-3 py-2 vt-scroll"
          >
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onTabChange(tab.id)}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
                    active
                      ? "bg-zinc-800 text-zinc-100"
                      : "text-zinc-400 hover:bg-zinc-800/50 hover:text-zinc-200"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="flex-1 overflow-y-auto p-4 vt-scroll">
            {activeTab === "activity" ? (
              detail.events.length === 0 ? (
                <p className="text-xs text-zinc-500">No events logged yet.</p>
              ) : (
                <ul className="space-y-2.5">
                  {detail.events.map((evt) => (
                    <li
                      key={evt.id}
                      className="rounded-xl border border-zinc-800/80 bg-zinc-950/60 px-3 py-2.5"
                    >
                      <div className="flex items-center justify-between gap-2 text-[10px] font-mono text-zinc-500">
                        <span className="uppercase text-sky-400">
                          {evt.event_type.replaceAll("_", " ")}
                        </span>
                        <span className="tabular-nums">{formatTime(evt.created_at)}</span>
                      </div>
                      <p className="mt-1 break-words text-xs leading-relaxed text-zinc-200">
                        {evt.message}
                      </p>
                    </li>
                  ))}
                </ul>
              )
            ) : null}

            {activeTab === "memory" ? (
              <pre className="whitespace-pre-wrap break-words rounded-xl border border-zinc-800/80 bg-zinc-950 p-3.5 font-mono text-xs leading-relaxed text-zinc-200">
                {detail.memory_md || "(MEMORY.md is empty)"}
              </pre>
            ) : null}

            {activeTab === "changelog" ? (
              <pre className="whitespace-pre-wrap break-words rounded-xl border border-zinc-800/80 bg-zinc-950 p-3.5 font-mono text-xs leading-relaxed text-zinc-200">
                {detail.changelog_md || "(CHANGELOG.md is empty)"}
              </pre>
            ) : null}

            {activeTab === "artifacts" ? (
              detail.artifacts.length === 0 ? (
                <p className="rounded-xl border border-dashed border-zinc-800 p-6 text-center text-xs text-zinc-500">
                  No artifacts generated yet. Artifacts appear here as {detail.name} works.
                </p>
              ) : (
                <div className="space-y-3">
                  <div className="flex flex-wrap gap-1.5">
                    {detail.artifacts.map((art) => (
                      <button
                        key={art.name}
                        type="button"
                        onClick={() => setSelectedArtifact(art.name)}
                        className={`rounded-lg border px-2.5 py-1 font-mono text-[11px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
                          effectiveArtifactName === art.name
                            ? "border-sky-500/50 bg-sky-500/15 text-sky-200"
                            : "border-zinc-800 bg-zinc-950 text-zinc-400 hover:text-zinc-200"
                        }`}
                      >
                        {art.name}
                      </button>
                    ))}
                  </div>
                  {currentArtifact ? (
                    <div className="rounded-xl border border-zinc-800/80 bg-zinc-950 p-3.5">
                      <div className="mb-2 flex items-center justify-between text-[10px] font-mono text-zinc-500">
                        <span>{currentArtifact.name}</span>
                        <span className="tabular-nums">
                          {currentArtifact.size_bytes} bytes · {formatTime(currentArtifact.updated_at)}
                        </span>
                      </div>
                      <pre className="whitespace-pre-wrap break-words font-mono text-xs leading-relaxed text-zinc-200">
                        {currentArtifact.content}
                      </pre>
                    </div>
                  ) : null}
                </div>
              )
            ) : null}

            {activeTab === "audits" ? (
              detail.audit_history.length === 0 ? (
                <p className="rounded-xl border border-dashed border-zinc-800 p-6 text-center text-xs text-zinc-500">
                  No Nemotron 3.5 Decision 8B audits recorded yet. Audits run every minute or via Audit Now.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-zinc-800 text-[10px] uppercase tracking-wider text-zinc-500">
                        <th className="pb-2 pr-2 font-medium">Time</th>
                        <th className="pb-2 pr-2 font-medium">Score</th>
                        <th className="pb-2 pr-2 font-medium">Reason</th>
                        <th className="pb-2 font-medium text-right">Latency</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-800/60 font-mono tabular-nums">
                      {detail.audit_history.map((a) => {
                        const rowTone = getScoreTone(a.score);
                        return (
                          <tr key={a.id}>
                            <td className="py-2 pr-2 text-zinc-400">
                              {formatTime(a.checked_at)}
                            </td>
                            <td className={`py-2 pr-2 font-semibold ${rowTone.text}`}>
                              {a.score.toFixed(2)}
                            </td>
                            <td className="py-2 pr-2 font-sans text-zinc-300">
                              {(a.drift_reason || "—").replaceAll("_", " ")}
                            </td>
                            <td className="py-2 text-right text-zinc-400">
                              {a.latency_ms !== null ? `${a.latency_ms}ms` : "—"}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )
            ) : null}
          </div>
        </>
      ) : (
        <div className="flex flex-1 items-center justify-center p-8 text-center text-xs text-zinc-500">
          {loading ? "Loading agent workspace…" : "Select an agent card to inspect MEMORY.md, CHANGELOG.md, and LDM scores."}
        </div>
      )}
    </aside>
  );
}
