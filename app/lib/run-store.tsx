"use client";

import { createContext, useContext, useEffect, useReducer, useRef } from "react";
import type { Query, Role, Run, RunLog, Step, Task } from "@/lib/types";
import { mockParse, mockResults } from "@/lib/mock-query";

/*
 * SIMULATED run engine (mock MVP). Mirrors the real design (Run > Step > Task, checkpoint
 * per task, pause at task boundaries, cancel per step/run, step-through gates vs autopilot
 * with a budget ceiling) but runs on client timers with scripted token counts. State lives
 * in React context, so it survives in-session navigation but not a page reload.
 */

const TICK_MS = 350;

export const DEFAULT_MODELS: Record<Role, string> = {
  parse: "haiku",
  discover: "sonnet",
  fetch: "—",
  filter: "haiku",
  insights: "sonnet",
  transcribe: "dtranscript",
};

const PRICE_PER_MTOK: Record<string, number> = { haiku: 1.5, sonnet: 6, opus: 30 };

let seq = 0;
const uid = (p: string) => `${p}-${Date.now().toString(36)}${(seq++).toString(36)}`;

function makeTask(label: string, targetTokens: number): Task {
  return {
    id: uid("t"),
    label,
    status: "queued",
    progress: 0,
    targetTokens,
    usage: { inputTokens: 0, outputTokens: 0, cacheReadInputTokens: 0 },
    costUsd: 0,
    durationMs: 0,
  };
}

function step(name: string, role: Role, kind: Step["kind"], tasks: Task[], model = DEFAULT_MODELS[role]): Step {
  return {
    name,
    role,
    model,
    kind,
    status: "pending",
    estimateTokens: tasks.reduce((s, t) => s + t.targetTokens, 0),
    tasks,
  };
}

export function buildQueryRun(text: string, opts: { mode: Run["mode"]; budgetTokens?: number; concurrency: number }) {
  const parsed = mockParse(text);
  const { fetched, kept } = mockResults(parsed);
  const runId = uid("run");
  const queryId = uid("q");
  const steps: Step[] = [
    step("Parse query", "parse", "agent", [makeTask(`parse "${text.slice(0, 40)}"`, 900)]),
    step(
      "Fetch channel feeds",
      "fetch",
      "code",
      parsed.entities.length ? parsed.entities.map((e) => makeTask(`fetch feeds: ${e}`, 0)) : [makeTask("no known entity: skip", 0)],
    ),
    step("Filter by subject", "filter", "agent", [makeTask(`filter ${fetched.length} items`, 2400 + fetched.length * 180)]),
    step(
      "Extract insights",
      "insights",
      "agent",
      kept.slice(0, 6).map((i) => makeTask(`insight: ${i.title.replace("[mock] ", "")}`, 5200)),
    ),
  ];
  const run: Run = {
    id: runId,
    kind: "query",
    title: text,
    queryId,
    mode: opts.mode,
    budgetTokens: opts.budgetTokens,
    concurrency: opts.concurrency,
    status: opts.mode === "step" ? "gated" : "running",
    current: 0,
    steps: steps.map((s, i) => (i === 0 ? { ...s, status: opts.mode === "step" ? "gated" : "running" } : s)),
    log: [{ at: Date.now(), text: `run created (${opts.mode === "step" ? "step-through" : `autopilot, budget ${opts.budgetTokens}`})` }],
    startedAt: Date.now(),
  };
  const query: Query = { id: queryId, text, parsed, runId, createdAt: new Date().toISOString() };
  return { run, query };
}

export function runUsage(run: Run) {
  let inputTokens = 0, outputTokens = 0, cacheReadInputTokens = 0, costUsd = 0;
  for (const s of run.steps)
    for (const t of s.tasks) {
      inputTokens += t.usage.inputTokens;
      outputTokens += t.usage.outputTokens;
      cacheReadInputTokens += t.usage.cacheReadInputTokens ?? 0;
      costUsd += t.costUsd;
    }
  return { usage: { inputTokens, outputTokens, cacheReadInputTokens }, costUsd, total: inputTokens + outputTokens + cacheReadInputTokens };
}

export function stepUsage(s: Step) {
  let inputTokens = 0, outputTokens = 0, cacheReadInputTokens = 0, costUsd = 0;
  for (const t of s.tasks) {
    inputTokens += t.usage.inputTokens;
    outputTokens += t.usage.outputTokens;
    cacheReadInputTokens += t.usage.cacheReadInputTokens ?? 0;
    costUsd += t.costUsd;
  }
  return { usage: { inputTokens, outputTokens, cacheReadInputTokens }, costUsd };
}

type State = { runs: Record<string, Run>; queries: Record<string, Query> };

type Action =
  | { type: "add"; run: Run; query?: Query }
  | { type: "tick" }
  | { type: "approve"; runId: string }
  | { type: "pause"; runId: string }
  | { type: "resume"; runId: string; budgetTokens?: number }
  | { type: "cancel-step"; runId: string }
  | { type: "cancel-run"; runId: string }
  | { type: "set-mode"; runId: string; mode: Run["mode"]; budgetTokens?: number }
  | { type: "set-concurrency"; runId: string; concurrency: number };

const log = (run: Run, text: string, tone?: RunLog["tone"]): RunLog[] => [...run.log, { at: Date.now(), text, tone }].slice(-80);

function advance(run: Run): Run {
  // Called when the current step finished (done or cancelled).
  const next = run.current + 1;
  if (next >= run.steps.length) return { ...run, status: "done", log: log(run, "run finished", "ok") };
  const gated = run.mode === "step";
  const steps = run.steps.map((s, i) => (i === next ? { ...s, status: gated ? ("gated" as const) : ("running" as const) } : s));
  return {
    ...run,
    current: next,
    steps,
    status: gated ? "gated" : "running",
    log: log(run, gated ? `gate: "${steps[next].name}" waiting for approval` : `step started: ${steps[next].name}`),
  };
}

function tickRun(run: Run): Run {
  if (run.status === "done" || run.status === "cancelled" || run.status === "gated") return run;
  const s = run.steps[run.current];
  if (!s || s.status !== "running") return run;

  let r = run;
  const tasks = s.tasks.map((t) => ({ ...t }));
  // In-flight tasks always progress, even while paused: pause only stops new tasks from starting.
  for (const t of tasks) {
    if (t.status !== "running") continue;
    const inc = s.kind === "code" ? 0.35 : 0.08 + Math.random() * 0.12;
    const prev = t.progress;
    t.progress = Math.min(1, t.progress + inc);
    t.durationMs += TICK_MS;
    if (t.targetTokens > 0) {
      const d = (t.progress - prev) * t.targetTokens;
      t.usage = {
        inputTokens: t.usage.inputTokens + d * 0.62,
        outputTokens: t.usage.outputTokens + d * 0.18,
        cacheReadInputTokens: (t.usage.cacheReadInputTokens ?? 0) + d * 0.2,
      };
      t.costUsd += (d / 1_000_000) * (PRICE_PER_MTOK[s.model] ?? 0);
    }
    if (t.progress >= 1) {
      t.status = "done";
      r = { ...r, log: log(r, `task done: ${t.label} (checkpoint saved)`, "ok") };
    }
  }
  // Start queued tasks only when the run is actively running.
  if (r.status === "running") {
    let running = tasks.filter((t) => t.status === "running").length;
    for (const t of tasks) {
      if (running >= r.concurrency) break;
      if (t.status === "queued") {
        t.status = "running";
        running++;
        r = { ...r, log: log(r, `task started: ${t.label}`) };
      }
    }
  }
  const stepDone = tasks.every((t) => t.status === "done" || t.status === "cancelled");
  r = { ...r, steps: r.steps.map((x, i) => (i === r.current ? { ...x, tasks, status: stepDone ? "done" : x.status } : x)) };

  if (r.mode === "autopilot" && r.budgetTokens && r.status === "running" && runUsage(r).total >= r.budgetTokens) {
    r = { ...r, status: "budget-paused", log: log(r, `budget ceiling reached (${r.budgetTokens} tokens): auto-paused`, "warn") };
  }
  if (stepDone) r = advance({ ...r, log: log(r, `step done: ${s.name}`, "ok") });
  return r;
}

function reducer(state: State, a: Action): State {
  if (a.type === "add") {
    return {
      runs: { ...state.runs, [a.run.id]: a.run },
      queries: a.query ? { ...state.queries, [a.query.id]: a.query } : state.queries,
    };
  }
  if (a.type === "tick") {
    let changed = false;
    const runs: Record<string, Run> = {};
    for (const [id, r] of Object.entries(state.runs)) {
      const n = tickRun(r);
      if (n !== r) changed = true;
      runs[id] = n;
    }
    return changed ? { ...state, runs } : state;
  }
  const run = state.runs[a.runId];
  if (!run) return state;
  let r = run;
  switch (a.type) {
    case "approve": {
      if (run.status !== "gated") return state;
      r = {
        ...run,
        status: "running",
        steps: run.steps.map((s, i) => (i === run.current ? { ...s, status: "running" } : s)),
        log: log(run, `gate approved: ${run.steps[run.current].name}`, "ok"),
      };
      break;
    }
    case "pause":
      if (run.status !== "running") return state;
      r = { ...run, status: "paused", log: log(run, "paused: in-flight tasks will finish, no new tasks start", "warn") };
      break;
    case "resume":
      if (run.status !== "paused" && run.status !== "budget-paused") return state;
      r = {
        ...run,
        status: "running",
        budgetTokens: a.budgetTokens ?? run.budgetTokens,
        log: log(run, `resumed${a.budgetTokens ? ` (budget raised to ${a.budgetTokens})` : ""}: finished tasks are skipped`),
      };
      break;
    case "cancel-step": {
      const s = run.steps[run.current];
      const killed = s.tasks.filter((t) => t.status === "running").length;
      const steps = run.steps.map((x, i) =>
        i === run.current
          ? { ...x, status: "cancelled" as const, tasks: x.tasks.map((t) => (t.status === "done" ? t : { ...t, status: "cancelled" as const })) }
          : x,
      );
      r = advance({ ...run, steps, status: run.status === "gated" ? "running" : run.status, log: log(run, `step cancelled: ${s.name} (${killed} in-flight killed)`, "warn") });
      break;
    }
    case "cancel-run":
      r = {
        ...run,
        status: "cancelled",
        steps: run.steps.map((x) =>
          x.status === "done"
            ? x
            : { ...x, status: "cancelled", tasks: x.tasks.map((t) => (t.status === "done" ? t : { ...t, status: "cancelled" as const })) },
        ),
        log: log(run, "run cancelled", "warn"),
      };
      break;
    case "set-mode":
      r = { ...run, mode: a.mode, budgetTokens: a.budgetTokens ?? run.budgetTokens, log: log(run, `mode: ${a.mode === "step" ? "step-through" : `autopilot (budget ${a.budgetTokens})`}`) };
      if (a.mode === "autopilot" && run.status === "gated") {
        r = { ...r, status: "running", steps: r.steps.map((s, i) => (i === r.current ? { ...s, status: "running" } : s)) };
      }
      break;
    case "set-concurrency":
      r = { ...run, concurrency: a.concurrency, log: log(run, `concurrency set to ${a.concurrency}`) };
      break;
  }
  return { ...state, runs: { ...state.runs, [r.id]: r } };
}

function seed(): State {
  // One finished demo run so /query/q-demo and /runs/run-demo render without starting anything.
  const { run, query } = buildQueryRun("latest Matt Pocock take on grill-me", { mode: "step", concurrency: 2 });
  const doneRun: Run = {
    ...run,
    id: "run-demo",
    queryId: "q-demo",
    status: "done",
    current: run.steps.length - 1,
    startedAt: Date.now() - 1000 * 60 * 42,
    steps: run.steps.map((s) => ({
      ...s,
      status: "done",
      tasks: s.tasks.map((t) => ({
        ...t,
        status: "done",
        progress: 1,
        durationMs: 2000 + Math.round(t.targetTokens / 2),
        usage: { inputTokens: t.targetTokens * 0.62, outputTokens: t.targetTokens * 0.18, cacheReadInputTokens: t.targetTokens * 0.2 },
        costUsd: (t.targetTokens / 1_000_000) * (PRICE_PER_MTOK[s.model] ?? 0),
      })),
    })),
    log: [{ at: Date.now() - 1000 * 60 * 42, text: "seeded demo run (mock)", tone: "ok" }],
  };
  return {
    runs: { [doneRun.id]: doneRun },
    queries: { "q-demo": { ...query, id: "q-demo", runId: "run-demo" } },
  };
}

const Ctx = createContext<{ state: State; dispatch: React.Dispatch<Action> } | null>(null);

export function RunStoreProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, seed);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  useEffect(() => {
    timer.current = setInterval(() => dispatch({ type: "tick" }), TICK_MS);
    return () => {
      if (timer.current) clearInterval(timer.current);
    };
  }, []);
  return <Ctx.Provider value={{ state, dispatch }}>{children}</Ctx.Provider>;
}

export function useRunStore() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useRunStore outside RunStoreProvider");
  return v;
}
