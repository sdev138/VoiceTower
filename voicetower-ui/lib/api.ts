import type {
  AgentDetail,
  AgentSummary,
  HealthStatus,
  Mission,
  PriorityItem,
} from "./types";

export const API_BASE =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") || "http://localhost:8000";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
    cache: "no-store",
  });
  if (!res.ok) {
    let detail = `Request failed (${res.status})`;
    try {
      const body = (await res.json()) as { detail?: string };
      if (body.detail) detail = body.detail;
    } catch {
      // ignore non-JSON error bodies
    }
    throw new Error(detail);
  }
  return (await res.json()) as T;
}

export function getHealth(): Promise<HealthStatus> {
  return request<HealthStatus>("/api/health");
}

export function getCurrentMission(): Promise<Mission | null> {
  return request<Mission | null>("/api/missions/current");
}

export function getMission(missionId: string): Promise<Mission> {
  return request<Mission>(`/api/missions/${encodeURIComponent(missionId)}`);
}

export function createMission(payload: {
  task: string;
  agent_count: number;
  custom_roles?: string[];
}): Promise<Mission> {
  return request<Mission>("/api/missions", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function stopMission(missionId: string): Promise<Mission> {
  return request<Mission>(`/api/missions/${encodeURIComponent(missionId)}/stop`, {
    method: "POST",
  });
}

export function getMissionSummary(missionId: string): Promise<Record<string, unknown>> {
  return request<Record<string, unknown>>(
    `/api/missions/${encodeURIComponent(missionId)}/summary`
  );
}

export function runAuditNow(
  missionId: string
): Promise<{ results: Array<Record<string, unknown>>; count: number }> {
  return request(`/api/missions/${encodeURIComponent(missionId)}/audit`, {
    method: "POST",
  });
}

export function getAgentDetail(
  missionId: string,
  agentRef: string
): Promise<AgentDetail> {
  return request<AgentDetail>(
    `/api/missions/${encodeURIComponent(missionId)}/agents/${encodeURIComponent(agentRef)}`
  );
}

export function sendDirective(
  missionId: string,
  agentRef: string,
  instruction: string,
  source: "ui" | "voice" = "ui"
): Promise<AgentSummary> {
  return request<AgentSummary>(
    `/api/missions/${encodeURIComponent(missionId)}/agents/${encodeURIComponent(agentRef)}/directive`,
    {
      method: "POST",
      body: JSON.stringify({ instruction, source }),
    }
  );
}

export function controlAgent(
  missionId: string,
  agentRef: string,
  action: "pause" | "resume" | "stop"
): Promise<AgentSummary[]> {
  return request<AgentSummary[]>(
    `/api/missions/${encodeURIComponent(missionId)}/agents/${encodeURIComponent(agentRef)}/control`,
    {
      method: "POST",
      body: JSON.stringify({ action }),
    }
  );
}

export function simulateDrift(
  missionId: string,
  agentRef: string,
  topic?: string
): Promise<AgentSummary> {
  return request<AgentSummary>(
    `/api/missions/${encodeURIComponent(missionId)}/agents/${encodeURIComponent(agentRef)}/simulate-drift`,
    {
      method: "POST",
      body: JSON.stringify(topic ? { topic } : {}),
    }
  );
}

export function getPriorities(missionId: string): Promise<PriorityItem[]> {
  return request<PriorityItem[]>(
    `/api/missions/${encodeURIComponent(missionId)}/priorities`
  );
}

export function replacePriorities(
  missionId: string,
  priorities: Array<{
    id?: string | null;
    title: string;
    description?: string;
    assigned_agent_id?: string | null;
    status?: "pending" | "active" | "done";
  }>
): Promise<PriorityItem[]> {
  return request<PriorityItem[]>(
    `/api/missions/${encodeURIComponent(missionId)}/priorities`,
    {
      method: "PUT",
      body: JSON.stringify({ priorities }),
    }
  );
}

export function mutatePriorities(
  missionId: string,
  payload: {
    operation: "set_all" | "add" | "remove" | "prioritize";
    items?: string[];
    title?: string;
  }
): Promise<PriorityItem[]> {
  return request<PriorityItem[]>(
    `/api/missions/${encodeURIComponent(missionId)}/priorities/mutate`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    }
  );
}

export function getVoiceSignedUrl(): Promise<{ signed_url: string; agent_id: string }> {
  return request<{ signed_url: string; agent_id: string }>("/api/voice/signed-url");
}

export function missionStreamUrl(missionId: string): string {
  return `${API_BASE}/api/missions/${encodeURIComponent(missionId)}/stream`;
}
