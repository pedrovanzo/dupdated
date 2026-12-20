"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { RefreshCw, Tag } from "lucide-react";
import { Button, Card, EntityAvatar, SectionTitle } from "@/components/ui";
import { ItemRow } from "@/components/item-row";
import { ENTITIES, topic } from "@/lib/fixtures/sources";
import { ITEMS } from "@/lib/fixtures/items";
import { TOPIC_ICON } from "@/lib/topic-icons";

export default function TopicPage() {
  const { id } = useParams<{ id: string }>();
  const t = topic(id);
  if (!t) return <p className="text-sm text-muted-foreground">Unknown topic: {id}</p>;
  const Icon = TOPIC_ICON[t.icon] ?? Tag;
  const entities = ENTITIES.filter((e) => e.topics.includes(t.id));
  const items = ITEMS.filter((i) => entities.some((e) => e.id === i.entityId)).sort((a, b) =>
    b.publishedAt.localeCompare(a.publishedAt),
  );

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_260px]">
      <div>
        <div className="mb-5 flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-xl bg-accent text-accent-foreground">
            <Icon className="size-5" />
          </span>
          <div>
            <h1 className="text-xl font-semibold">{t.name}</h1>
            <p className="text-sm text-muted-foreground">{t.description}</p>
          </div>
          <Button variant="outline" size="sm" className="ml-auto" title="Mock: would start a fetch run for this topic's channels">
            <RefreshCw className="size-3.5" /> Fetch updates
          </Button>
        </div>
        <Card className="divide-y px-4">
          {items.map((i) => (
            <ItemRow key={i.id} item={i} showEntity />
          ))}
          {items.length === 0 && <p className="py-6 text-sm text-muted-foreground">No items yet.</p>}
        </Card>
      </div>
      <aside>
        <SectionTitle>Sources in this topic</SectionTitle>
        <div className="space-y-2">
          {entities.map((e) => (
            <Link key={e.id} href={`/entities/${e.id}`} className="flex items-center gap-2 rounded-lg border bg-card p-2 text-sm hover:border-primary/50">
              <EntityAvatar id={e.id} size={26} />
              {e.name}
            </Link>
          ))}
          <Link href={`/discover?topic=${t.id}`} className="block text-xs text-primary hover:underline">
            + discover more sources for {t.name}
          </Link>
        </div>
      </aside>
    </div>
  );
}
