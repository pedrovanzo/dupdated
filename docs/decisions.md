# dupdated — decisions

Locked during the first grilling session (2026-12-20), which was shared with dnews. The numbers match the grilling questions.

## Scope (Q1)
- A personal side project that runs on `localhost` only. No auth and no deploy for now.
- Cost control is mandatory.
- Agents run as `claude -p` subprocesses on the local Claude subscription, the same bridge as dnews (pattern from `dmemory/viewer/lib/agent.ts`). They are disabled in production, and each role gets a deny-by-default tool allowlist.

## What dupdated is (Q7)
- dupdated **gathers updates on topics from trusted sources.** dnews gathers news; dupdated gathers updates, new or ongoing, from sources you trust: content creators who teach (e.g. Matt Pocock, Kevin Powell, Web Dev Simplified's Kyle), vendors (e.g. Anthropic's products and patches), changelogs, and so on.
- **It remembers sources,** so you can ask things like "latest Matt Pocock teachings", "Matt Pocock's take on the grill-me skill", or "latest Anthropic patches and LLM features".
- **It is source-centric:** sources are curated, approved and first-class.
  - **Discover sources** (rarely, explicitly): an agent proposes entities and channels, and the user approves or rejects each one.
  - **Fetch updates** (often, explicitly): new items come from approved sources only. Feeds are read by plain code first, and agents fill the gaps.
- **It points rather than copies:** insights link to the URL plus a timestamp or section.

## Relationship with dnews (Q7–Q8)
- dupdated runs on its own, with its own frontend, like dtranscript next to dmemory.
- dnews uses dupdated as a tool for **source discovery** and **feed fetching**, through the CLI with JSON on stdout:
  - `dupdated discover-sources "<topic>" --max N --json`
  - `dupdated fetch --sources <ids|file> --since <date> --json`

## Stack and structure (Q9)
- TypeScript/Node. Next.js 16, React 19, Tailwind 4, base-ui, Motion, lucide-react.
- The repo has four layers: `core/`, `cli/`, `app/` (route handlers call core directly), `data/` (JSON).
- Run progress streams to the UI over SSE.

## Source model and querying (Q10)
- **Entity** (a person or organization, tagged with topics) → **Channel** (YouTube, blog RSS, newsletter, X, GitHub releases, docs changelog) → **Item** (URL, title, date, channel).
- A query runs in four steps: **parse → fetch → filter → insights**.
  1. **Parse** (Haiku, no tools): the query becomes `{entities, subject, window}`. If no known entity matches, the app offers to discover sources instead of guessing.
  2. **Fetch** (plain code): the entity's channel feeds are read into the **item index** (metadata-only JSON).
  3. **Filter** (Haiku): keep only the items about the subject.
  4. **Insights** (on demand): what's new, why it matters, and a pointer.
- **Video items:** on request, dupdated calls **dtranscript** through its CLI to get the transcript. Without a transcript, an insight comes from the title and description only, and the UI says so.
- **Insights** are temporary until the user clicks **Send to dmemory**, which uses the **`import-dupdated` ritual** (same mechanism as dnews's `import-dnews`).
- Models are selectable per role.

## Run controls (Q11)
- These are the same as in dnews: Run → Step → Task, with a checkpoint after each task.
- Pause stops at a task boundary. Cancel works on a step or the whole run, after a warning.
- Step-through is the default mode. Autopilot requires a budget ceiling and auto-pauses when it reaches the ceiling or hits a rate limit.
- The concurrency cap can be changed while a run is going.

## Token usage and telemetry (Q10, Q12)
- Token usage is shown in the UI per call, per step, and per run.
- Telemetry is local JSONL at `data/telemetry/YYYY-MM.jsonl`. Retention is undecided.
- It covers: cost per call, yield (items fetched vs kept by the filter), channel health, source value (opened, insights, sent), control events, and errors.
- A read-only `/telemetry` page shows it.

## UI (Q13)
- Feed and dashboard look: entity avatars, a card stream, sans-serif type, compact layout.
- Light and dark theme with a toggle. The default follows the system, and the choice isn't saved.
- lucide icons, Motion animations, and particles in the style of dasdk.
- Screens: `/` (ask bar and "what's new"), `/topics/[id]`, `/entities/[id]`, `/discover`, `/query/[id]`, `/runs/[id]`, `/settings`, `/telemetry`.

## Mock MVP (Q14)
- `app/` is a real Next.js project that uses fixture JSON. Runs are simulated with working controls.
- Send to dmemory only shows the payload it would send. It writes nothing.
- All fixture content is made up and labeled as mock.
