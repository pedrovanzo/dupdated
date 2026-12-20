// MOCK telemetry. In the real app this is aggregated from data/telemetry/YYYY-MM.jsonl.

export const TOKENS_BY_DAY: { day: string; parse: number; discover: number; filter: number; insights: number }[] = [
  { day: "12-14", parse: 1.2, discover: 0, filter: 6.1, insights: 14.2 },
  { day: "12-15", parse: 0.9, discover: 38.4, filter: 4.4, insights: 9.8 },
  { day: "12-16", parse: 1.6, discover: 0, filter: 8.2, insights: 21.5 },
  { day: "12-17", parse: 0.4, discover: 0, filter: 2.1, insights: 3.3 },
  { day: "12-18", parse: 2.1, discover: 12.9, filter: 9.7, insights: 28.0 },
  { day: "12-19", parse: 1.1, discover: 0, filter: 5.0, insights: 11.4 },
  { day: "12-20", parse: 1.8, discover: 0, filter: 7.3, insights: 17.6 },
];

export const TOKENS_BY_MODEL = [
  { model: "haiku", tokens: 61_400, calls: 94 },
  { model: "sonnet", tokens: 214_800, calls: 37 },
  { model: "opus", tokens: 0, calls: 0 },
];

export const YIELD = [
  { query: "latest Matt Pocock take on grill-me", fetched: 14, kept: 3 },
  { query: "latest Anthropic patches and LLM features", fetched: 22, kept: 9 },
  { query: "Kevin Powell container queries", fetched: 9, kept: 2 },
  { query: "frontend AI tooling this week", fetched: 31, kept: 6 },
];

export const ERRORS = [
  { at: "2026-12-20 09:14", kind: "schema-validation", detail: "filter agent returned a non-array `kept` field; retried once, ok" },
  { at: "2026-12-19 18:02", kind: "fetch", detail: "mp-x: social-blocked (HTTP 403, method: fetch)" },
  { at: "2026-12-18 11:40", kind: "rate-limit", detail: "subscription limit hit during insights step; run auto-paused" },
  { at: "2026-12-17 07:55", kind: "timeout", detail: "mg-yt feed: timeout after 15s" },
];

export const CONTROL_EVENTS = { pauses: 7, cancels: 2, budgetHits: 1, rateLimitHits: 1, gateEdits: 5 };
