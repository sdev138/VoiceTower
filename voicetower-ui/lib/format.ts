const scoreFormatter = new Intl.NumberFormat(undefined, {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const intFormatter = new Intl.NumberFormat(undefined, {
  maximumFractionDigits: 0,
});

const oneDecimalFormatter = new Intl.NumberFormat(undefined, {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

const timeFormatter = new Intl.DateTimeFormat(undefined, {
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
});

export function formatScore(score: number | null | undefined): string {
  if (score === null || score === undefined || !Number.isFinite(score)) {
    return "—";
  }
  return scoreFormatter.format(score);
}

export function formatCount(value: number): string {
  if (!Number.isFinite(value)) return "0";
  return intFormatter.format(value);
}

export function formatLatencyMs(ms: number | null | undefined): string {
  if (ms === null || ms === undefined || !Number.isFinite(ms) || ms < 0) {
    return "—";
  }
  return `${intFormatter.format(Math.round(ms))}\u00A0ms`;
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) {
    return "0\u00A0B";
  }
  if (bytes < 1024) {
    return `${intFormatter.format(Math.round(bytes))}\u00A0B`;
  }
  const kb = bytes / 1024;
  if (kb < 1024) {
    return `${oneDecimalFormatter.format(kb)}\u00A0KB`;
  }
  const mb = kb / 1024;
  return `${oneDecimalFormatter.format(mb)}\u00A0MB`;
}

export function formatEventTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return "";
  }
  try {
    return timeFormatter.format(date);
  } catch {
    return "";
  }
}

export function formatModelLabel(modelId?: string | null): string {
  if (!modelId || !modelId.trim()) {
    return "DeepSeek V4.1";
  }
  const slug = modelId.trim().split("/").pop() ?? modelId.trim();
  const normalized = slug
    .replace(/^deepseek-v(\d+)p(\d+)/i, "DeepSeek V$1.$2")
    .replaceAll("-", " ")
    .replace(/\bflash\b/gi, "Flash")
    .replace(/\bpro\b/gi, "Pro")
    .replace(/\binstruct\b/gi, "Instruct")
    .replace(/\s+/g, " ")
    .trim();
  return normalized || "DeepSeek V4.1";
}
