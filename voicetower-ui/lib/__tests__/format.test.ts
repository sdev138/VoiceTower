import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  formatBytes,
  formatCount,
  formatEventTime,
  formatLatencyMs,
  formatModelLabel,
  formatScore,
} from "../format";

describe("lib/format", () => {
  it("formats alignment scores with 2 decimals and handles null/NaN", () => {
    assert.equal(formatScore(0.9), "0.90");
    assert.equal(formatScore(1), "1.00");
    assert.equal(formatScore(0.456), "0.46");
    assert.equal(formatScore(null), "—");
    assert.equal(formatScore(undefined), "—");
    assert.equal(formatScore(Number.NaN), "—");
  });

  it("formats latency in milliseconds with non-breaking space and handles invalid inputs", () => {
    assert.equal(formatLatencyMs(245), "245\u00A0ms");
    assert.equal(formatLatencyMs(1250), "1,250\u00A0ms");
    assert.equal(formatLatencyMs(null), "—");
    assert.equal(formatLatencyMs(-10), "—");
    assert.equal(formatLatencyMs(Number.NaN), "—");
  });

  it("formats byte sizes with non-breaking space and clamps negatives", () => {
    assert.equal(formatBytes(0), "0\u00A0B");
    assert.equal(formatBytes(-42), "0\u00A0B");
    assert.equal(formatBytes(512), "512\u00A0B");
    assert.equal(formatBytes(2048), "2.0\u00A0KB");
    assert.equal(formatBytes(1_572_864), "1.5\u00A0MB");
  });

  it("formats counts using Intl.NumberFormat", () => {
    assert.equal(formatCount(8), "8");
    assert.equal(formatCount(1200), "1,200");
  });

  it("formats valid ISO timestamps and safely handles invalid strings", () => {
    const out = formatEventTime("2026-12-20T18:03:33.000Z");
    assert.ok(out.length >= 5 && out !== "Invalid Date");
    assert.equal(formatEventTime("not-a-date"), "");
  });

  it("formats Fireworks model IDs cleanly with sensible fallback", () => {
    assert.equal(
      formatModelLabel("accounts/fireworks/models/deepseek-v4p1-flash-1017"),
      "DeepSeek V4.1 Flash 1017"
    );
    assert.equal(
      formatModelLabel("accounts/fireworks/models/deepseek-v4p1-flash-1214"),
      "DeepSeek V4.1 Flash 1214"
    );
    assert.equal(formatModelLabel(null), "DeepSeek V4.1");
    assert.equal(formatModelLabel(""), "DeepSeek V4.1");
  });
});
