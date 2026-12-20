# dupdated

> **Status:** first grilling round done (2026-12-20). `app/` holds a **mocked MVP** that uses fixture data. It has no real agents or fetching. **The UI is a placeholder and needs a big revamp** (see `docs/open-questions.md`). See [`docs/decisions.md`](docs/decisions.md), [`docs/architecture.md`](docs/architecture.md) and [`docs/open-questions.md`](docs/open-questions.md).
>
> Run the mock: `cd app && npm install && npm run dev` (port 3200).

A personal, local-only tool for keeping up with topics. dupdated tracks trusted sources (content creators, vendors, official changelogs) for the topics you need to stay current on, fetches what's new, extracts insights, and points to where each piece of content lives instead of copying it.

Examples: Matt Pocock, Kevin Powell and Web Dev Simplified (Kyle) for frontend topics; Anthropic for product releases and patches.

## Intent

- **Sources are first-class:** a curated, approved list of sources for each topic.
- **Discover sources** (rarely, explicitly): an agent proposes candidate sources, and you approve them.
- **Fetch updates** (often, explicitly): pull new items from approved sources. Feeds are read by plain code first, and agents fill the gaps.
- **Insights with pointers:** what's new and why it matters, linked to the URL plus a timestamp or section.
- **Standalone app with its own frontend.** It is also usable as a tool by [dnews](../dnews), the way dtranscript feeds dmemory.

## Decisions so far

- Personal, `localhost`, no auth, no deploy.
- Agents run as `claude -p` subprocesses on the local Claude subscription (same pattern as dnews).
