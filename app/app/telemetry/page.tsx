"use client";

import { motion } from "motion/react";
import { AlertTriangle, Gauge, HeartPulse, Coins, Filter, SlidersHorizontal } from "lucide-react";
import { Badge, Card, SectionTitle, cx } from "@/components/ui";
import { formatTokenCount } from "@/components/usage-line";
import { CONTROL_EVENTS, ERRORS, TOKENS_BY_DAY, TOKENS_BY_MODEL, YIELD } from "@/lib/fixtures/telemetry";
import { CHANNELS, entity } from "@/lib/fixtures/sources";

const ROLE_COLORS = {
  parse: "var(--graphics-1)",
  discover: "var(--graphics-2)",
  filter: "var(--graphics-3)",
  insights: "var(--graphics-4)",
} as const;
type RoleKey = keyof typeof ROLE_COLORS;

export default function TelemetryPage() {
  const max = Math.max(...TOKENS_BY_DAY.map((d) => d.parse + d.discover + d.filter + d.insights));
  const maxModel = Math.max(...TOKENS_BY_MODEL.map((m) => m.tokens), 1);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="flex items-center gap-2 text-xl font-semibold">
          <Gauge className="size-5 text-primary" /> Telemetry
        </h1>
        <p className="text-sm text-muted-foreground">
          Read-only. The real app aggregates <code>data/telemetry/YYYY-MM.jsonl</code>. All numbers here are mock.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <section>
          <SectionTitle icon={<Coins className="size-4" />}>Tokens per day, by role (k)</SectionTitle>
          <Card className="p-4">
            <div className="flex h-48 items-end gap-3">
              {TOKENS_BY_DAY.map((d, i) => {
                const total = d.parse + d.discover + d.filter + d.insights;
                return (
                  <div key={d.day} className="flex flex-1 flex-col items-center gap-1">
                    <span className="text-[10px] text-muted-foreground tabular-nums">{total.toFixed(0)}k</span>
                    <motion.div
                      className="flex w-full flex-col-reverse overflow-hidden rounded-t-md"
                      initial={{ height: 0 }}
                      animate={{ height: `${(total / max) * 150}px` }}
                      transition={{ delay: i * 0.05, type: "spring", bounce: 0.2 }}
                    >
                      {(Object.keys(ROLE_COLORS) as RoleKey[]).map((r) => (
                        <div key={r} style={{ height: `${(d[r] / total) * 100}%`, background: ROLE_COLORS[r] }} />
                      ))}
                    </motion.div>
                    <span className="text-[10px] text-muted-foreground">{d.day}</span>
                  </div>
                );
              })}
            </div>
            <div className="mt-3 flex flex-wrap gap-3 text-xs text-muted-foreground">
              {(Object.keys(ROLE_COLORS) as RoleKey[]).map((r) => (
                <span key={r} className="flex items-center gap-1.5">
                  <span className="size-2.5 rounded-sm" style={{ background: ROLE_COLORS[r] }} />
                  {r}
                </span>
              ))}
            </div>
          </Card>
        </section>

        <section>
          <SectionTitle>By model</SectionTitle>
          <Card className="space-y-3 p-4">
            {TOKENS_BY_MODEL.map((m) => (
              <div key={m.model} className="text-sm">
                <div className="flex justify-between">
                  <span>{m.model}</span>
                  <span className="text-muted-foreground tabular-nums">
                    {formatTokenCount(m.tokens)} · {m.calls} calls
                  </span>
                </div>
                <div className="mt-1 h-2 overflow-hidden rounded-full bg-muted">
                  <motion.div className="h-full bg-primary" initial={{ width: 0 }} animate={{ width: `${(m.tokens / maxModel) * 100}%` }} />
                </div>
              </div>
            ))}
          </Card>
          <SectionTitle icon={<SlidersHorizontal className="size-4" />}>
            <span className="mt-6 block">Controls</span>
          </SectionTitle>
          <Card className="grid grid-cols-2 gap-2 p-4 text-sm">
            {Object.entries(CONTROL_EVENTS).map(([k, v]) => (
              <div key={k}>
                <div className="text-lg font-semibold tabular-nums">{v}</div>
                <div className="text-xs text-muted-foreground">{k.replace(/([A-Z])/g, " $1").toLowerCase()}</div>
              </div>
            ))}
          </Card>
        </section>
      </div>

      <section>
        <SectionTitle icon={<Filter className="size-4" />}>Yield: items fetched vs kept by the filter</SectionTitle>
        <Card className="divide-y">
          {YIELD.map((y) => {
            const pct = y.kept / y.fetched;
            return (
              <div key={y.query} className="flex items-center gap-3 px-4 py-2.5 text-sm">
                <span className="min-w-0 flex-1 truncate">{y.query}</span>
                <div className="relative h-2 w-40 overflow-hidden rounded-full bg-muted">
                  <div className="absolute inset-y-0 left-0 bg-success" style={{ width: `${pct * 100}%` }} />
                </div>
                <span className="w-20 text-right text-xs text-muted-foreground tabular-nums">
                  {y.kept}/{y.fetched}
                </span>
                {pct < 0.2 && <Badge tone="warning">low yield</Badge>}
              </div>
            );
          })}
        </Card>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section>
          <SectionTitle icon={<HeartPulse className="size-4" />}>Channel health</SectionTitle>
          <Card className="divide-y">
            {CHANNELS.map((c) => {
              const f = c.health.consecutiveFailures;
              return (
                <div key={c.id} className="flex items-center gap-2 px-4 py-2 text-sm">
                  <span className={cx("size-2 rounded-full", f === 0 ? "bg-success" : f < 3 ? "bg-warning" : "bg-destructive")} />
                  <span className="flex-1 truncate">
                    {entity(c.entityId)?.name} · {c.label}
                  </span>
                  <span className="text-xs text-muted-foreground">last ok {c.health.lastOk}</span>
                  {f > 0 && <Badge tone={f >= 3 ? "danger" : "warning"}>{f} fails</Badge>}
                </div>
              );
            })}
          </Card>
        </section>
        <section>
          <SectionTitle icon={<AlertTriangle className="size-4" />}>Errors</SectionTitle>
          <Card className="divide-y">
            {ERRORS.map((e, i) => (
              <div key={i} className="px-4 py-2.5 text-sm">
                <div className="flex items-center gap-2">
                  <Badge tone={e.kind === "rate-limit" ? "warning" : "danger"}>{e.kind}</Badge>
                  <span className="text-xs text-muted-foreground tabular-nums">{e.at}</span>
                </div>
                <div className="mt-1 text-xs text-muted-foreground">{e.detail}</div>
              </div>
            ))}
          </Card>
        </section>
      </div>
    </div>
  );
}
