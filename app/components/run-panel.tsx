"use client";

import { useState } from "react";
import { motion } from "motion/react";
import {
  CheckCircle2,
  CircleDashed,
  CirclePause,
  Code2,
  Bot,
  Loader2,
  Pause,
  Play,
  ShieldCheck,
  Square,
  SkipForward,
  XCircle,
  Plane,
  Footprints,
} from "lucide-react";
import { Badge, Button, Card, ConfirmDialog, cx } from "@/components/ui";
import { StepConnector } from "@/components/step-pulses";
import { UsageLine, formatTokenCount, totalTokens } from "@/components/usage-line";
import { runUsage, stepUsage, useRunStore } from "@/lib/run-store";
import type { Run, Step } from "@/lib/types";

const STATUS_TONE: Record<Run["status"], "muted" | "primary" | "success" | "warning" | "danger"> = {
  gated: "primary",
  running: "primary",
  paused: "warning",
  "budget-paused": "warning",
  done: "success",
  cancelled: "danger",
};

function StepIcon({ s }: { s: Step }) {
  const cls = "size-[30px] p-1.5 rounded-full border bg-card";
  if (s.status === "done") return <CheckCircle2 className={cx(cls, "text-success")} />;
  if (s.status === "running") return <Loader2 className={cx(cls, "animate-spin text-primary")} />;
  if (s.status === "gated") return <ShieldCheck className={cx(cls, "text-primary")} />;
  if (s.status === "cancelled") return <XCircle className={cx(cls, "text-destructive")} />;
  return <CircleDashed className={cx(cls, "text-muted-foreground")} />;
}

export function RunPanel({ run, compact = false }: { run: Run; compact?: boolean }) {
  const { dispatch } = useRunStore();
  const [dialog, setDialog] = useState<null | "cancel-step" | "cancel-run" | "autopilot" | "raise-budget">(null);
  const [budgetInput, setBudgetInput] = useState(run.budgetTokens ?? 40000);
  const ru = runUsage(run);
  const cur = run.steps[run.current];
  const inFlight = cur?.tasks.filter((t) => t.status === "running") ?? [];
  const inFlightTokens = inFlight.reduce((s, t) => s + totalTokens(t.usage), 0);
  const finished = run.status === "done" || run.status === "cancelled";

  return (
    <Card className="overflow-hidden">
      <div className="flex flex-wrap items-center gap-2 border-b px-4 py-3">
        <Badge tone={STATUS_TONE[run.status]}>
          {run.status === "running" && <Loader2 className="size-3 animate-spin" />}
          {run.status.includes("paused") && <CirclePause className="size-3" />}
          {run.status}
        </Badge>
        <Badge>
          {run.mode === "step" ? <Footprints className="size-3" /> : <Plane className="size-3" />}
          {run.mode === "step" ? "step-through" : "autopilot"}
        </Badge>
        {run.mode === "autopilot" && run.budgetTokens && (
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            budget
            <div className="h-1.5 w-24 overflow-hidden rounded-full bg-muted">
              <div
                className={cx("h-full", ru.total >= run.budgetTokens ? "bg-destructive" : "bg-primary")}
                style={{ width: `${Math.min(100, (ru.total / run.budgetTokens) * 100)}%` }}
              />
            </div>
            <span className="tabular-nums">
              {formatTokenCount(ru.total)}/{formatTokenCount(run.budgetTokens)}
            </span>
          </div>
        )}
        <div className="ml-auto">
          <UsageLine label="run total" usage={ru.usage} costUsd={ru.costUsd} />
        </div>
      </div>

      {!finished && (
        <div className="flex flex-wrap items-center gap-2 border-b bg-muted/40 px-4 py-2">
          {run.status === "running" && (
            <Button size="sm" variant="outline" onClick={() => dispatch({ type: "pause", runId: run.id })} title="In-flight tasks finish; no new tasks start">
              <Pause className="size-3.5" /> Pause
            </Button>
          )}
          {run.status === "paused" && (
            <Button size="sm" onClick={() => dispatch({ type: "resume", runId: run.id })}>
              <Play className="size-3.5" /> Resume
            </Button>
          )}
          {run.status === "budget-paused" && (
            <Button size="sm" onClick={() => setDialog("raise-budget")}>
              <Play className="size-3.5" /> Raise budget & resume
            </Button>
          )}
          <Button size="sm" variant="ghost" onClick={() => setDialog("cancel-step")}>
            <SkipForward className="size-3.5" /> Cancel step
          </Button>
          <Button size="sm" variant="ghost" className="text-destructive" onClick={() => setDialog("cancel-run")}>
            <Square className="size-3.5" /> Cancel run
          </Button>
          <div className="mx-1 h-5 w-px bg-border" />
          {run.mode === "step" ? (
            <Button size="sm" variant="ghost" onClick={() => setDialog("autopilot")}>
              <Plane className="size-3.5" /> Switch to autopilot
            </Button>
          ) : (
            <Button size="sm" variant="ghost" onClick={() => dispatch({ type: "set-mode", runId: run.id, mode: "step" })}>
              <Footprints className="size-3.5" /> Switch to step-through
            </Button>
          )}
          <label className="ml-auto flex items-center gap-1.5 text-xs text-muted-foreground">
            concurrency
            <input
              type="range"
              min={1}
              max={6}
              value={run.concurrency}
              onChange={(e) => dispatch({ type: "set-concurrency", runId: run.id, concurrency: Number(e.target.value) })}
            />
            <span className="w-3 tabular-nums">{run.concurrency}</span>
          </label>
        </div>
      )}

      {run.status === "gated" && cur && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-wrap items-center gap-3 border-b bg-accent/50 px-4 py-3 text-sm">
          <ShieldCheck className="size-4 text-primary" />
          <div className="flex-1">
            <span className="font-medium">Gate: {cur.name}</span>
            <span className="text-muted-foreground">
              {" "}
              · {cur.tasks.length} task{cur.tasks.length === 1 ? "" : "s"} · {cur.kind === "code" ? "plain code, no tokens" : `~${formatTokenCount(cur.estimateTokens)} tokens (${cur.model})`}
            </span>
          </div>
          <Button size="sm" onClick={() => dispatch({ type: "approve", runId: run.id })}>
            Approve & continue
          </Button>
        </motion.div>
      )}

      <div className={cx("grid gap-0", !compact && "lg:grid-cols-[1fr_300px]")}>
        <div className="p-4">
          {run.steps.map((s, i) => {
            const su = stepUsage(s);
            const running = s.tasks.filter((t) => t.status === "running").length;
            return (
              <div key={s.name}>
                <div className="flex items-start gap-3">
                  <StepIcon s={s} />
                  <div className="min-w-0 flex-1 pt-1">
                    <div className="flex flex-wrap items-center gap-2 text-sm">
                      <span className="font-medium">{s.name}</span>
                      <Badge>
                        {s.kind === "agent" ? <Bot className="size-3" /> : <Code2 className="size-3" />}
                        {s.kind === "agent" ? `${s.role} · ${s.model}` : "code"}
                      </Badge>
                      {s.kind === "agent" && (
                        <span className="text-xs text-muted-foreground tabular-nums">
                          est. {formatTokenCount(s.estimateTokens)}
                        </span>
                      )}
                    </div>
                    {s.kind === "agent" && totalTokens(su.usage) > 0 && <UsageLine label="step" usage={su.usage} costUsd={su.costUsd} />}
                    {!compact && (s.status !== "pending" || s.tasks.some((t) => t.status !== "queued")) && (
                      <ul className="mt-2 space-y-1.5">
                        {s.tasks.map((t) => (
                          <li key={t.id} className="text-xs">
                            <div className="flex items-center gap-2">
                              <span
                                className={cx(
                                  "size-1.5 shrink-0 rounded-full",
                                  t.status === "done" && "bg-success",
                                  t.status === "running" && "animate-pulse bg-primary",
                                  t.status === "queued" && "bg-muted-foreground/40",
                                  t.status === "cancelled" && "bg-destructive",
                                )}
                              />
                              <span className={cx("min-w-0 flex-1 truncate", t.status === "cancelled" && "line-through opacity-60")}>{t.label}</span>
                              <span className="text-muted-foreground tabular-nums">{(t.durationMs / 1000).toFixed(1)}s</span>
                            </div>
                            {t.status === "running" && (
                              <div className="mt-1 ml-3.5 h-1 overflow-hidden rounded-full bg-muted">
                                <motion.div className="h-full bg-primary" animate={{ width: `${t.progress * 100}%` }} transition={{ ease: "linear" }} />
                              </div>
                            )}
                            {t.targetTokens > 0 && totalTokens(t.usage) > 0 && (
                              <div className="ml-3.5">
                                <UsageLine usage={t.usage} costUsd={t.costUsd} />
                              </div>
                            )}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
                {i < run.steps.length - 1 && <StepConnector pulses={running} done={s.status === "done"} />}
              </div>
            );
          })}
        </div>
        {!compact && (
          <div className="border-t p-4 lg:border-t-0 lg:border-l">
            <div className="mb-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">Task feed</div>
            <ol className="max-h-[420px] space-y-1 overflow-y-auto font-mono text-[11px]">
              {[...run.log].reverse().map((l, i) => (
                <li
                  key={i}
                  className={cx(
                    l.tone === "warn" && "text-warning",
                    l.tone === "ok" && "text-success",
                    !l.tone && "text-muted-foreground",
                  )}
                >
                  <span className="opacity-60" suppressHydrationWarning>
                    {new Date(l.at).toLocaleTimeString()}
                  </span>{" "}
                  {l.text}
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={dialog === "cancel-step"}
        onOpenChange={(o) => !o && setDialog(null)}
        title={`Cancel step "${cur?.name}"?`}
        danger
        confirmLabel="Cancel step"
        onConfirm={() => dispatch({ type: "cancel-step", runId: run.id })}
      >
        <p>
          {inFlight.length} in-flight task{inFlight.length === 1 ? "" : "s"} will be killed. The {formatTokenCount(inFlightTokens)} tokens they already used are lost.
        </p>
        <p>Finished tasks keep their checkpoints. The run moves on to the next step{run.mode === "step" ? " (behind its gate)" : ""}.</p>
      </ConfirmDialog>

      <ConfirmDialog
        open={dialog === "cancel-run"}
        onOpenChange={(o) => !o && setDialog(null)}
        title="Cancel the whole run?"
        danger
        confirmLabel="Cancel run"
        onConfirm={() => dispatch({ type: "cancel-run", runId: run.id })}
      >
        <p>
          All remaining steps stop. {inFlight.length} in-flight task{inFlight.length === 1 ? "" : "s"} will be killed (~{formatTokenCount(inFlightTokens)} tokens lost).
        </p>
        <p>Tokens spent so far: {formatTokenCount(ru.total)}. A cancelled run can&apos;t be resumed.</p>
      </ConfirmDialog>

      <ConfirmDialog
        open={dialog === "autopilot"}
        onOpenChange={(o) => !o && setDialog(null)}
        title="Switch to autopilot?"
        confirmLabel="Start autopilot"
        confirmDisabled={!budgetInput || budgetInput <= ru.total}
        onConfirm={() => dispatch({ type: "set-mode", runId: run.id, mode: "autopilot", budgetTokens: budgetInput })}
      >
        <p>No more gates: every remaining step runs to the end. A budget ceiling is required. The run auto-pauses when it reaches it, or on a rate limit.</p>
        <label className="flex items-center gap-2 text-foreground">
          Budget ceiling
          <input
            type="number"
            min={ru.total + 1000}
            step={1000}
            value={budgetInput}
            onChange={(e) => setBudgetInput(Number(e.target.value))}
            className="w-28 rounded border bg-background px-2 py-1 tabular-nums"
          />
          tokens (used so far: {formatTokenCount(ru.total)})
        </label>
      </ConfirmDialog>

      <ConfirmDialog
        open={dialog === "raise-budget"}
        onOpenChange={(o) => !o && setDialog(null)}
        title="Budget ceiling reached"
        confirmLabel="Raise & resume"
        confirmDisabled={budgetInput <= ru.total}
        onConfirm={() => dispatch({ type: "resume", runId: run.id, budgetTokens: budgetInput })}
      >
        <p>
          This run used {formatTokenCount(ru.total)} of its {formatTokenCount(run.budgetTokens ?? 0)} token budget. Raise the ceiling to keep going, or cancel instead.
        </p>
        <input
          type="number"
          step={1000}
          value={budgetInput}
          onChange={(e) => setBudgetInput(Number(e.target.value))}
          className="w-32 rounded border bg-background px-2 py-1 text-foreground tabular-nums"
        />
      </ConfirmDialog>
    </Card>
  );
}
