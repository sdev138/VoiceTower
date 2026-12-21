import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  MINIMALIST_LIGHT_STUDIO_HTML,
  escapeHtml,
  minimalistLightStudioMockMission,
  minimalistLightStudioTheme,
  renderMinimalistLightStudioHtml,
  renderSparklineSvg,
} from "../Minimalist-Light-Studio-Demo";

describe("demo/Minimalist-Light-Studio-Demo", () => {
  it("exports Direction 3 porcelain/alabaster palette and ink contrast tokens", () => {
    assert.equal(minimalistLightStudioTheme.name, "Minimalist Light Studio");
    assert.equal(minimalistLightStudioTheme.palette.canvas, "#F7F8FA");
    assert.equal(minimalistLightStudioTheme.palette.surface, "#FFFFFF");
    assert.equal(minimalistLightStudioTheme.palette.inkPrimary, "#0F172A");
    assert.equal(minimalistLightStudioTheme.palette.voiceConsoleBg, "#0F172A");
  });

  it("provides realistic 3-agent mock mission including a drifting agent", () => {
    assert.equal(minimalistLightStudioMockMission.agents.length, 3);
    assert.equal(minimalistLightStudioMockMission.fleet_score, 0.73);
    assert.equal(minimalistLightStudioMockMission.drift_alert_threshold, 0.6);
    assert.ok(
      minimalistLightStudioMockMission.agents.some((a) => a.status === "drifting")
    );
    assert.ok(
      minimalistLightStudioMockMission.agents.some(
        (a) => a.drift_reason === "scope_creep" && a.score < 0.6
      )
    );
    assert.ok(minimalistLightStudioMockMission.priorities.length >= 3);
  });

  it("renders a valid standalone light-mode HTML5 preview adhering to web design guidelines", () => {
    const html = renderMinimalistLightStudioHtml();
    assert.equal(html, MINIMALIST_LIGHT_STUDIO_HTML);
    assert.ok(html.startsWith("<!DOCTYPE html>"));
    assert.ok(html.includes('name="theme-color" content="#F7F8FA"'));
    assert.ok(html.includes("color-scheme: light"));
    assert.ok(html.includes("prefers-reduced-motion: reduce"));
    assert.ok(html.includes("Next Agent Inspection"));
    assert.ok(html.includes("Voice Commander"));
    assert.ok(html.includes("tabular-nums"));
    assert.ok(html.includes('translate="no"'));
    assert.ok(html.includes("<svg"));
    assert.ok(!html.includes("transition: all"));
    assert.ok(html.includes('<html lang="en">'));
    assert.ok(html.includes('<meta charset="utf-8">'));
    assert.ok(html.includes('href="#main-content"'));
    assert.ok(html.includes(":focus-visible"));
    assert.ok(!html.includes("user-scalable=no"));
    assert.ok(!html.includes("outline: none"));
    assert.ok(html.trimEnd().endsWith("</html>"));
  });

  it("escapes HTML special characters and keeps SVG output injection-safe", () => {
    assert.equal(
      escapeHtml(`<script>alert("x" & 'y')</script>`),
      "&lt;script&gt;alert(&quot;x&quot; &amp; &#39;y&#39;)&lt;/script&gt;"
    );

    const svg = renderSparklineSvg(
      [0.9, 0.5, 1.2],
      0.6,
      '"><script>alert(1)</script>',
      'grad" onload="alert(1)'
    );
    assert.ok(svg.startsWith("<svg"));
    assert.ok(svg.includes("linearGradient"));
    assert.ok(svg.includes("stroke-dasharray"));
    assert.ok(svg.includes("<circle"));
    assert.ok(svg.includes("&lt;script&gt;"));
    assert.ok(!svg.includes("<script>"));
    assert.ok(!svg.includes('onload="alert(1)'));
    assert.ok(!svg.includes("NaN"));

    const emptySvg = renderSparklineSvg([], 0.6, "#059669", "empty-spark");
    assert.ok(emptySvg.startsWith("<svg"));
    assert.ok(emptySvg.includes("linearGradient"));
    assert.ok(!emptySvg.includes("NaN"));
  });
});
