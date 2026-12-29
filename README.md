# Wikistash

Stash documents, get a wiki. A command-line tool that compiles `.md`, `.txt` and `.json` files into interlinked Markdown articles using Claude.

## Setup

Needs Node.js 18+ and an Anthropic API key (or Vertex AI: set `CLAUDE_CODE_USE_VERTEX=1`, `ANTHROPIC_VERTEX_PROJECT_ID`, `CLOUD_ML_REGION`). API calls cost money.

```bash
npm install && npm run build && npm link
export ANTHROPIC_API_KEY=sk-...
wikistash init my-wiki && cd my-wiki
# copy files into raw/
wikistash ingest && wikistash compile
wikistash query "What are the main themes?"
```

Run tests with `npm test` (no API key needed). See [PLAN.md](PLAN.md) and [ARCHITECTURE.md](ARCHITECTURE.md).

## Commands

### `wikistash init [name]`

Scaffolds a new wikistash project. Creates the folder structure, config, state file, schema, index, and log.

```bash
wikistash init              # Initialise in current directory
wikistash init my-research  # Create and initialise a new subdirectory
```

**Creates:**
```
.wikistash/config.json   # Project settings
.wikistash/state.json    # Ingest and compile state
raw/                    # Drop your source files here
wiki/concepts/          # Generated articles live here
wiki/schema.md          # Conventions the LLM follows
wiki/index.md           # Auto-generated master index
wiki/log.md             # Append-only operation log
queries/                # Saved query answers
```

---

### `wikistash ingest [--file <path>]`

Scans `raw/` for new or modified files, normalises them, and updates state. Supports `.md`, `.txt`, and `.json`. Uses SHA-256 hashing to detect changes — unchanged files are skipped.

```bash
wikistash ingest                     # Scan all of raw/
wikistash ingest --file raw/note.md  # Process a single file
```

---

### `wikistash compile [options]`

Extracts concepts from ingested sources using Claude, generates or updates wiki articles, inserts backlinks, rebuilds the concept graph, and regenerates the index.

Only processes sources that have changed since the last compile (incremental by default).

```bash
wikistash compile                                        # Incremental compile
wikistash compile --full                                 # Recompile all sources from scratch
wikistash compile --dry-run                              # Preview what would change, no writes
wikistash compile --prompt "Only extract AI concepts"   # Override custom prompt for this run
```

| Option | Description |
|--------|-------------|
| `--full` | Reprocess all ingested sources, not just changed ones |
| `--dry-run` | Show what would be created/updated without writing files |
| `--prompt <text>` | One-off instruction appended to the system prompt |

---

### `wikistash query [query] [options]`

Finds the most relevant wiki articles for your question and synthesises an answer using Claude. Cites sources with `[[Wikilinks]]`. If no query is provided and stdin is a TTY, enters interactive REPL mode.

```bash
wikistash query "What are the key themes?"              # Single query
wikistash query "Explain X" --save                      # Save answer to queries/
wikistash query "Explain X" --promote                   # Promote answer to wiki/concepts/
wikistash query "Explain X" --prompt "Answer in bullets"
wikistash query                                          # Interactive REPL mode
```

| Option | Description |
|--------|-------------|
| `--save` | Save the answer as a markdown file in `queries/` |
| `--promote` | Save the answer directly to `wiki/concepts/` as a new article |
| `--prompt <text>` | One-off instruction appended to the system prompt |

---

### `wikistash lint [options]`

Runs health checks on the compiled wiki. Phase 1 (always): structural checks with no LLM calls. Phase 2 (default): LLM-powered quality analysis. Phase 3 (opt-in): auto-fix safe issues.

```bash
wikistash lint                                          # Full lint (structural + LLM)
wikistash lint --structural                             # Structural checks only, no LLM
wikistash lint --fix                                    # Auto-fix broken links and missing connections
wikistash lint --prompt "Focus on contradictions only"
```

**Structural checks:**
- Broken `[[wikilinks]]` (with fixability detection)
- Orphaned articles (zero incoming links)
- Stale sources (modified since last compile)
- Empty articles (body < 50 characters)
- Missing frontmatter fields (`title`, `sources`, `related`)

**LLM analysis:**
- Contradictions between articles
- Concept gaps (mentioned but no page exists)
- Weak articles
- Missing connections between articles
- Suggested new articles

| Option | Description |
|--------|-------------|
| `--structural` | Run structural checks only, skip LLM |
| `--fix` | Auto-fix broken links and insert missing connections |
| `--prompt <text>` | One-off instruction appended to the system prompt |

---

### `wikistash config [key] [value]`

View or update project settings stored in `.wikistash/config.json`.

```bash
wikistash config                              # Show all settings
wikistash config model                        # Show one setting
wikistash config model claude-opus-4-5        # Set a value
wikistash config customPrompt "Always cite the podcast this concept appeared in"
```

| Key | Default | Description |
|-----|---------|-------------|
| `model` | `claude-sonnet-5-6` | Claude model to use |
| `maxTokensPerChunk` | `80000` | Max tokens per source chunk |
| `outputFormat` | `obsidian` | Output format (`obsidian` or `standard`) |
| `autoBacklink` | `true` | Auto-insert backlinks after compile |
| `customPrompt` | _(empty)_ | Persistent instruction appended to all LLM prompts |

## Credits and license

Maintained by Oyugi Mourice. Based on wikimind by Sahil David. Apache-2.0, see [LICENSE](LICENSE) and [NOTICE](NOTICE).
