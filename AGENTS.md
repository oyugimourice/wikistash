# AGENTS.md

Guidance for coding agents working on Wikistash, a TypeScript CLI that compiles documents into an interlinked Markdown wiki using Claude.

## Commands

```bash
npm install
npm run build   # tsc, output in dist/
npm test        # build, then node --test (no API key needed)
```

Needs Node.js 18+ to run the CLI; use 22+ for the test glob. There is no linter.

## Layout

| Path | Contents |
| --- | --- |
| `src/cli.ts` | Command definitions (commander) |
| `src/commands/` | One file per command |
| `src/llm/` | `client.ts` (API and Vertex), `prompts.ts`, `chunker.ts` |
| `src/wiki/` | Backlinks, graph, index, log |
| `src/utils/` | Config, files, frontmatter, Markdown |
| `test/core.test.mjs` | Unit tests and an end-to-end run against a fake API server |

Data flow: `raw/` -> ingest -> `.wikistash/normalised/` -> compile -> `wiki/`.

## Rules

- Never modify files in a user's `raw/` folder.
- Mark a source as compiled only if it fully succeeded.
- Use `slugify` from `src/utils/fs.ts` for every concept filename and link. It must keep non-Latin text.
- Keep all prompts in `src/llm/prompts.ts` and all model calls in `src/llm/client.ts`.
- Treat model output and document text as untrusted. Escape it before putting it in HTML.
- ESM with `NodeNext`: relative imports end in `.js`.
- Add a test for every bug fix. Tests must not call the real API.
- Do not commit API keys, `node_modules/` or `dist/`.
- Keep the copyright lines in `LICENSE`.

## Adding a command

1. Create `src/commands/<name>.ts` exporting `<name>Command`.
2. Register it in `src/cli.ts`.
3. Log the operation with `appendLog` if it changes the wiki, and add its type there.
4. Document it in `README.md`.

## Known gaps

- Article generation is not given source filenames, so `sources` frontmatter is unreliable.
- `compile --dry-run` still calls the model.
- Deleted or renamed sources are not removed from the wiki.
- Automatic backlinks work poorly for non-Latin text.

See `PLAN.md` for priorities and `ARCHITECTURE.md` for the design.
