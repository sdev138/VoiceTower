export type AgentStatus = "working" | "drifting" | "paused" | "stopped" | "completed" | "initializing";

export interface HealthStatus {
  status: string;
  fireworks_configured: boolean;
  openrouter_configured: boolean;
  elevenlabs_configured: boolean;
  elevenlabs_agent_id: string;
  fireworks_model: string;
  openrouter_ldm_model: string;
  audit_interval_seconds: number;
  drift_alert_threshold: number;
}

export interface PriorityItem {
  id: string;
  rank: number;
  title: string;
  description: string;
  assigned_agent_id: string | null;
  status: string;
  updated_at: string;
}

export interface AuditScore {
  id: string;
  agent_id: string;
  score: number;
  alignment_tier: string | null;
  tier_score: number | null;
  drift_reason: string | null;
  confidence: number | null;
  latency_ms: number | null;
  cost_usd: number | null;
  checked_at: string;
}

export interface AgentEvent {
  id: string;
  agent_id: string | null;
  event_type: string;
  message: string;
  metadata: Record<string, unknown>;
  created_at: string;
}

export interface Artifact {
  name: string;
  content: string;
  updated_at: string;
  size_bytes: number;
}

export interface AgentSummary {
  id: string;
  mission_id: string;
  index_num: number;
  name: string;
  role: string;
  subtask: string;
  status: AgentStatus | string;
  current_action: string;
  latest_score: number | null;
  latest_drift_reason: string | null;
  drift_injected: boolean;
  step_count: number;
  score_history: number[];
  latest_changelog_line: string;
  created_at: string;
  updated_at: string;
}

export interface AgentDetail extends AgentSummary {
  memory_md: string;
  changelog_md: string;
  artifacts: Artifact[];
  audit_history: AuditScore[];
  events: AgentEvent[];
}

export interface Mission {
  id: string;
  task: string;
  agent_count: number;
  status: string;
  fleet_score: number | null;
  audit_interval_seconds: number;
  drift_alert_threshold: number;
  next_audit_at: string | null;
  created_at: string;
  updated_at: string;
  agents: AgentSummary[];
  priorities: PriorityItem[];
  recent_events: AgentEvent[];
}

export interface VoiceToolLog {
  id: string;
  toolName: string;
  summary: string;
  status: "ok" | "error";
  timestamp: string;
}

export interface TranscriptEntry {
  id: string;
  role: "user" | "agent" | "tool";
  text: string;
  timestamp: string;
  toolName?: string;
}
