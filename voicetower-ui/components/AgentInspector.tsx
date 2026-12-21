"use client";

import { useEffect, useRef, useState } from "react";
import {
  Activity,
  FileCode2,
  FileText,
  History,
  Loader2,
  Send,
  ShieldAlert,
  X,
} from "lucide-react";
import type { AgentDetail, AgentSummary } from "@/lib/types";
import {
  formatBytes,
  formatEventTime,
  formatLatencyMs,
  formatScore,
} from "@/lib/format";
import { getScoreTone } from "./ScoreSparkline";

export type InspectorTab = "activity" | "memory" | "changelog" | "artifacts" | "audits";

const TABS: Array<{
  id: InspectorTab;
  label: string;
  icon: typeof Activity;
  noTranslate?: boolean;
}> = [
  { id: "activity", label: "Activity", icon: Activity },
  { id: "memory", label: "MEMORY.md", icon: FileText, noTranslate: true },
  { id: "changelog", label: "CHANGELOG.md", icon: History, noTranslate: true },
  { id: "artifacts", label: "Artifacts", icon: FileCode2 },
  { id: "audits", label: "LDM Audits", icon: ShieldAlert },
];

export function AgentInspector({
  detail,
  summary = null,
  loading,
  activeTab,
  disableEscape = false,
  onTabChange,
  onClose,
  onSendDirective,
}: {
  detail: AgentDetail | null;
  summary?: AgentSummary | null;
  loading: boolean;
  activeTab: InspectorTab;
  disableEscape?: boolean;
  onTabChange: (tab: InspectorTab) => void;
  onClose: () => void;
  onSendDirective: (agentId: string, instruction: string) => Promise<void>;
}) {
  const [directive, setDirective] = useState("");
  const [sending, setSending] = useState(false);
  const [directiveError, setDirectiveError] = useState<{
    agentId: string;
    message: string;
  } | null>(null);
  const [selectedArtifact, setSelectedArtifact] = useState<string | null>(null);
  const directiveInputRef = useRef<HTMLInputElement>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  useEffect(() => {
    if (disableEscape) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [disableEscape, onClose]);

  const agent = summary ?? detail ?? null;

  const effectiveArtifactName =
    detail?.artifacts.some((a) => a.name === selectedArtifact)
      ? selectedArtifact
      : (detail?.artifacts[0]?.name ?? null);

  const visibleDirectiveError =
    directiveError && agent && directiveError.agentId === agent.id
      ? directiveError.message
      : null;

  const handleDirective = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!agent || sending) return;
    const cleaned = directive.trim();
    if (!cleaned) {
      setDirectiveError({
        agentId: agent.id,
        message: "Enter a directive to redirect this agent.",
      });
      directiveInputRef.current?.focus();
      return;
    }
    setDirectiveError(null);
    setSending(true);
    try {
      await onSendDirective(agent.id, cleaned);
      setDirective("");
    } catch (err) {
      setDirectiveError({
        agentId: agent.id,
        message:
          err instanceof Error && err.message
            ? err.message
            : "Unable to send directive. Try again.",
      });
    } finally {
      setSending(false);
    }
  };

  const handleTabKeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    index: number
  ) => {
    let nextIndex: number;
    switch (e.key) {
      case "ArrowLeft":
        nextIndex = (index - 1 + TABS.length) % TABS.length;
        break;
      case "ArrowRight":
        nextIndex = (index + 1) % TABS.length;
        break;
      case "Home":
        nextIndex = 0;
        break;
      case "End":
        nextIndex = TABS.length - 1;
        break;
      default:
        return;
    }
    e.preventDefault();
    onTabChange(TABS[nextIndex].id);
    tabRefs.current[nextIndex]?.focus();
  };

  const tone = getScoreTone(agent?.latest_score ?? null);
  const currentArtifact = detail?.artifacts.find(
    (a) => a.name === effectiveArtifactName
  );

  return (
    <aside
      aria-label={agent ? `${agent.name} inspector` : "Agent inspector"}
      className={`vt-panel flex h-full max-h-[calc(100vh-5.5rem)] flex-col overflow-hidden rounded-2xl overscroll-contain transition-[border-color,box-shadow] xl:h-[calc(100vh-6.5rem)] xl:max-h-[calc(100vh-6.5rem)] ${
        agent ? "border-sky-400/45 bg-[#0D1320]/95 ring-1 ring-sky-400/20" : ""
      }`}
    >
      <div className="sticky top-0 z-10 flex shrink-0 items-start justify-between gap-3 border-b border-white/[0.07] bg-[#0b0f17]/90 px-4 py-3.5 backdrop-blur-md">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            {agent ? (
              <span className="shrink-0 rounded-md border border-sky-400/30 bg-sky-500/15 px-1.5 py-0.5 font-mono text-[10px] font-medium text-sky-200 tabular-nums">
                #{agent.index_num}
              </span>
            ) : null}
            <h2 className="truncate font-display text-sm font-semibold tracking-[-0.02em] text-slate-50">
              {agent ? agent.name : loading ? "Loading…" : "Agent Inspector"}
            </h2>
            {agent ? (
              <span
                className={`shrink-0 rounded-md border px-2 py-0.5 font-mono text-xs font-semibold tabular-nums ${tone.bg} ${tone.border} ${tone.text}`}
              >
                {formatScore(agent.latest_score)}
              </span>
            ) : null}
          </div>
          {agent ? (
            <p className="mt-0.5 truncate text-xs text-slate-400">{agent.role}</p>
          ) : null}
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close inspector"
          className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-white/[0.06] hover:text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {agent ? (
        <>
          <div className="shrink-0 border-b border-white/[0.06] bg-[#080B12]/60 px-4 py-3">
            <p className="text-[10px] font-medium uppercase tracking-wider text-slate-500">
              Assigned Subtask
            </p>
            <p className="mt-1 text-xs leading-relaxed text-slate-300">{agent.subtask}</p>
            <form onSubmit={handleDirective} className="mt-3">
              <div className="flex items-center gap-2">
                <label htmlFor="inspector-directive" className="sr-only">
                  Send directive to {agent.name}
                </label>
                <input
                  ref={directiveInputRef}
                  id="inspector-directive"
                  name="inspector_directive"
                  type="text"
                  autoComplete="off"
                  value={directive}
                  onChange={(e) => {
                    setDirective(e.target.value);
                    if (directiveError) setDirectiveError(null);
                  }}
                  placeholder={`Redirect ${agent.name}…`}
                  aria-invalid={visibleDirectiveError ? true : undefined}
                  aria-describedby={
                    visibleDirectiveError ? "inspector-directive-error" : undefined
                  }
                  className="min-w-0 flex-1 rounded-lg border border-white/[0.08] bg-[#080B12] px-3 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus-visible:border-sky-400/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/35"
                />
                <button
                  type="submit"
                  disabled={sending}
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-sky-500 px-3 py-1.5 text-xs font-semibold text-slate-950 transition-colors hover:bg-sky-400 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
                >
                  {sending ? (
                    <Loader2
                      className="h-3 w-3 animate-spin motion-reduce:animate-none"
                      aria-hidden="true"
                    />
                  ) : (
                    <Send className="h-3 w-3" aria-hidden="true" />
                  )}
                  {sending ? "Sending…" : "Send"}
                </button>
              </div>
              {visibleDirectiveError ? (
                <p
                  id="inspector-directive-error"
                  role="alert"
                  className="mt-1.5 text-[11px] text-rose-300"
                >
                  {visibleDirectiveError}
                </p>
              ) : null}
            </form>
          </div>

          <div
            role="tablist"
            aria-label="Agent details sections"
            className="flex shrink-0 items-center gap-1 overflow-x-auto border-b border-white/[0.07] px-3 py-2 vt-scroll"
          >
            {TABS.map((tab, index) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  ref={(el) => {
                    tabRefs.current[index] = el;
                  }}
                  id={`inspector-tab-${tab.id}`}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-controls={`inspector-panel-${tab.id}`}
                  tabIndex={active ? 0 : -1}
                  onClick={() => onTabChange(tab.id)}
                  onKeyDown={(e) => handleTabKeyDown(e, index)}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
                    active
                      ? "border-sky-400/25 bg-sky-500/15 text-sky-200"
                      : "border-transparent text-slate-400 hover:bg-white/[0.04] hover:text-slate-200"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span translate={tab.noTranslate ? "no" : undefined}>{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div
            role="tabpanel"
            id={`inspector-panel-${activeTab}`}
            aria-labelledby={`inspector-tab-${activeTab}`}
            tabIndex={0}
            className="flex-1 overflow-y-auto p-4 vt-scroll focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-sky-400/60"
          >
            {!detail ? (
              <div className="flex items-center justify-center gap-2 p-8 text-center text-xs text-slate-500">
                {loading ? (
                  <>
                    <Loader2
                      className="h-3.5 w-3.5 animate-spin motion-reduce:animate-none"
                      aria-hidden="true"
                    />
                    Loading agent workspace…
                  </>
                ) : (
                  "Unable to load workspace details for this agent."
                )}
              </div>
            ) : null}

            {detail && activeTab === "activity" ? (
              detail.events.length === 0 ? (
                <p className="text-xs text-slate-500">No events logged yet.</p>
              ) : (
                <ul className="space-y-2.5">
                  {detail.events.map((evt) => (
                    <li
                      key={evt.id}
                      className="rounded-xl border border-white/[0.07] bg-[#080B12]/70 px-3 py-2.5"
                    >
                      <div className="flex items-center justify-between gap-2 font-mono text-[10px] text-slate-500">
                        <span className="uppercase tracking-wider text-sky-400">
                          {evt.event_type.replaceAll("_", " ")}
                        </span>
                        <span className="tabular-nums">
                          {formatEventTime(evt.created_at) || "—"}
                        </span>
                      </div>
                      <p className="mt-1 break-words text-xs leading-relaxed text-slate-200">
                        {evt.message}
                      </p>
                    </li>
                  ))}
                </ul>
              )
            ) : null}

            {detail && activeTab === "memory" ? (
              <pre className="whitespace-pre-wrap break-words rounded-xl border border-white/[0.07] bg-[#080B12] p-3.5 font-mono text-xs leading-relaxed text-slate-200">
                {detail.memory_md || (
                  <>
                    (<span translate="no">MEMORY.md</span> is empty)
                  </>
                )}
              </pre>
            ) : null}

            {detail && activeTab === "changelog" ? (
              <pre className="whitespace-pre-wrap break-words rounded-xl border border-white/[0.07] bg-[#080B12] p-3.5 font-mono text-xs leading-relaxed text-slate-200">
                {detail.changelog_md || (
                  <>
                    (<span translate="no">CHANGELOG.md</span> is empty)
                  </>
                )}
              </pre>
            ) : null}

            {detail && activeTab === "artifacts" ? (
              detail.artifacts.length === 0 ? (
                <p className="rounded-xl border border-dashed border-white/[0.1] p-6 text-center text-xs text-slate-500">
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
                            ? "border-sky-400/40 bg-sky-500/15 text-sky-200"
                            : "border-white/[0.08] bg-[#080B12] text-slate-400 hover:text-slate-200"
                        }`}
                      >
                        <span translate="no">{art.name}</span>
                      </button>
                    ))}
                  </div>
                  {currentArtifact ? (
                    <div className="rounded-xl border border-white/[0.07] bg-[#080B12] p-3.5">
                      <div className="mb-2 flex items-center justify-between gap-2 font-mono text-[10px] text-slate-500">
                        <span translate="no" className="truncate">
                          {currentArtifact.name}
                        </span>
                        <span className="shrink-0 tabular-nums">
                          {formatBytes(currentArtifact.size_bytes)} ·{" "}
                          {formatEventTime(currentArtifact.updated_at) || "—"}
                        </span>
                      </div>
                      <pre className="whitespace-pre-wrap break-words font-mono text-xs leading-relaxed text-slate-200">
                        {currentArtifact.content}
                      </pre>
                    </div>
                  ) : null}
                </div>
              )
            ) : null}

            {detail && activeTab === "audits" ? (
              detail.audit_history.length === 0 ? (
                <p className="rounded-xl border border-dashed border-white/[0.1] p-6 text-center text-xs text-slate-500">
                  No <span translate="no">Nemotron 3.5 Decision 8B</span> audits recorded
                  yet. Audits run every minute or via Audit Now.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-white/[0.07] text-[10px] uppercase tracking-wider text-slate-500">
                        <th className="pb-2 pr-2 font-medium">Time</th>
                        <th className="pb-2 pr-2 font-medium">Score</th>
                        <th className="pb-2 pr-2 font-medium">Reason</th>
                        <th className="pb-2 text-right font-medium">Latency</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.06] font-mono tabular-nums">
                      {detail.audit_history.map((a) => {
                        const rowTone = getScoreTone(a.score);
                        return (
                          <tr key={a.id}>
                            <td className="py-2 pr-2 text-slate-400">
                              {formatEventTime(a.checked_at) || "—"}
                            </td>
                            <td className={`py-2 pr-2 font-semibold ${rowTone.text}`}>
                              {formatScore(a.score)}
                            </td>
                            <td className="py-2 pr-2 font-sans text-slate-300">
                              {(a.drift_reason || "—").replaceAll("_", " ")}
                            </td>
                            <td className="py-2 text-right text-slate-400">
                              {formatLatencyMs(a.latency_ms)}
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
        <div className="flex flex-1 items-center justify-center p-8 text-center text-xs text-slate-500">
          {loading ? (
            "Loading agent workspace…"
          ) : (
            <>
              Select an agent card to inspect <span translate="no">MEMORY.md</span>,{" "}
              <span translate="no">CHANGELOG.md</span>, and LDM scores.
            </>
          )}
        </div>
      )}
    </aside>
  );
}
