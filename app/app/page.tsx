"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import { ArrowRight, Clock, HelpCircle, Search, Sparkles, Tag, User } from "lucide-react";
import { TOPIC_ICON } from "@/lib/topic-icons";
import { DotField } from "@/components/dot-field";
import { Badge, Button, Card, EntityAvatar, SectionTitle, cx } from "@/components/ui";
import { ItemRow } from "@/components/item-row";
import { ENTITIES, TOPICS, entity } from "@/lib/fixtures/sources";
import { itemsFor } from "@/lib/fixtures/items";
import { mockParse } from "@/lib/mock-query";
import { buildQueryRun, useRunStore } from "@/lib/run-store";


const EXAMPLES = [
  "latest Matt Pocock take on grill-me",
  "latest Anthropic patches and new LLM features",
  "Kevin Powell container queries",
  "latest Theo takes on React",
];

export default function Home() {
  const router = useRouter();
  const { state, dispatch } = useRunStore();
  const [text, setText] = useState("");
  const [mode, setMode] = useState<"step" | "autopilot">("step");
  const [budget, setBudget] = useState(40000);
  const [concurrency, setConcurrency] = useState(2);

  const parsed = useMemo(() => (text.trim().length > 3 ? mockParse(text) : null), [text]);
  const busy = Object.values(state.runs).some((r) => r.status === "running");

  const submit = (q = text) => {
    if (!q.trim()) return;
    const { run, query } = buildQueryRun(q, { mode, budgetTokens: mode === "autopilot" ? budget : undefined, concurrency });
    dispatch({ type: "add", run, query });
    router.push(`/query/${query.id}`);
  };

  return (
    <div className="space-y-8">
      <section className="relative overflow-hidden rounded-2xl border bg-card px-6 py-10">
        <DotField active={busy} className="pointer-events-none absolute inset-0 h-full w-full" />
        <div className="relative mx-auto max-w-2xl">
          <h1 className="text-center text-2xl font-semibold tracking-tight">What do you need to catch up on?</h1>
          <p className="mt-1 text-center text-sm text-muted-foreground">
            Ask about your trusted sources. Runs go parse → fetch → filter → insights.
          </p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              submit();
            }}
            className="mt-5 flex items-center gap-2 rounded-xl border bg-background/90 p-1.5 shadow-sm backdrop-blur focus-within:ring-2 focus-within:ring-ring"
          >
            <Search className="ml-2 size-4 text-muted-foreground" />
            <input
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder='e.g. "latest Matt Pocock take on grill-me"'
              className="h-9 flex-1 bg-transparent text-sm outline-none"
            />
            <Button type="submit" disabled={!text.trim() || (mode === "autopilot" && !budget)}>
              Ask <ArrowRight className="size-4" />
            </Button>
          </form>

          <AnimatePresence>
            {parsed && (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="mt-3 flex flex-wrap items-center gap-1.5 text-xs"
              >
                <span className="text-muted-foreground">parsed (mock):</span>
                {parsed.entities.map((id) => (
                  <Badge key={id} tone="primary">
                    <User className="size-3" />
                    {entity(id)?.name}
                  </Badge>
                ))}
                {parsed.unknown && (
                  <Badge tone="warning">
                    <HelpCircle className="size-3" />
                    unknown: {parsed.unknown}
                  </Badge>
                )}
                <Badge>
                  <Tag className="size-3" />
                  {parsed.subject || "(everything)"}
                </Badge>
                <Badge>
                  <Clock className="size-3" />
                  {parsed.window}
                </Badge>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-3 text-xs">
            <div className="flex rounded-md border p-0.5">
              {(["step", "autopilot"] as const).map((m) => (
                <button
                  key={m}
                  onClick={() => setMode(m)}
                  className={cx("rounded px-2 py-1", mode === m ? "bg-muted font-medium" : "text-muted-foreground")}
                >
                  {m === "step" ? "Step-through" : "Autopilot"}
                </button>
              ))}
            </div>
            {mode === "autopilot" && (
              <label className="flex items-center gap-1.5">
                budget ceiling
                <input
                  type="number"
                  min={1000}
                  step={1000}
                  value={budget}
                  onChange={(e) => setBudget(Number(e.target.value))}
                  className="w-24 rounded border bg-background px-1.5 py-0.5 tabular-nums"
                />
                tokens <span className="text-destructive">*</span>
              </label>
            )}
            <label className="flex items-center gap-1.5">
              concurrency
              <input
                type="range"
                min={1}
                max={6}
                value={concurrency}
                onChange={(e) => setConcurrency(Number(e.target.value))}
              />
              <span className="w-3 tabular-nums">{concurrency}</span>
            </label>
          </div>

          <div className="mt-4 flex flex-wrap justify-center gap-1.5">
            {EXAMPLES.map((ex) => (
              <button
                key={ex}
                onClick={() => setText(ex)}
                className="rounded-full border bg-background/70 px-2.5 py-1 text-xs text-muted-foreground hover:text-foreground"
              >
                {ex}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section>
        <SectionTitle>Topics</SectionTitle>
        <div className="flex flex-wrap gap-2">
          {TOPICS.map((t) => {
            const Icon = TOPIC_ICON[t.icon] ?? Tag;
            return (
              <Link
                key={t.id}
                href={`/topics/${t.id}`}
                className="flex items-center gap-2 rounded-lg border bg-card px-3 py-2 text-sm hover:border-primary/50"
              >
                <Icon className="size-4 text-primary" />
                {t.name}
                <span className="text-xs text-muted-foreground">
                  {ENTITIES.filter((e) => e.topics.includes(t.id)).length}
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      <section>
        <SectionTitle icon={<Sparkles className="size-4" />}>What&apos;s new, by source</SectionTitle>
        <div className="grid gap-4 md:grid-cols-2">
          {ENTITIES.map((e, idx) => (
            <motion.div
              key={e.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
            >
              <Card className="p-4">
                <div className="flex items-center gap-3">
                  <EntityAvatar id={e.id} />
                  <div className="min-w-0 flex-1">
                    <Link href={`/entities/${e.id}`} className="font-medium hover:text-primary">
                      {e.name}
                    </Link>
                    <div className="flex flex-wrap gap-1 text-xs text-muted-foreground">
                      {e.topics.map((t) => (
                        <span key={t}>#{t}</span>
                      ))}
                    </div>
                  </div>
                  <Badge tone="primary">{itemsFor(e.id).length} new</Badge>
                </div>
                <div className="mt-2 divide-y">
                  {itemsFor(e.id)
                    .slice(0, 3)
                    .map((i) => (
                      <ItemRow key={i.id} item={i} />
                    ))}
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  );
}
