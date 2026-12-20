"use client";

import { useState } from "react";
import Link from "next/link";
import { Bot, Settings, Tag } from "lucide-react";
import { Badge, Button, Card, EntityAvatar, SectionTitle } from "@/components/ui";
import { ENTITIES, TOPICS } from "@/lib/fixtures/sources";
import { DEFAULT_MODELS } from "@/lib/run-store";
import type { Role } from "@/lib/types";

const AGENT_ROLES: { role: Role; what: string; tools: string }[] = [
  { role: "parse", what: "Turn a question into {entities, subject, window}", tools: "none" },
  { role: "discover", what: "Propose entities and channels for a topic", tools: "WebSearch, WebFetch" },
  { role: "filter", what: "Keep items about the subject (batched)", tools: "none" },
  { role: "insights", what: "What's new, why it matters, and a pointer", tools: "WebFetch" },
];

export default function SettingsPage() {
  const [models, setModels] = useState<Record<string, string>>({ ...DEFAULT_MODELS });
  const [concurrency, setConcurrency] = useState(2);
  const [budget, setBudget] = useState(40000);
  const [saved, setSaved] = useState(false);

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <h1 className="flex items-center gap-2 text-xl font-semibold">
        <Settings className="size-5 text-primary" /> Settings
      </h1>

      <section>
        <SectionTitle icon={<Bot className="size-4" />}>Model per role</SectionTitle>
        <Card className="divide-y">
          {AGENT_ROLES.map((r) => (
            <div key={r.role} className="flex flex-wrap items-center gap-3 px-4 py-3 text-sm">
              <div className="min-w-0 flex-1">
                <div className="font-medium">{r.role}</div>
                <div className="text-xs text-muted-foreground">
                  {r.what} · tools: {r.tools}
                </div>
              </div>
              <select
                value={models[r.role]}
                onChange={(e) => setModels((m) => ({ ...m, [r.role]: e.target.value }))}
                className="rounded-md border bg-background px-2 py-1 text-sm"
              >
                {["haiku", "sonnet", "opus"].map((m) => (
                  <option key={m}>{m}</option>
                ))}
              </select>
            </div>
          ))}
        </Card>
        <p className="mt-2 text-xs text-muted-foreground">
          Agents run as <code>claude -p</code> on the local subscription (dev-only). You can also override models for a single run.
        </p>
      </section>

      <section>
        <SectionTitle>Run defaults</SectionTitle>
        <Card className="space-y-3 p-4 text-sm">
          <label className="flex items-center justify-between gap-3">
            Default concurrency
            <input type="range" min={1} max={6} value={concurrency} onChange={(e) => setConcurrency(Number(e.target.value))} />
            <span className="w-4 tabular-nums">{concurrency}</span>
          </label>
          <label className="flex items-center justify-between gap-3">
            Default autopilot budget ceiling (tokens)
            <input
              type="number"
              step={1000}
              value={budget}
              onChange={(e) => setBudget(Number(e.target.value))}
              className="w-28 rounded border bg-background px-2 py-1 tabular-nums"
            />
          </label>
        </Card>
      </section>

      <section>
        <SectionTitle icon={<Tag className="size-4" />}>Topics & sources</SectionTitle>
        <div className="space-y-2">
          {TOPICS.map((t) => (
            <Card key={t.id} className="flex flex-wrap items-center gap-3 p-3 text-sm">
              <span className="w-28 font-medium">{t.name}</span>
              <div className="flex flex-1 flex-wrap gap-1.5">
                {ENTITIES.filter((e) => e.topics.includes(t.id)).map((e) => (
                  <Link key={e.id} href={`/entities/${e.id}`}>
                    <Badge>
                      <EntityAvatar id={e.id} size={14} /> {e.name}
                    </Badge>
                  </Link>
                ))}
              </div>
              <Link href={`/discover?topic=${t.id}`} className="text-xs text-primary hover:underline">
                + discover
              </Link>
            </Card>
          ))}
        </div>
      </section>

      <div className="flex items-center justify-end gap-3">
        {saved && <span className="text-sm text-success">Mock: would write data/settings.json</span>}
        <Button onClick={() => setSaved(true)}>Save</Button>
      </div>
    </div>
  );
}
