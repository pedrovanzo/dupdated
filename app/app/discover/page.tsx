"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { motion } from "motion/react";
import { Check, Compass, Loader2, Rss, X } from "lucide-react";
import { Badge, Button, Card, cx } from "@/components/ui";
import { UsageLine } from "@/components/usage-line";
import type { ChannelType } from "@/lib/types";

type Proposal = {
  id: string;
  name: string;
  kind: "person" | "org";
  channels: { type: ChannelType; feed: boolean }[];
  reason: string;
  signal: "high" | "medium" | "low";
};

// MOCK: invented candidates. The real step is a Sonnet agent with WebSearch/WebFetch.
function mockProposals(topic: string): Proposal[] {
  const T = topic.trim() || "your topic";
  return [
    { id: "p1", name: `Example ${T} Weekly`, kind: "org", channels: [{ type: "newsletter", feed: true }, { type: "rss", feed: true }], reason: "Placeholder: curated weekly roundup with a stable RSS feed.", signal: "high" },
    { id: "p2", name: `Mock ${T} Educator`, kind: "person", channels: [{ type: "youtube", feed: true }, { type: "x", feed: false }], reason: "Placeholder: regular long-form teaching videos on the topic.", signal: "high" },
    { id: "p3", name: `Official ${T} Changelog (mock)`, kind: "org", channels: [{ type: "changelog", feed: false }, { type: "github-releases", feed: true }], reason: "Placeholder: primary source for releases and patches.", signal: "high" },
    { id: "p4", name: `${T} Aggregator Blog (mock)`, kind: "org", channels: [{ type: "rss", feed: true }], reason: "Placeholder: high volume, mostly reposts; may be noisy.", signal: "low" },
    { id: "p5", name: `Mock ${T} Podcast`, kind: "org", channels: [{ type: "rss", feed: true }], reason: "Placeholder: interviews; long items, transcripts needed for insights.", signal: "medium" },
  ];
}

function Discover() {
  const params = useSearchParams();
  const [topic, setTopic] = useState(params.get("topic") ?? "");
  const [loading, setLoading] = useState(false);
  const [proposals, setProposals] = useState<Proposal[] | null>(null);
  const [verdict, setVerdict] = useState<Record<string, "approve" | "reject">>({});
  const [saved, setSaved] = useState(false);

  const propose = () => {
    setLoading(true);
    setProposals(null);
    setVerdict({});
    setSaved(false);
    setTimeout(() => {
      setProposals(mockProposals(topic));
      setLoading(false);
    }, 1400);
  };

  const approved = Object.values(verdict).filter((v) => v === "approve").length;

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div>
        <h1 className="flex items-center gap-2 text-xl font-semibold">
          <Compass className="size-5 text-primary" /> Discover sources
        </h1>
        <p className="text-sm text-muted-foreground">
          Rare, explicit action. An agent proposes entities and channels, and you approve each one. Nothing is fetched until a source is approved.
        </p>
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          propose();
        }}
        className="flex gap-2"
      >
        <input
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          placeholder="topic, e.g. Rust, CSS, EV batteries"
          className="h-9 flex-1 rounded-md border bg-card px-3 text-sm outline-none focus:ring-2 focus:ring-ring"
        />
        <Button type="submit" disabled={!topic.trim() || loading}>
          {loading ? <Loader2 className="size-4 animate-spin" /> : <Compass className="size-4" />}
          Propose sources
        </Button>
      </form>
      <p className="text-xs text-muted-foreground">Estimate: ~1 agent call (sonnet, WebSearch+WebFetch), ~25k tokens. Max 10 proposals.</p>

      {loading && (
        <Card className="flex items-center gap-2 p-4 text-sm text-muted-foreground">
          <Loader2 className="size-4 animate-spin" /> Searching for solid sources (simulated)…
        </Card>
      )}

      {proposals && (
        <>
          <UsageLine label="discovery" usage={{ inputTokens: 16200, outputTokens: 3100, cacheReadInputTokens: 5400 }} costUsd={0.148} />
          <div className="space-y-3">
            {proposals.map((p, i) => {
              const v = verdict[p.id];
              return (
                <motion.div key={p.id} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.07 }}>
                  <Card
                    className={cx(
                      "p-4 transition",
                      v === "approve" && "border-success/60 bg-success/5",
                      v === "reject" && "opacity-50",
                    )}
                  >
                    <div className="flex items-start gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-medium">{p.name}</span>
                          <Badge>{p.kind}</Badge>
                          <Badge tone={p.signal === "high" ? "success" : p.signal === "medium" ? "warning" : "danger"}>
                            signal/noise: {p.signal}
                          </Badge>
                        </div>
                        <p className="mt-1 text-sm text-muted-foreground">{p.reason}</p>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {p.channels.map((c) => (
                            <Badge key={c.type} tone="primary">
                              {c.feed && <Rss className="size-3" />}
                              {c.type}
                              {!c.feed && " (no feed)"}
                            </Badge>
                          ))}
                        </div>
                      </div>
                      <div className="flex gap-1">
                        <Button size="sm" variant={v === "approve" ? "default" : "outline"} onClick={() => setVerdict((x) => ({ ...x, [p.id]: "approve" }))}>
                          <Check className="size-3.5" /> Approve
                        </Button>
                        <Button size="sm" variant={v === "reject" ? "danger" : "ghost"} onClick={() => setVerdict((x) => ({ ...x, [p.id]: "reject" }))}>
                          <X className="size-3.5" />
                        </Button>
                      </div>
                    </div>
                  </Card>
                </motion.div>
              );
            })}
          </div>
          <div className="flex items-center justify-end gap-3">
            {saved && <span className="text-sm text-success">Mock: {approved} sources would be added to the registry.</span>}
            <Button disabled={approved === 0} onClick={() => setSaved(true)}>
              Save {approved} approved
            </Button>
          </div>
        </>
      )}
    </div>
  );
}

export default function DiscoverPage() {
  return (
    <Suspense>
      <Discover />
    </Suspense>
  );
}
