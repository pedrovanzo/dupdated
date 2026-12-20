# dupdated — architecture (draft)

## Layers
```
dupdated/
  core/      sources registry (entities/channels), feed fetch, item index, query pipeline, run engine, claude -p bridge, zod schemas
  cli/       discover-sources, fetch, query — JSON stdout (used by dnews and LLMs)
  app/       Next.js UI; route handlers call core directly; SSE for run progress
  data/      JSON: topics.json, entities.json, items/, runs/, telemetry/
```
For the mock MVP, only `app/` exists, and its data comes from `app/lib/fixtures/`.

## Data model (draft)
- **Topic** `{id, name, entityIds[]}`
- **Entity** `{id, name, kind: person|org, topics[], channelIds[], muted}`
- **Channel** `{id, entityId, type: youtube|rss|newsletter|x|github-releases|changelog, url, feedUrl?, health: {lastOk, consecutiveFailures}}`
- **Item** `{id, channelId, url, title, publishedAt, kind: video|post|release|social-preview, transcriptAvailable?}`
- **Query** `{id, text, parsed: {entities[], subject, window}, runId, itemIds[]}`
- **Insight** (temporary until sent) `{itemId, whatsNew, whyItMatters, pointer: {url, timestamp?, section?}, basis: transcript|metadata|content}`
- **Run / Step / Task:** the same as in dnews.

## Agent roles
| Step | Type | Tools | Default model |
|---|---|---|---|
| Parse query | agent | none | Haiku |
| Discover sources | agent | `WebSearch,WebFetch` | Sonnet |
| Feed fetch | code | — | — |
| Filter by subject | agent, batched | none | Haiku |
| Insights | agent | `WebFetch` | Sonnet |
| Transcript | dtranscript CLI | — | — |

## Integrations
- **dtranscript:** a subprocess from `../dtranscript` for video transcripts, on request.
- **dmemory:** the `import-dupdated` ritual, a script in `dmemory/scripts/`.
- **dnews:** calls this app's CLI.
