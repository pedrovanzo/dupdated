import { ENTITIES } from "@/lib/fixtures/sources";
import { ITEMS } from "@/lib/fixtures/items";
import type { Item, ParsedQuery } from "@/lib/types";

const STOP = new Set([
  "latest", "last", "new", "newest", "recent", "updates", "update", "on", "about", "take", "takes",
  "the", "a", "an", "and", "of", "s", "this", "week", "month", "teachings", "news", "what", "whats",
  "from", "in", "for", "is", "his", "her", "their",
]);

/** Mock of the "parse" step (a Haiku agent in the real app): matches known entity
 *  aliases, guesses a time window, and leaves the rest as the subject. */
export function mockParse(text: string): ParsedQuery {
  const lower = text.toLowerCase();
  const matched = ENTITIES.filter((e) => e.aliases.some((a) => lower.includes(a)));
  let rest = lower;
  for (const e of matched) for (const a of e.aliases) rest = rest.replaceAll(a, " ");
  const window = /this week|last week/.test(lower) ? "last 7 days" : /month/.test(lower) ? "last 30 days" : "last 14 days";
  const subject = rest
    .replace(/[^a-z0-9\- ]/g, " ")
    .split(/\s+/)
    .filter((w) => w && !STOP.has(w))
    .join(" ");

  if (matched.length === 0) {
    // Real app: unknown names trigger "discover sources?" instead of a guess.
    const cap = text.match(/\b[A-Z][a-z]+(?:\s[A-Z][a-z]+)+/);
    return { entities: [], subject, window, unknown: cap?.[0] ?? text.trim() };
  }
  return { entities: matched.map((e) => e.id), subject: subject || "(everything)", window };
}

/** Mock of fetch + filter: items from the matched entities, kept if any subject word hits a tag or title. */
export function mockResults(parsed: ParsedQuery): { fetched: Item[]; kept: Item[] } {
  const fetched = ITEMS.filter((i) => parsed.entities.includes(i.entityId));
  const words = parsed.subject.split(" ").filter((w) => w.length > 2 && w !== "(everything)");
  const kept = words.length
    ? fetched.filter((i) => words.some((w) => i.tags.some((t) => t.includes(w)) || i.title.toLowerCase().includes(w)))
    : fetched;
  return { fetched, kept: (kept.length ? kept : fetched.slice(0, 3)).sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)) };
}
