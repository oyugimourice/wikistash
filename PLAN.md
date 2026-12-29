# Plan

## 0.1 Reliable core
- [x] Rename, current default model, honest failure reporting
- [x] Source files left untouched, non-English filenames, large-text splitting
- [x] Graph clusters kept, graph export escaped, offline tests
- [ ] Trial run with a real API key and review article quality
- [ ] Cost estimate and spending limit; `--dry-run` currently still calls the model

## 0.2 Take in anything
- [ ] PDF and URL, then HTML, CSV, YouTube
- [ ] Parallel processing, watch mode

## 0.3 Pleasant to use
- [ ] `wikistash serve`: browse, search, graph, chat
- [ ] Citations to source passages, review and undo

## 0.4 Grow
- [ ] Other providers and local models, MCP server
- [ ] Publishing and teams, once people use the core

## Known limits
- Deleted or renamed sources are not cleaned out of the wiki.
- Updating an article records sources from the current run only in state.
- Automatic backlinks match poorly for non-Latin text.
