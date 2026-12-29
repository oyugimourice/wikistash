# Architecture

`raw/` -> ingest -> `.wikistash/normalised/` -> compile -> `wiki/`

| Folder | Role |
| --- | --- |
| `src/commands` | One file per CLI command |
| `src/llm` | API client, prompts, chunking |
| `src/wiki` | Backlinks, graph, index, log |
| `src/utils` | Config, files, frontmatter, Markdown |

Rules: `raw/` is never modified. A source is marked compiled only if it succeeded. State lives in `.wikistash/state.json`.
