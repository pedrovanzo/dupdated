"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Dialog } from "@base-ui/react/dialog";
import { motion } from "motion/react";
import { BrainCircuit, Clock, Compass, Database, ExternalLink, FileAudio, Filter, HelpCircle, Lightbulb, Loader2, Tag, User } from "lucide-react";
import { Badge, Button, Card, EntityAvatar, SectionTitle } from "@/components/ui";
import { ItemRow } from "@/components/item-row";
import { RunPanel } from "@/components/run-panel";
import { channel, entity } from "@/lib/fixtures/sources";
import { mockResults } from "@/lib/mock-query";
import { runUsage, useRunStore } from "@/lib/run-store";
import type { Insight, Item } from "@/lib/types";

function InsightBlock({ insight }: { insight: Insight }) {
  return (
    <div className="mt-2 rounded-md border-l-2 border-primary/60 bg-muted/50 px-3 py-2 text-sm">
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <Lightbulb className="size-3.5 text-primary" />
        <Badge tone={insight.basis === "metadata" ? "warning" : "success"}>
          basis: {insight.basis}
          {insight.basis === "metadata" && " (title/description only)"}
        </Badge>
        <a href={insight.pointer.url} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-primary hover:underline">
          <ExternalLink className="size-3" />
          {insight.pointer.timestamp ? `jump to ${insight.pointer.timestamp}` : insight.pointer.section ? `section: ${insight.pointer.section}` : "open"}
        </a>
      </div>
      <p className="mt-1.5">
        <span className="font-medium">What&apos;s new:</span> {insight.whatsNew}
      </p>
      <p className="mt-0.5 text-muted-foreground">
        <span className="font-medium text-foreground">Why it matters:</span> {insight.whyItMatters}
      </p>
    </div>
  );
}

function ResultItem({
  item,
  insightsReady,
  selected,
  onSelect,
  extra,
  onTranscribe,
}: {
  item: Item;
  insightsReady: boolean;
  selected: boolean;
  onSelect: (v: boolean) => void;
  extra?: Insight;
  onTranscribe: () => Promise<void>;
}) {
  const [busy, setBusy] = useState(false);
  const insight = extra ?? (insightsReady ? item.insight : undefined);
  return (
    <div className="flex gap-3 py-2">
      <input type="checkbox" className="mt-3.5" checked={selected} disabled={!insight} onChange={(e) => onSelect(e.target.checked)} title="Include in Send to dmemory" />
      <div className="min-w-0 flex-1">
        <ItemRow item={item} showEntity />
        {insight && <InsightBlock insight={insight} />}
        {!insight && insightsReady && item.kind === "video" && (
          <Button
            size="sm"
            variant="outline"
            className="mt-1"
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              await onTranscribe();
              setBusy(false);
            }}
          >
            {busy ? <Loader2 className="size-3.5 animate-spin" /> : <FileAudio className="size-3.5" />}
            Transcribe with dtranscript (simulated)
          </Button>
        )}
        {!insight && insightsReady && item.kind === "social-preview" && (
          <p className="mt-1 text-xs text-muted-foreground">No insight: social posts are preview-only in v1.</p>
        )}
      </div>
    </div>
  );
}

export default function QueryPage() {
  const { id } = useParams<{ id: string }>();
  const { state } = useRunStore();
  const [selected, setSelected] = useState<Record<string, boolean>>({});
  const [transcribed, setTranscribed] = useState<Record<string, Insight>>({});
  const [sendOpen, setSendOpen] = useState(false);
  const [sent, setSent] = useState(false);

  const query = state.queries[id];
  if (!query) {
    return (
      <Card className="p-6 text-sm text-muted-foreground">
        Query not found. Mock runs live in memory only, so a page reload clears them. Try{" "}
        <Link href="/query/q-demo" className="text-primary underline">
          the demo query
        </Link>
        .
      </Card>
    );
  }
  const run = state.runs[query.runId];
  const { fetched, kept } = mockResults(query.parsed);
  const filterIdx = run.steps.findIndex((s) => s.role === "filter");
  const insightsIdx = run.steps.findIndex((s) => s.role === "insights");
  const filtered = run.steps[filterIdx]?.status === "done";
  const insightsReady = run.steps[insightsIdx]?.status === "done";
  const p = query.parsed;

  const chosen = kept.filter((i) => selected[i.id] && (transcribed[i.id] ?? i.insight));
  const ru = runUsage(run);
  const payload = {
    ritual: "import-dupdated",
    target: "dmemory/antechamber/<slug>.md (raw memory, source: \"dupdated\")",
    query: { text: query.text, parsed: p },
    runId: run.id,
    generatedAt: query.createdAt,
    usage: { totalTokens: Math.round(ru.total), costUsdEquivalent: Number(ru.costUsd.toFixed(4)) },
    items: chosen.map((i) => ({
      url: i.url,
      title: i.title,
      entity: entity(i.entityId)?.name,
      channel: channel(i.channelId)?.label,
      kind: i.kind,
      publishedAt: i.publishedAt,
      insight: transcribed[i.id] ?? i.insight,
    })),
  };

  return (
    <div className="space-y-6">
      <div>
        <div className="text-xs text-muted-foreground">Query</div>
        <h1 className="text-xl font-semibold">&ldquo;{query.text}&rdquo;</h1>
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          {p.entities.map((e) => (
            <Badge key={e} tone="primary">
              <User className="size-3" /> {entity(e)?.name}
            </Badge>
          ))}
          {p.unknown && (
            <Badge tone="warning">
              <HelpCircle className="size-3" /> unknown: {p.unknown}
            </Badge>
          )}
          <Badge>
            <Tag className="size-3" /> {p.subject}
          </Badge>
          <Badge>
            <Clock className="size-3" /> {p.window}
          </Badge>
          <Link href={`/runs/${run.id}`} className="ml-2 text-xs text-primary hover:underline">
            open full run panel →
          </Link>
        </div>
      </div>

      {p.unknown && (
        <Card className="flex flex-wrap items-center gap-3 border-warning/50 bg-warning/5 p-4">
          <HelpCircle className="size-5 text-warning" />
          <div className="flex-1 text-sm">
            <div className="font-medium">&ldquo;{p.unknown}&rdquo; is not in your trusted sources.</div>
            <div className="text-muted-foreground">dupdated doesn&apos;t guess. Discover and approve sources first, then ask again.</div>
          </div>
          <Link href={`/discover?topic=${encodeURIComponent(p.unknown)}`}>
            <Button size="sm">
              <Compass className="size-3.5" /> Discover sources?
            </Button>
          </Link>
        </Card>
      )}

      <RunPanel run={run} compact />

      {!p.unknown && (
        <section>
          <SectionTitle
            icon={<BrainCircuit className="size-4" />}
            right={
              <Button size="sm" disabled={chosen.length === 0} onClick={() => setSendOpen(true)}>
                <Database className="size-3.5" /> Send to dmemory ({chosen.length})
              </Button>
            }
          >
            Results
          </SectionTitle>
          {!filtered ? (
            <Card className="flex items-center gap-2 p-4 text-sm text-muted-foreground">
              <Loader2 className="size-4 animate-spin" /> Waiting for the filter step…
            </Card>
          ) : (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <div className="mb-2 flex items-center gap-2 text-xs text-muted-foreground">
                <Filter className="size-3.5" /> {fetched.length} fetched, {kept.length} kept on subject
                {!insightsReady && " · insights pending"}
                <span className="ml-auto flex -space-x-2">
                  {p.entities.map((e) => (
                    <EntityAvatar key={e} id={e} size={22} />
                  ))}
                </span>
              </div>
              <Card className="divide-y px-4">
                {kept.map((i) => (
                  <ResultItem
                    key={i.id}
                    item={i}
                    insightsReady={insightsReady}
                    selected={!!selected[i.id]}
                    onSelect={(v) => setSelected((s) => ({ ...s, [i.id]: v }))}
                    extra={transcribed[i.id]}
                    onTranscribe={() =>
                      new Promise((res) =>
                        setTimeout(() => {
                          setTranscribed((t) => ({
                            ...t,
                            [i.id]: {
                              whatsNew: "Placeholder: insight extracted from a simulated dtranscript transcript.",
                              whyItMatters: "Placeholder: with a transcript, the pointer can include a timestamp.",
                              pointer: { url: i.url, timestamp: "05:30" },
                              basis: "transcript",
                            },
                          }));
                          res();
                        }, 1800),
                      )
                    }
                  />
                ))}
              </Card>
              <p className="mt-2 text-xs text-muted-foreground">
                Insights are temporary. Only the ones you tick and send end up in dmemory.
              </p>
            </motion.div>
          )}
        </section>
      )}

      <Dialog.Root open={sendOpen} onOpenChange={(o) => { setSendOpen(o); if (!o) setSent(false); }}>
        <Dialog.Portal>
          <Dialog.Backdrop className="fixed inset-0 z-40 bg-black/40 backdrop-blur-[2px]" />
          <Dialog.Popup className="fixed top-1/2 left-1/2 z-50 flex max-h-[85vh] w-[min(94vw,44rem)] -translate-x-1/2 -translate-y-1/2 flex-col rounded-xl border bg-card p-5 shadow-2xl">
            <Dialog.Title className="flex items-center gap-2 font-semibold">
              <Database className="size-4 text-primary" /> Send to dmemory
            </Dialog.Title>
            <Dialog.Description className="mt-1 text-sm text-muted-foreground">
              Mock: this is the payload that would go to the <code>import-dupdated</code> ritual. Nothing is written.
            </Dialog.Description>
            <pre className="mt-3 flex-1 overflow-auto rounded-md bg-muted p-3 font-mono text-[11px] leading-relaxed">
              {JSON.stringify(payload, null, 2)}
            </pre>
            <div className="mt-4 flex items-center justify-end gap-2">
              {sent && <span className="text-sm text-success">Mock sent. No file was written.</span>}
              <Dialog.Close render={<Button variant="ghost" />}>Close</Dialog.Close>
              <Button onClick={() => setSent(true)} disabled={sent}>
                Send (mock)
              </Button>
            </div>
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}
