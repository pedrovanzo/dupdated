"use client";

import Link from "next/link";
import { Activity } from "lucide-react";
import { Badge, Card, SectionTitle } from "@/components/ui";
import { formatTokenCount } from "@/components/usage-line";
import { runUsage, useRunStore } from "@/lib/run-store";

export default function RunsPage() {
  const { state } = useRunStore();
  const runs = Object.values(state.runs).sort((a, b) => b.startedAt - a.startedAt);
  return (
    <div className="mx-auto max-w-3xl">
      <SectionTitle icon={<Activity className="size-4" />}>Runs (this session)</SectionTitle>
      <Card className="divide-y">
        {runs.map((r) => (
          <Link key={r.id} href={`/runs/${r.id}`} className="flex items-center gap-3 px-4 py-3 text-sm hover:bg-muted/50">
            <Badge tone={r.status === "done" ? "success" : r.status === "cancelled" ? "danger" : r.status.includes("paused") ? "warning" : "primary"}>
              {r.status}
            </Badge>
            <span className="min-w-0 flex-1 truncate">{r.title}</span>
            <span className="text-xs text-muted-foreground">
              step {Math.min(r.current + 1, r.steps.length)}/{r.steps.length}
            </span>
            <span className="w-16 text-right text-xs text-muted-foreground tabular-nums">{formatTokenCount(runUsage(r).total)} tok</span>
          </Link>
        ))}
      </Card>
    </div>
  );
}
