# AI layer

Three things that let an agent use this library without reading 370 directories:

1. **An index** (`ai/data/index.json`) built from the catalogue, the docs and the source trees.
2. **An MCP server** (`ai/mcp/server.mjs`) that answers "which item fits this job", then hands back its
   docs, its source or a copy recipe.
3. **Two agent skills** (`ai/skill/arc`, `ai/skill/arc-kit`) that carry the rules and the catalogue.

Everything is local. No network call, no account, no token.

## Data

| Path | What it holds |
| --- | --- |
| `ai/data/index.json` | 370 catalogue items plus 10 registry entries: id, title, kind, group, summary, keywords, dependencies, file list, section headings, "when to use" / "when not to use" bullets |
| `src/components/arc/<id>/` | implementation, CSS module and demo for every item |
| `public/docs/<id>.md` | the docs page each index entry is built from |
| `src/data/free-items.json` | manifest of the registry-derived half (file list and checksums) |

`node ai/build.mjs` reads those and regenerates both the index and the skills. Nothing else writes
them; edit the inputs, not the outputs.

## MCP server

```bash
cd ai/mcp && pnpm install && cd ../..   # once — this folder is its own package root
node ai/mcp/server.mjs                  # stdio, speaks JSON-RPC on stdin/stdout
```

| Tool | Arguments | Returns |
| --- | --- | --- |
| `search_components` | `query`, `limit?`, `tier?` | ranked ids with use / not-for lines |
| `list_components` | `group?`, `kind?`, `limit?`, `offset?` | ids by group |
| `get_component` | `id`, `include?` = docs / source / both, `section?` | docs text and/or files |
| `get_install_command` | `id` | the import line plus a copy recipe for another project |
| `get_skill` | `file` — `arc/design.md`, `arc-kit/components.md`, `arc-kit/playbooks/PRO.md` | file text |

Search is lexical with a synonym table (`kpi`↔`metric`, `delete`↔`destructive`, …), IDF weighting and a
phrase bonus, so "something to confirm a destructive action" lands on `confirm-popover` without
keywords. Source reads are capped at 160,000 characters per call; ask for one file when an item is
larger than that.

```bash
node ai/mcp/smoke.mjs    # asserts the tool list, ten intent rankings and nested skill paths
```

## Skills

| Folder | Contents |
| --- | --- |
| `ai/skill/arc/` | the rule set: `SKILL.md`, `INSTRUCTIONS.md`, `design.md`, `composition.md`, `copy.md`, `motion.md`, `accessibility.md`, `responsive.md`, `checklist.md`, `components.md`, three worked examples |
| `ai/skill/arc-kit/` | `SKILL.md`, `INSTRUCTIONS.md`, `components.md` over all 370 ids, `catalog/<group>.md` for 55 groups, `playbooks/` for whole-surface work |

Sources: `ai/skill-src/*.md` (ours), `ai/skill-src/official/` (the rule files), `ai/skill-src/playbooks/`.
`node ai/build.mjs` copies them out and generates `components.md` plus `catalog/`.

## Install into a client

```bash
node ai/install.mjs --claude        # .mcp.json + .claude/skills/{arc,arc-kit} (relative links)
node ai/install.mjs --claude-user   # ~/.claude/skills/
node ai/install.mjs --cursor        # .cursor/mcp.json + .cursor/rules/arc.mdc
node ai/install.mjs --vscode        # .vscode/mcp.json
node ai/install.mjs --codex         # ~/.codex/config.toml → [mcp_servers.arc-kit]
node ai/install.mjs --agents        # ~/.agents/skills/
node ai/install.mjs --dsh           # this project only: .dsh/skills/{arc,arc-kit} + plugin entry
node ai/install.mjs --dsh-user      # every session: ~/.dsh/skills/{arc,arc-kit}
node ai/install.mjs --all           # all of the above
node ai/install.mjs --print         # print the config instead of writing it
```

JSON writes deep-merge, so existing keys survive. `--dsh` and `--dsh-user` also add an
`mcp-arc-kit` entry to the DeepSeek Harness profile patch (`~/.dsh/profiles/desktop/cordis.patch.yml`),
once, using an absolute Node path because a GUI launch has a thin `PATH`.

By hand:

```json
{ "mcpServers": { "arc-kit": { "command": "node", "args": ["/absolute/path/to/arc-kit/ai/mcp/server.mjs"] } } }
```

```bash
claude mcp add arc-kit -- node "$PWD/ai/mcp/server.mjs"    # add --scope project to share it
```

## Reading a search result

`search_components` returns ids with the line that decides the choice: the item's own "when not to use".
Read it before `get_component`. When two items look close, the not-for line is what separates them
(`segmented-control` vs `tabs`, `switch` vs `checkbox`, `dialog` vs `drawer`).

## Limits

- Search is lexical. It handles synonyms and phrases, not semantics; for abstract asks, search twice
  with different vocabulary.
- The index carries summaries and section headings, not full prose. `get_component` with
  `include: "docs"` returns the page.
- `get_install_command` is a copy recipe, not a package: an item is a directory you import.
