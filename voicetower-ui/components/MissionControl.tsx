"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AlertCircle, Terminal, X } from "lucide-react";
import {
  controlAgent,
  createMission,
  getAgentDetail,
  getCurrentMission,
  getHealth,
  getMission,
  missionStreamUrl,
  replacePriorities,
  runAuditNow,
  sendDirective,
  simulateDrift,
  stopMission,
} from "@/lib/api";
import type { AgentDetail, AgentSummary, HealthStatus, Mission } from "@/lib/types";
import {
  formatCount,
  formatEventTime,
  formatModelLabel,
  formatScore,
} from "@/lib/format";
import { AgentCard } from "./AgentCard";
import { AgentInspector, type InspectorTab } from "./AgentInspector";
import { MissionLauncher } from "./MissionLauncher";
import { ConfirmDialog, RedirectModal } from "./Modals";
import { PrioritiesPanel } from "./PrioritiesPanel";
import { TelemetryHeader } from "./TelemetryHeader";
import { VoiceDock } from "./VoiceDock";

function eventTypePillClasses(eventType: string): string {
  switch (eventType) {
    case "drift_alert":
      return "border-rose-400/30 bg-rose-500/10 text-rose-300";
    case "audit_completed":
      return "border-emerald-400/25 bg-emerald-500/10 text-emerald-300";
    case "directive_applied":
      return "border-amber-400/25 bg-amber-500/10 text-amber-300";
    default:
      return "border-sky-400/25 bg-sky-500/10 text-sky-300";
  }
}

export function MissionControl() {
  const searchParams = useSearchParams();

  const [health, setHealth] = useState<HealthStatus | null>(null);
  const [mission, setMission] = useState<Mission | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [streamConnected, setStreamConnected] = useState(false);
  const [auditing, setAuditing] = useState(false);
  const [nowMs, setNowMs] = useState<number | null>(null);

  const [showNewModal, setShowNewModal] = useState(false);
  const [confirmStop, setConfirmStop] = useState(false);
  const [redirectTarget, setRedirectTarget] = useState<AgentSummary | null>(null);
  const [priorityHighlight, setPriorityHighlight] = useState(false);
  const [dismissedKeyWarning, setDismissedKeyWarning] = useState(false);

  const rawSelectedAgentId = searchParams.get("agent");
  const selectedAgentSummary =
    mission && rawSelectedAgentId
      ? (mission.agents.find((a) => a.id === rawSelectedAgentId) ?? null)
      : null;
  const selectedAgentId = selectedAgentSummary?.id ?? null;
  const rawTab = searchParams.get("tab") as InspectorTab | null;
  const activeTab: InspectorTab =
    rawTab && ["activity", "memory", "changelog", "artifacts", "audits"].includes(rawTab)
      ? rawTab
      : "activity";

  const [agentDetailsById, setAgentDetailsById] = useState<Record<string, AgentDetail>>({});
  const [detailLoadingId, setDetailLoadingId] = useState<string | null>(null);

  const setUrlSelection = useCallback(
    (agentId: string | null, tab: InspectorTab = activeTab) => {
      const next = new URLSearchParams(window.location.search);
      if (agentId) {
        next.set("agent", agentId);
        next.set("tab", tab);
      } else {
        next.delete("agent");
        next.delete("tab");
      }
      const qs = next.toString();
      const pathname = window.location.pathname || "/";
      window.history.replaceState(null, "", qs ? `${pathname}?${qs}` : pathname);
    },
    [activeTab]
  );

  const refreshMission = useCallback(async (missionId: string) => {
    try {
      const latest = await getMission(missionId);
      setMission(latest);
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : "Failed to refresh mission.");
    }
  }, []);

  const refreshAgentDetail = useCallback(
    async (missionId: string, agentId: string, silent = false) => {
      if (!silent) setDetailLoadingId(agentId);
      try {
        const detail = await getAgentDetail(missionId, agentId);
        setAgentDetailsById((prev) => ({ ...prev, [detail.id]: detail }));
      } catch {
        // keep any previously cached detail for this agent
      } finally {
        if (!silent) setDetailLoadingId((cur) => (cur === agentId ? null : cur));
      }
    },
    []
  );

  // Initial hydration
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [h, m] = await Promise.all([
          getHealth().catch(() => null),
          getCurrentMission().catch(() => null),
        ]);
        if (!active) return;
        setHealth(h);
        setMission(m);
        if (m && m.agents.length > 0) {
          const params = new URLSearchParams(window.location.search);
          const current = params.get("agent");
          if (!current || !m.agents.some((a) => a.id === current)) {
            params.set("agent", m.agents[0].id);
            if (!params.get("tab")) params.set("tab", "activity");
            window.history.replaceState(
              null,
              "",
              `${window.location.pathname || "/"}?${params.toString()}`
            );
          }
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const missionId = mission?.id ?? null;

  // Load selected agent detail when selection changes
  useEffect(() => {
    if (!missionId || !selectedAgentId) return;
    let cancelled = false;
    (async () => {
      setDetailLoadingId(selectedAgentId);
      try {
        const detail = await getAgentDetail(missionId, selectedAgentId);
        if (!cancelled) {
          setAgentDetailsById((prev) => ({ ...prev, [detail.id]: detail }));
        }
      } catch {
        // keep any previously cached detail for this agent
      } finally {
        if (!cancelled) {
          setDetailLoadingId((cur) => (cur === selectedAgentId ? null : cur));
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [missionId, selectedAgentId]);

  // Client clock ticker guarded after mount for hydration safety
  useEffect(() => {
    const tick = () => setNowMs(Date.now());
    const initId = window.setTimeout(tick, 0);
    const id = window.setInterval(tick, 1000);
    return () => {
      window.clearTimeout(initId);
      window.clearInterval(id);
    };
  }, []);

  const secondsToAudit =
    nowMs !== null && mission?.status === "running" && mission.next_audit_at
      ? Math.max(
          0,
          Math.round((new Date(mission.next_audit_at).getTime() - nowMs) / 1000)
        )
      : null;

  const visibleAgentDetail =
    selectedAgentId &&
    agentDetailsById[selectedAgentId]?.mission_id === mission?.id
      ? agentDetailsById[selectedAgentId]
      : null;
  const detailLoading = Boolean(
    selectedAgentId && detailLoadingId === selectedAgentId && !visibleAgentDetail
  );

  // Live SSE subscription
  const selectedRef = useRef<string | null>(selectedAgentId);
  useEffect(() => {
    selectedRef.current = selectedAgentId;
  }, [selectedAgentId]);

  useEffect(() => {
    if (!mission?.id) return;
    const mid = mission.id;
    const es = new EventSource(missionStreamUrl(mid));

    const handleRefresh = () => {
      void refreshMission(mid);
      if (selectedRef.current) {
        void refreshAgentDetail(mid, selectedRef.current, true);
      }
    };

    es.addEventListener("connected", () => setStreamConnected(true));
    es.addEventListener("agent_updated", (e) => {
      try {
        const msg = JSON.parse((e as MessageEvent).data) as { data: AgentSummary };
        setMission((prev) => {
          if (!prev || prev.id !== mid) return prev;
          const nextAgents = prev.agents.map((a) =>
            a.id === msg.data.id ? msg.data : a
          );
          const scored = nextAgents
            .map((a) => a.latest_score)
            .filter((s): s is number => s !== null);
          const avg =
            scored.length > 0
              ? Math.round((scored.reduce((x, y) => x + y, 0) / scored.length) * 100) /
                100
              : null;
          return { ...prev, agents: nextAgents, fleet_score: avg };
        });
        if (selectedRef.current === msg.data.id) {
          void refreshAgentDetail(mid, msg.data.id, true);
        }
      } catch {
        handleRefresh();
      }
    });
    es.addEventListener("audit_scheduled", (e) => {
      try {
        const msg = JSON.parse((e as MessageEvent).data) as {
          data: { next_audit_at: string };
        };
        setMission((prev) =>
          prev && prev.id === mid
            ? { ...prev, next_audit_at: msg.data.next_audit_at }
            : prev
        );
      } catch {
        handleRefresh();
      }
    });
    es.addEventListener("audit_completed", handleRefresh);
    es.addEventListener("priorities_updated", () => {
      setPriorityHighlight(true);
      window.setTimeout(() => setPriorityHighlight(false), 1800);
      handleRefresh();
    });
    es.addEventListener("agent_step", handleRefresh);
    es.addEventListener("drift_alert", handleRefresh);
    es.addEventListener("directive_applied", handleRefresh);
    es.addEventListener("mission_stopped", handleRefresh);

    es.onerror = () => {
      setStreamConnected(false);
    };

    return () => {
      es.close();
      setStreamConnected(false);
    };
  }, [mission?.id, refreshMission, refreshAgentDetail]);

  const handleLaunch = async (task: string, agentCount: number) => {
    setErrorBanner(null);
    const created = await createMission({ task, agent_count: agentCount });
    setAgentDetailsById({});
    setMission(created);
    setUrlSelection(created.agents[0]?.id ?? null, "activity");
  };

  const handleAuditNow = async () => {
    if (!mission) return;
    setAuditing(true);
    setErrorBanner(null);
    try {
      await runAuditNow(mission.id);
      await refreshMission(mission.id);
      if (selectedAgentId) {
        await refreshAgentDetail(mission.id, selectedAgentId, true);
      }
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : "LDM audit failed.");
    } finally {
      setAuditing(false);
    }
  };

  const handleStopMission = async () => {
    if (!mission) return;
    const stopped = await stopMission(mission.id);
    setMission(stopped);
  };

  const handleDirective = async (agentId: string, instruction: string) => {
    if (!mission) return;
    await sendDirective(mission.id, agentId, instruction, "ui");
    await refreshMission(mission.id);
    if (selectedAgentId === agentId) {
      await refreshAgentDetail(mission.id, agentId, true);
    }
  };

  const handleTogglePause = async (agent: AgentSummary) => {
    if (!mission) return;
    const action = agent.status === "paused" ? "resume" : "pause";
    await controlAgent(mission.id, agent.id, action);
    await refreshMission(mission.id);
    if (selectedAgentId === agent.id) {
      await refreshAgentDetail(mission.id, agent.id, true);
    }
  };

  const handleSimulateDrift = async (agent: AgentSummary) => {
    if (!mission) return;
    await simulateDrift(mission.id, agent.id);
    await refreshMission(mission.id);
    if (selectedAgentId === agent.id) {
      await refreshAgentDetail(mission.id, agent.id, true);
    }
  };

  const handleReplacePriorities = async (
    next: Array<{
      id?: string;
      title: string;
      description?: string;
      status?: "pending" | "active" | "done";
    }>
  ) => {
    if (!mission) return;
    const updated = await replacePriorities(mission.id, next);
    setMission((prev) => (prev ? { ...prev, priorities: updated } : prev));
  };

  const handleVoiceMutated = useCallback(
    (kind?: "priorities" | "agents" | "audit") => {
      if (!missionId) return;
      if (kind === "priorities") {
        setPriorityHighlight(true);
        window.setTimeout(() => setPriorityHighlight(false), 1800);
      }
      void refreshMission(missionId);
      if (selectedRef.current) {
        void refreshAgentDetail(missionId, selectedRef.current, true);
      }
    },
    [missionId, refreshMission, refreshAgentDetail]
  );

  if (loading) {
    return (
      <div className="vt-canvas flex min-h-screen items-center justify-center px-6">
        <div
          role="status"
          aria-live="polite"
          className="vt-panel rounded-xl px-5 py-3 text-sm text-slate-300"
        >
          Connecting to <span translate="no">VoiceTower</span> backend…
        </div>
      </div>
    );
  }

  if (!mission) {
    return <MissionLauncher onLaunch={handleLaunch} />;
  }

  const missingKeys: string[] = [];
  if (health && !health.fireworks_configured) missingKeys.push("FIREWORKS_API_KEY");
  if (health && !health.openrouter_configured) missingKeys.push("OPENROUTER_API_KEY");

  return (
    <div className="vt-canvas min-h-screen">
      <TelemetryHeader
        mission={mission}
        secondsToAudit={secondsToAudit}
        streamConnected={streamConnected}
        auditing={auditing}
        onAuditNow={handleAuditNow}
        onNewMission={() => setShowNewModal(true)}
        onStopMission={() => setConfirmStop(true)}
      />

      <main
        id="main-content"
        className="mx-auto max-w-[1600px] space-y-4 px-4 py-5 sm:px-6"
      >
        {missingKeys.length > 0 && !dismissedKeyWarning ? (
          <div
            role="status"
            className="flex items-start justify-between gap-3 rounded-xl border border-amber-500/35 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-200"
          >
            <div className="flex items-start gap-2.5">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" aria-hidden="true" />
              <p>
                Add{" "}
                <code translate="no" className="font-mono font-semibold">
                  {missingKeys.join(", ")}
                </code>{" "}
                to{" "}
                <code translate="no" className="font-mono">
                  voicetower-backend/.env
                </code>{" "}
                and restart FastAPI to enable live <span translate="no">DeepSeek</span> worker
                steps and <span translate="no">Nemotron 3.5 Decision 8B</span> scoring.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setDismissedKeyWarning(true)}
              aria-label="Dismiss API key notice"
              className="rounded p-1 text-amber-300/80 hover:bg-amber-500/20 hover:text-amber-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        ) : null}

        {errorBanner ? (
          <div
            role="alert"
            className="flex items-center justify-between gap-3 rounded-xl border border-rose-500/35 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-200"
          >
            <span>{errorBanner}</span>
            <button
              type="button"
              onClick={() => setErrorBanner(null)}
              aria-label="Dismiss error"
              className="rounded p-1 hover:bg-rose-500/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        ) : null}

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
          {/* Left/Center: Agent Fleet Grid + Mission Feed */}
          <div className={`space-y-4 ${selectedAgentId ? "xl:col-span-5" : "xl:col-span-8"}`}>
            <section aria-labelledby="fleet-heading">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                <h2
                  id="fleet-heading"
                  className="vt-scroll-target font-display text-sm font-semibold tracking-[-0.02em] text-slate-100"
                >
                  Agent Fleet ·{" "}
                  <span className="tabular-nums">{formatCount(mission.agents.length)}</span>
                </h2>
                <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                  <span translate="no">{formatModelLabel(health?.fireworks_model)}</span> ·
                  Threshold {formatScore(mission.drift_alert_threshold)}
                </span>
              </div>

              <div
                className={`grid grid-cols-1 gap-3 ${
                  selectedAgentId ? "md:grid-cols-2 xl:grid-cols-1" : "md:grid-cols-2"
                }`}
              >
                {mission.agents.map((agent) => (
                  <AgentCard
                    key={agent.id}
                    agent={agent}
                    selected={selectedAgentId === agent.id}
                    driftThreshold={mission.drift_alert_threshold}
                    onInspect={() => setUrlSelection(agent.id, activeTab)}
                    onRedirect={() => setRedirectTarget(agent)}
                    onTogglePause={() => void handleTogglePause(agent)}
                    onSimulateDrift={() => void handleSimulateDrift(agent)}
                  />
                ))}
              </div>
            </section>

            <section aria-labelledby="events-heading" className="vt-panel rounded-2xl p-4">
              <h2
                id="events-heading"
                className="vt-scroll-target flex items-center gap-2 font-display text-sm font-semibold tracking-[-0.02em] text-slate-100"
              >
                <Terminal className="h-3.5 w-3.5 text-sky-400" aria-hidden="true" />
                Live Telemetry Log
              </h2>
              {mission.recent_events.length === 0 ? (
                <p className="mt-3 text-xs text-slate-500">Waiting for agent telemetry…</p>
              ) : (
                <ul
                  className="mt-3 max-h-56 space-y-1.5 overflow-y-auto vt-scroll"
                  aria-live="polite"
                >
                  {mission.recent_events.slice(0, 18).map((evt) => (
                    <li
                      key={evt.id}
                      className="flex items-baseline gap-2.5 rounded-lg border border-white/[0.05] bg-[#080B12]/70 px-2.5 py-1.5 text-xs transition-colors hover:border-white/[0.09]"
                    >
                      <span className="shrink-0 font-mono text-[10px] text-slate-500 tabular-nums">
                        {formatEventTime(evt.created_at)}
                      </span>
                      <span
                        className={`shrink-0 rounded-md border px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wide ${eventTypePillClasses(evt.event_type)}`}
                      >
                        {evt.event_type.replaceAll("_", " ")}
                      </span>
                      <span
                        className="min-w-0 truncate text-slate-300"
                        title={evt.message}
                      >
                        {evt.message}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>

          {/* Optional Inspector Drawer Column */}
          {selectedAgentId ? (
            <div className="xl:col-span-4 xl:sticky xl:top-[5.5rem] xl:self-start">
              <AgentInspector
                key={selectedAgentId}
                detail={visibleAgentDetail}
                summary={selectedAgentSummary}
                loading={detailLoading}
                activeTab={activeTab}
                disableEscape={showNewModal || Boolean(redirectTarget) || confirmStop}
                onTabChange={(tab) => setUrlSelection(selectedAgentId, tab)}
                onClose={() => setUrlSelection(null)}
                onSendDirective={handleDirective}
              />
            </div>
          ) : null}

          {/* Right Column: Voice Commander + Priorities */}
          <div className={`space-y-4 ${selectedAgentId ? "xl:col-span-3" : "xl:col-span-4"}`}>
            <VoiceDock
              missionId={mission.id}
              elevenlabsConfigured={Boolean(health?.elevenlabs_configured ?? true)}
              onDataMutated={handleVoiceMutated}
            />
            <PrioritiesPanel
              priorities={mission.priorities}
              highlight={priorityHighlight}
              onReplace={handleReplacePriorities}
            />
          </div>
        </div>
      </main>

      {showNewModal ? (
        <MissionLauncher
          isModal
          onClose={() => setShowNewModal(false)}
          onLaunch={handleLaunch}
        />
      ) : null}

      <RedirectModal
        key={redirectTarget?.id ?? "closed"}
        agent={redirectTarget}
        open={Boolean(redirectTarget)}
        onClose={() => setRedirectTarget(null)}
        onSubmit={handleDirective}
      />

      <ConfirmDialog
        open={confirmStop}
        title="Stop Active Agent Fleet?"
        description={
          <>
            All autonomous <span translate="no">DeepSeek</span> worker loops and scheduled
            60-second <span translate="no">Nemotron</span> LDM audits for this mission will stop.
            Workspaces,{" "}
            <span translate="no" className="font-mono">
              MEMORY.md
            </span>
            ,{" "}
            <span translate="no" className="font-mono">
              CHANGELOG.md
            </span>
            , and audit history remain saved.
          </>
        }
        confirmLabel="Stop Fleet"
        onConfirm={handleStopMission}
        onClose={() => setConfirmStop(false)}
      />
    </div>
  );
}
