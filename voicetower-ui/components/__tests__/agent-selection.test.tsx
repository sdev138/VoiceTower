import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { renderToStaticMarkup } from "react-dom/server";
import type { AgentDetail, AgentSummary } from "@/lib/types";
import { AgentCard } from "../AgentCard";
import { AgentInspector } from "../AgentInspector";

function makeAgent(index: number, overrides: Partial<AgentSummary> = {}): AgentSummary {
  return {
    id: `agent-${index}`,
    mission_id: "mission-1",
    index_num: index,
    name: `Agent ${index}`,
    role: `Role ${index}`,
    subtask: `Subtask for agent ${index}`,
    status: "working",
    current_action: "Doing work",
    latest_score: 0.82,
    latest_drift_reason: null,
    drift_injected: false,
    step_count: 3,
    score_history: [0.8, 0.82],
    latest_changelog_line: "",
    created_at: "2026-12-20T00:00:00Z",
    updated_at: "2026-12-20T00:00:00Z",
    ...overrides,
  };
}

function makeDetail(index: number): AgentDetail {
  return {
    ...makeAgent(index),
    memory_md: `# MEMORY for ${index}`,
    changelog_md: `# CHANGELOG for ${index}`,
    artifacts: [],
    audit_history: [],
    events: [],
  };
}

const noop = () => {};

function renderCard(selected: boolean) {
  return renderToStaticMarkup(
    <AgentCard
      agent={makeAgent(2)}
      selected={selected}
      onInspect={noop}
      onRedirect={noop}
      onTogglePause={noop}
      onSimulateDrift={noop}
    />
  );
}

function renderInspector(
  detail: AgentDetail | null,
  loading: boolean,
  activeTab: "activity" | "memory" | "changelog" | "artifacts" | "audits" = "activity"
) {
  return renderToStaticMarkup(
    <AgentInspector
      detail={detail}
      summary={makeAgent(2)}
      loading={loading}
      activeTab={activeTab}
      onTabChange={noop}
      onClose={noop}
      onSendDirective={async () => {}}
    />
  );
}

describe("AgentCard selection", () => {
  it("renders a stretched, pressed Inspect button when selected", () => {
    const html = renderCard(true);
    assert.match(html, /data-selected="true"/);
    assert.match(html, /aria-pressed="true"/);
    assert.match(html, /Viewing/);
    assert.match(html, /after:inset-0/);
    assert.match(html, /border-sky-400\/55/);
  });

  it("renders an unpressed Inspect button when not selected", () => {
    const html = renderCard(false);
    assert.match(html, /data-selected="false"/);
    assert.match(html, /aria-pressed="false"/);
    assert.match(html, /Inspect/);
    assert.doesNotMatch(html, /Viewing/);
  });

  it("keeps secondary actions above the card overlay", () => {
    const html = renderCard(false);
    for (const label of ["Redirect", "Pause Agent 2", "Simulate drift on Agent 2"]) {
      const idx = html.indexOf(label);
      assert.ok(idx > -1, `${label} missing`);
      const buttonStart = html.lastIndexOf("<button", idx);
      const tag = html.slice(buttonStart, html.indexOf(">", buttonStart));
      assert.match(tag, /relative z-10/, `${label} not raised`);
    }
  });
});

describe("AgentInspector for any selected agent", () => {
  it("renders header, subtask, directive form and tabs from summary while detail loads", () => {
    const html = renderInspector(null, true);
    assert.match(html, /#2/);
    assert.match(html, /Agent 2/);
    assert.match(html, /Role 2/);
    assert.match(html, /Subtask for agent 2/);
    assert.match(html, /Redirect Agent 2/);
    for (const tab of ["Activity", "MEMORY.md", "CHANGELOG.md", "Artifacts", "LDM Audits"]) {
      assert.ok(html.includes(tab), `${tab} tab missing`);
    }
    assert.match(html, /ring-sky-400\/20/);
    assert.match(html, /Loading agent workspace…/);
  });

  it("renders CHANGELOG.md and MEMORY.md for a non-first agent", () => {
    const changelog = renderInspector(makeDetail(2), false, "changelog");
    assert.match(changelog, /# CHANGELOG for 2/);
    const memory = renderInspector(makeDetail(2), false, "memory");
    assert.match(memory, /# MEMORY for 2/);
  });
});
