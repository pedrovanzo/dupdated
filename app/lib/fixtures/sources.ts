import type { Channel, Entity, Topic } from "@/lib/types";

// MOCK DATA. Entity names are the user's own trusted-source registry; everything else
// (channels' URLs, stats, health) is invented placeholder data.

export const TOPICS: Topic[] = [
  { id: "frontend", name: "Frontend", icon: "layout", description: "UI engineering, frameworks, browser platform." },
  { id: "typescript", name: "TypeScript", icon: "braces", description: "Language, types, tooling." },
  { id: "css", name: "CSS", icon: "palette", description: "Layout, modern CSS features." },
  { id: "ai", name: "AI & agents", icon: "sparkles", description: "LLMs, agents, coding assistants, vendor updates." },
  { id: "cars", name: "Cars", icon: "car", description: "Car news and reviews." },
];

export const ENTITIES: Entity[] = [
  {
    id: "matt-pocock",
    name: "Matt Pocock",
    kind: "person",
    aliases: ["matt pocock", "pocock", "matt"],
    topics: ["typescript", "ai", "frontend"],
    color: "#3b82f6",
    stats: { surfaced: 48, opened: 31, insights: 19, sentToDmemory: 6 },
  },
  {
    id: "kevin-powell",
    name: "Kevin Powell",
    kind: "person",
    aliases: ["kevin powell", "kevin"],
    topics: ["css", "frontend"],
    color: "#ec4899",
    stats: { surfaced: 36, opened: 22, insights: 11, sentToDmemory: 3 },
  },
  {
    id: "wds",
    name: "Web Dev Simplified",
    kind: "person",
    aliases: ["web dev simplified", "wds", "kyle"],
    topics: ["frontend", "css", "ai"],
    color: "#f97316",
    stats: { surfaced: 40, opened: 18, insights: 9, sentToDmemory: 2 },
  },
  {
    id: "anthropic",
    name: "Anthropic",
    kind: "org",
    aliases: ["anthropic", "claude", "claude code"],
    topics: ["ai"],
    color: "#d97706",
    stats: { surfaced: 62, opened: 44, insights: 27, sentToDmemory: 9 },
  },
  {
    id: "mock-garage",
    name: "Mock Garage Reviews",
    kind: "org",
    aliases: ["mock garage", "garage"],
    topics: ["cars"],
    color: "#10b981",
    stats: { surfaced: 21, opened: 6, insights: 2, sentToDmemory: 0 },
  },
];

const ok = (d: string, n: number) => ({ lastOk: d, consecutiveFailures: 0, avgNewPerFetch: n });

export const CHANNELS: Channel[] = [
  { id: "mp-yt", entityId: "matt-pocock", type: "youtube", label: "YouTube", url: "https://example.com/mp/youtube", feedUrl: "https://example.com/mp/youtube.xml", health: ok("2026-12-20", 2.1) },
  { id: "mp-news", entityId: "matt-pocock", type: "newsletter", label: "Newsletter", url: "https://example.com/mp/newsletter", feedUrl: "https://example.com/mp/rss.xml", health: ok("2026-12-19", 0.8) },
  { id: "mp-x", entityId: "matt-pocock", type: "x", label: "X (preview only)", url: "https://example.com/mp/x", health: { lastOk: "2026-12-12", consecutiveFailures: 3, avgNewPerFetch: 0 } },
  { id: "mp-gh", entityId: "matt-pocock", type: "github-releases", label: "GitHub releases", url: "https://example.com/mp/github", feedUrl: "https://example.com/mp/releases.atom", health: ok("2026-12-20", 0.4) },
  { id: "kp-yt", entityId: "kevin-powell", type: "youtube", label: "YouTube", url: "https://example.com/kp/youtube", feedUrl: "https://example.com/kp/youtube.xml", health: ok("2026-12-20", 1.7) },
  { id: "kp-news", entityId: "kevin-powell", type: "newsletter", label: "Newsletter", url: "https://example.com/kp/newsletter", health: { lastOk: "2026-12-01", consecutiveFailures: 1, avgNewPerFetch: 0.3 } },
  { id: "wds-yt", entityId: "wds", type: "youtube", label: "YouTube", url: "https://example.com/wds/youtube", feedUrl: "https://example.com/wds/youtube.xml", health: ok("2026-12-20", 2.4) },
  { id: "wds-blog", entityId: "wds", type: "rss", label: "Blog", url: "https://example.com/wds/blog", feedUrl: "https://example.com/wds/feed.xml", health: ok("2026-12-18", 0.5) },
  { id: "an-news", entityId: "anthropic", type: "rss", label: "News", url: "https://example.com/anthropic/news", feedUrl: "https://example.com/anthropic/news.xml", health: ok("2026-12-20", 1.2) },
  { id: "an-changelog", entityId: "anthropic", type: "changelog", label: "Product changelog", url: "https://example.com/anthropic/changelog", health: ok("2026-12-20", 3.1) },
  { id: "an-gh", entityId: "anthropic", type: "github-releases", label: "GitHub releases", url: "https://example.com/anthropic/releases", feedUrl: "https://example.com/anthropic/releases.atom", health: ok("2026-12-20", 4.6) },
  { id: "mg-yt", entityId: "mock-garage", type: "youtube", label: "YouTube", url: "https://example.com/garage/youtube", feedUrl: "https://example.com/garage/youtube.xml", health: { lastOk: "2026-11-28", consecutiveFailures: 5, avgNewPerFetch: 0 } },
];

export function entity(id: string) {
  return ENTITIES.find((e) => e.id === id);
}
export function channel(id: string) {
  return CHANNELS.find((c) => c.id === id);
}
export function topic(id: string) {
  return TOPICS.find((t) => t.id === id);
}
