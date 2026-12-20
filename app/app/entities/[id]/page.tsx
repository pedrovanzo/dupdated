"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import { AlertCircle, BellOff, Bell, CheckCircle2, Rss } from "lucide-react";
import { Badge, Button, Card, EntityAvatar, SectionTitle } from "@/components/ui";
import { ItemRow } from "@/components/item-row";
import { CHANNELS, entity } from "@/lib/fixtures/sources";
import { itemsFor } from "@/lib/fixtures/items";

export default function EntityPage() {
  const { id } = useParams<{ id: string }>();
  const e = entity(id);
  const [muted, setMuted] = useState(false);
  if (!e) return <p className="text-sm text-muted-foreground">Unknown source: {id}</p>;
  const channels = CHANNELS.filter((c) => c.entityId === e.id);
  const items = itemsFor(e.id);
  const s = e.stats;
  const stats = [
    { label: "surfaced", value: s.surfaced },
    { label: "opened", value: s.opened },
    { label: "insights", value: s.insights },
    { label: "sent to dmemory", value: s.sentToDmemory },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-4">
        <EntityAvatar id={e.id} size={56} />
        <div>
          <h1 className="text-2xl font-semibold">{e.name}</h1>
          <div className="mt-1 flex flex-wrap gap-1.5">
            <Badge>{e.kind}</Badge>
            {e.topics.map((t) => (
              <Badge key={t} tone="primary">#{t}</Badge>
            ))}
            {muted && <Badge tone="warning">muted</Badge>}
          </div>
        </div>
        <Button variant="outline" className="ml-auto" onClick={() => setMuted((m) => !m)}>
          {muted ? <Bell className="size-4" /> : <BellOff className="size-4" />}
          {muted ? "Unmute" : "Mute"}
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {stats.map((x) => (
          <Card key={x.label} className="p-3">
            <div className="text-2xl font-semibold tabular-nums">{x.value}</div>
            <div className="text-xs text-muted-foreground">{x.label}</div>
          </Card>
        ))}
      </div>
      <p className="-mt-3 text-xs text-muted-foreground">
        Usefulness: {Math.round((s.opened / s.surfaced) * 100)}% opened, {Math.round((s.sentToDmemory / s.surfaced) * 100)}% kept in dmemory (mock).
      </p>

      <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
        <section>
          <SectionTitle icon={<Rss className="size-4" />}>Channels</SectionTitle>
          <div className="space-y-2">
            {channels.map((c) => {
              const bad = c.health.consecutiveFailures > 0;
              return (
                <Card key={c.id} className="p-3 text-sm">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium">{c.label}</span>
                    {bad ? (
                      <Badge tone={c.health.consecutiveFailures >= 3 ? "danger" : "warning"}>
                        <AlertCircle className="size-3" />
                        {c.health.consecutiveFailures} failures
                      </Badge>
                    ) : (
                      <Badge tone="success">
                        <CheckCircle2 className="size-3" />
                        healthy
                      </Badge>
                    )}
                  </div>
                  <div className="mt-1 space-y-0.5 text-xs text-muted-foreground">
                    <div>type: {c.type}{c.feedUrl ? " · has feed (code fetch)" : " · no feed (agent fetch)"}</div>
                    <div>last ok: {c.health.lastOk} · ~{c.health.avgNewPerFetch} new/fetch</div>
                  </div>
                </Card>
              );
            })}
          </div>
        </section>
        <section>
          <SectionTitle>Recent items</SectionTitle>
          <Card className="divide-y px-4">
            {items.map((i) => (
              <ItemRow key={i.id} item={i} />
            ))}
          </Card>
        </section>
      </div>
    </div>
  );
}
