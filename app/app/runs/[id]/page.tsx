"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Card } from "@/components/ui";
import { RunPanel } from "@/components/run-panel";
import { useRunStore } from "@/lib/run-store";

export default function RunPage() {
  const { id } = useParams<{ id: string }>();
  const { state } = useRunStore();
  const run = state.runs[id];
  if (!run) {
    return (
      <Card className="p-6 text-sm text-muted-foreground">
        Run not found. Mock runs live in memory only, so a page reload clears them. The real app saves them to <code>data/runs/&lt;id&gt;.json</code>.
      </Card>
    );
  }
  return (
    <div className="space-y-4">
      <div>
        <div className="text-xs text-muted-foreground">Run · {run.kind}</div>
        <h1 className="text-xl font-semibold">{run.title}</h1>
        {run.queryId && (
          <Link href={`/query/${run.queryId}`} className="text-xs text-primary hover:underline">
            ← back to query results
          </Link>
        )}
      </div>
      <RunPanel run={run} />
    </div>
  );
}
