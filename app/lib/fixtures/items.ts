import type { Insight, Item } from "@/lib/types";

// MOCK DATA. Every item, title and insight below is invented placeholder content. None of
// it describes anything a real person or company actually published or said.

const ins = (
  whatsNew: string,
  whyItMatters: string,
  url: string,
  basis: Insight["basis"],
  timestamp?: string,
  section?: string,
): Insight => ({ whatsNew, whyItMatters, pointer: { url, timestamp, section }, basis });

export const ITEMS: Item[] = [
  {
    id: "i1", channelId: "mp-yt", entityId: "matt-pocock", kind: "video", durationMin: 14,
    url: "https://example.com/mp/video/grill-me-skill", publishedAt: "2026-12-18",
    title: "[mock] Video: interview-style planning skills for coding agents",
    tags: ["grill-me", "skills", "agents", "planning"],
    insight: ins(
      "Placeholder: walkthrough of an interview-first planning workflow for agents.",
      "Placeholder: relevant to how you shape plans before building (you use grill-me).",
      "https://example.com/mp/video/grill-me-skill", "transcript", "03:12",
    ),
  },
  {
    id: "i2", channelId: "mp-news", entityId: "matt-pocock", kind: "newsletter",
    url: "https://example.com/mp/newsletter/42", publishedAt: "2026-12-16",
    title: "[mock] Newsletter #42: notes on agent skills and type-safe tooling",
    tags: ["skills", "agents", "typescript"],
    insight: ins(
      "Placeholder: newsletter issue grouping several skill-related links.",
      "Placeholder: a quick index into recent material on the same subject.",
      "https://example.com/mp/newsletter/42", "content", undefined, "Section 2",
    ),
  },
  {
    id: "i3", channelId: "mp-x", entityId: "matt-pocock", kind: "social-preview",
    url: "https://example.com/mp/x/post-123", publishedAt: "2026-12-17",
    title: "[mock] Social post preview mentioning grill-me (not fetched)",
    tags: ["grill-me", "skills"],
  },
  {
    id: "i4", channelId: "mp-yt", entityId: "matt-pocock", kind: "video", durationMin: 22,
    url: "https://example.com/mp/video/ts-generics", publishedAt: "2026-12-10",
    title: "[mock] Video: a generics deep dive",
    tags: ["typescript", "generics"],
  },
  {
    id: "i5", channelId: "mp-gh", entityId: "matt-pocock", kind: "release",
    url: "https://example.com/mp/github/release-2-3", publishedAt: "2026-12-08",
    title: "[mock] Release 2.3 of a skills repository",
    tags: ["skills", "release"],
    insight: ins(
      "Placeholder: release notes list new and changed skills.",
      "Placeholder: worth diffing against the skills you already installed.",
      "https://example.com/mp/github/release-2-3", "content", undefined, "Changelog",
    ),
  },
  {
    id: "i6", channelId: "kp-yt", entityId: "kevin-powell", kind: "video", durationMin: 18,
    url: "https://example.com/kp/video/container-queries", publishedAt: "2026-12-19",
    title: "[mock] Video: layout patterns with container queries",
    tags: ["css", "container-queries", "layout"],
    insight: ins(
      "Placeholder: layout patterns demo.",
      "Placeholder: may simplify responsive card grids in your apps.",
      "https://example.com/kp/video/container-queries", "metadata",
    ),
  },
  {
    id: "i7", channelId: "kp-yt", entityId: "kevin-powell", kind: "video", durationMin: 11,
    url: "https://example.com/kp/video/anchor-positioning", publishedAt: "2026-12-12",
    title: "[mock] Video: anchor positioning in practice",
    tags: ["css", "anchor-positioning"],
  },
  {
    id: "i8", channelId: "kp-news", entityId: "kevin-powell", kind: "newsletter",
    url: "https://example.com/kp/newsletter/88", publishedAt: "2026-12-05",
    title: "[mock] Newsletter: CSS tips roundup",
    tags: ["css"],
  },
  {
    id: "i9", channelId: "wds-yt", entityId: "wds", kind: "video", durationMin: 16,
    url: "https://example.com/wds/video/ai-frontend-guidance", publishedAt: "2026-12-17",
    title: "[mock] Video: getting coding agents to write modern frontend code",
    tags: ["ai", "frontend", "skills"],
    insight: ins(
      "Placeholder: review of a tool that nudges agents toward modern web APIs.",
      "Placeholder: you have a related raw memory in dmemory already.",
      "https://example.com/wds/video/ai-frontend-guidance", "transcript", "07:45",
    ),
  },
  {
    id: "i10", channelId: "wds-yt", entityId: "wds", kind: "video", durationMin: 9,
    url: "https://example.com/wds/video/view-transitions", publishedAt: "2026-12-11",
    title: "[mock] Video: view transitions quick start",
    tags: ["frontend", "animation"],
  },
  {
    id: "i11", channelId: "wds-blog", entityId: "wds", kind: "post",
    url: "https://example.com/wds/blog/form-ux", publishedAt: "2026-12-03",
    title: "[mock] Blog post: form UX checklist",
    tags: ["frontend", "ux"],
  },
  {
    id: "i12", channelId: "an-changelog", entityId: "anthropic", kind: "release",
    url: "https://example.com/anthropic/changelog#2026-12-19", publishedAt: "2026-12-19",
    title: "[mock] Changelog entry: CLI patch release",
    tags: ["claude-code", "patch", "release"],
    insight: ins(
      "Placeholder: patch entry with bug fixes.",
      "Placeholder: check whether it affects your `claude -p` agent bridge.",
      "https://example.com/anthropic/changelog#2026-12-19", "content", undefined, "2026-12-19",
    ),
  },
  {
    id: "i13", channelId: "an-news", entityId: "anthropic", kind: "post",
    url: "https://example.com/anthropic/news/model-update", publishedAt: "2026-12-15",
    title: "[mock] News post: model family update",
    tags: ["models", "llm", "release"],
    insight: ins(
      "Placeholder: announcement post about model updates.",
      "Placeholder: may change the default model per role in dnews/dupdated.",
      "https://example.com/anthropic/news/model-update", "content", undefined, "Intro",
    ),
  },
  {
    id: "i14", channelId: "an-gh", entityId: "anthropic", kind: "release",
    url: "https://example.com/anthropic/releases/v2-9-1", publishedAt: "2026-12-14",
    title: "[mock] SDK release v2.9.1",
    tags: ["sdk", "patch", "release"],
  },
  {
    id: "i15", channelId: "an-changelog", entityId: "anthropic", kind: "release",
    url: "https://example.com/anthropic/changelog#2026-12-09", publishedAt: "2026-12-09",
    title: "[mock] Changelog entry: new feature flag for skills",
    tags: ["claude-code", "skills", "feature"],
  },
  {
    id: "i16", channelId: "mg-yt", entityId: "mock-garage", kind: "video", durationMin: 25,
    url: "https://example.com/garage/video/ev-review", publishedAt: "2026-12-13",
    title: "[mock] Video: compact EV long-term review",
    tags: ["cars", "ev", "review"],
  },
  {
    id: "i17", channelId: "mg-yt", entityId: "mock-garage", kind: "video", durationMin: 19,
    url: "https://example.com/garage/video/hybrid-comparison", publishedAt: "2026-12-02",
    title: "[mock] Video: hybrid sedans compared",
    tags: ["cars", "hybrid"],
  },
];

export function itemsFor(entityId: string) {
  return ITEMS.filter((i) => i.entityId === entityId).sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
}
