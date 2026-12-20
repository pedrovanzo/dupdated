import Link from "next/link";
import { ExternalLink, FileText, Mail, MessageSquare, Package, PlayCircle } from "lucide-react";
import type { Item, ItemKind } from "@/lib/types";
import { channel, entity } from "@/lib/fixtures/sources";
import { Badge, EntityAvatar } from "@/components/ui";

export const KIND_ICON: Record<ItemKind, typeof FileText> = {
  video: PlayCircle,
  post: FileText,
  release: Package,
  "social-preview": MessageSquare,
  newsletter: Mail,
};

export function ItemRow({ item, showEntity = false }: { item: Item; showEntity?: boolean }) {
  const Icon = KIND_ICON[item.kind];
  const ch = channel(item.channelId);
  const en = entity(item.entityId);
  return (
    <div className="group flex items-start gap-3 py-2.5">
      {showEntity ? <EntityAvatar id={item.entityId} size={28} /> : <Icon className="mt-0.5 size-4 shrink-0 text-muted-foreground" />}
      <div className="min-w-0 flex-1">
        <a
          href={item.url}
          target="_blank"
          rel="noreferrer"
          className="flex items-start gap-1 text-sm leading-snug font-medium hover:text-primary"
        >
          <span>{item.title}</span>
          <ExternalLink className="mt-0.5 size-3 shrink-0 opacity-0 transition group-hover:opacity-60" />
        </a>
        <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
          {showEntity && en && (
            <Link href={`/entities/${en.id}`} className="font-medium hover:text-foreground">
              {en.name}
            </Link>
          )}
          <span className="flex items-center gap-1">
            {showEntity && <Icon className="size-3" />}
            {ch?.label}
          </span>
          <span className="tabular-nums">{item.publishedAt}</span>
          {item.durationMin && <span>{item.durationMin} min</span>}
          {item.kind === "social-preview" && <Badge tone="warning">preview only, not fetched</Badge>}
        </div>
      </div>
    </div>
  );
}
