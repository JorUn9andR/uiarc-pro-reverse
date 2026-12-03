# arc-kit

English · [简体中文](./README.zh-CN.md)

**A self-contained React implementation of the Arc design system: 370 components, blocks and special
components, with live previews, docs, an MCP server and agent skills.**

The library follows one visual language (calm neutral surfaces, one considered interaction, CSS Modules
over semantic tokens) and ships with everything needed to use it offline: every item is a directory of
source you can read, a preview page you can open, and a markdown page an agent can retrieve.

![Item page: live preview, code tab and docs](docs/screenshot-component.png)

| | |
| --- | --- |
| Items | 370 (134 components, 133 blocks, 103 special components) |
| Preview pages | 233 · one per item, with a live demo and a code tab |
| Stack | Vite 8 · React 19 · TypeScript strict · CSS Modules · `motion` · Radix UI · lucide |
| Quality gate | visual parity mean 99.91 across the corpus, plus a structural DOM diff |
| Report | [REPORT.md](REPORT.md) |
| Architecture | [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) |

## Quick start

```bash
pnpm install
pnpm dev        # http://localhost:5183
pnpm build      # tsc --noEmit && vite build
```

Each item lives at `/components/<slug>` (components and special components) or
`/components/blocks/<slug>` (blocks); `/frame/<slug>` renders the bare preview without the docs shell.

## What is in here

- **`src/components/arc/<slug>/`** — one directory per item: `<slug>.tsx`, `<slug>.module.css` and a
  `demo.tsx` that auto-registers with the docs page. Import the component, not the demo.
- **`src/components/arc/foundation.css`** — the design tokens: colour, radii, elevation, spacing,
  easing, in light and dark.
- **`src/site/`** — the docs shell: sidebar with search and scope filters, item pages with Preview and
  Code tabs, per-item markdown, in-page navigation.
- **`public/docs`, `public/media`, `public/block-logos`** — the markdown pages and image fixtures the
  demos and docs need.
- **`ai/`** — the agent layer: an index of every item, a stdio MCP server, two skills and an
  installer for the common clients.

Nothing fetches a registry at runtime: the code tab reads local files through `import.meta.glob`, so
the whole catalogue works offline.

## Use it from an AI agent

```bash
cd ai/mcp && pnpm install && cd ../..   # once: @modelcontextprotocol/sdk + zod
node ai/install.mjs --claude            # project .mcp.json + .claude/skills/arc-kit link
node ai/install.mjs --all               # every supported client (see below)
node ai/mcp/smoke.mjs                   # assertions over the tool surface and intent ranking
```

| MCP tool | Answers |
| --- | --- |
| `search_components` | intent → ranked ids with the reason to use each and the reason not to |
| `list_components` | browse 55 groups by kind or group |
| `get_component` | docs (when to use, usage, API reference, keyboard, a11y, motion, responsive) + source files |
| `get_install_command` | the import or copy recipe for an id |
| `get_skill` | any skill file, including per-group catalogues and the playbooks |

### Installing into a client

`ai/install.mjs` writes the config each client expects and copies or links the skills. Existing files
are merged, never replaced; run it with no flag to see what it would do, or `--print` for the raw JSON.

| Flag | Writes | Client picks it up from |
| --- | --- | --- |
| `--claude` | `.mcp.json` (project scope, committed) + `.claude/skills/arc-kit` symlink | Claude Code in this repo |
| `--claude-user` | `~/.claude/skills/arc-kit` | Claude Code, every project |
| `--cursor` | `.cursor/mcp.json` + `.cursor/rules/arc.mdc` | Cursor, this repo |
| `--vscode` | `.vscode/mcp.json` | VS Code Copilot Chat agent mode |
| `--codex` | `[mcp_servers.arc-kit]` in `~/.codex/config.toml` | Codex |
| `--agents` | `~/.agents/skills/arc-kit` | agents that read `~/.agents/skills` |
| `--dsh` | `.dsh/skills/{arc,arc-kit}` copy + `mcp-arc-kit` insert in the DeepSeek Harness profile | DeepSeek Harness, this project only |
| `--dsh-user` | the same two skills into `~/.dsh/skills/` + the same profile entry | DeepSeek Harness, every session |

By hand, the same pair works anywhere:

```json
{ "mcpServers": { "arc-kit": { "command": "node", "args": ["/abs/path/uiarc/ai/mcp/server.mjs"] } } }
```

```bash
claude mcp add arc-kit -- node "$PWD/ai/mcp/server.mjs"
```

### Skills

Two skills install together and do not repeat each other. `ai/skill/arc/` holds the design rules:
`design.md`, `composition.md`, `copy.md`, `motion.md`, `accessibility.md`, `responsive.md`,
`checklist.md`, `components.md`, plus three worked examples (settings, pricing, dashboard) and an
`INSTRUCTIONS.md` you can paste into `AGENTS.md`.

`ai/skill/arc-kit/` adds what a rule file cannot know: a generated `components.md` over all 370 ids,
`catalog/<group>.md` for per-item detail, and `playbooks/` for whole surfaces:

| Playbook | Use when |
| --- | --- |
| `playbooks/full-page-generation.md` | build a page region by region, with every state, or just the plan |
| `playbooks/design-system-generation.md` | brand theme on Arc tokens, contrast checked in both themes |
| `playbooks/refactor-to-arc.md` | migrate from shadcn/ui, MUI, Chakra or hand-rolled CSS with parity checks |
| `playbooks/motion-recommendations.md` | inventory animations, assign tokens, delete decoration |
| `playbooks/responsive-optimization.md` | measure five widths, fix overflow and touch, re-measure |
| `playbooks/accessibility-audit.md` | ranked findings with patches, not a checklist |

Every item is a directory under `src/components/arc/`, so the MCP server and the skills read local
files only. `node ai/build.mjs` regenerates `ai/data/index.json` and the skill catalogue from
`src/data/catalog.json`, `public/docs/*.md` and that source; `node scripts/sync-free.mjs` re-checks the
registry-derived half against its public source whenever you want to compare.

See [docs/SKILLS.md](docs/SKILLS.md) for a per-file guide to `arc`, `arc-kit` and `impeccable`.

### Taking over this repo

[AGENTS.md](AGENTS.md) is the handoff: commands, the verification gates, the shared files that must not
be edited for one item, and the UI rules the library is held to. [ai/README.md](ai/README.md) has every
client config and the tool contract.

## How an item is built

Each item is maintained against a recorded reference render:

1. **Reference** — `scripts/capture.mjs <slug>` records the demo page for an item: DOM, its own CSS
   module, and the JavaScript that drives it.
2. **Rebuild** — the component is written out as readable TypeScript: props, state machine, spring
   parameters, ARIA, keyboard model, canvas renderers, seeded data generators, breakpoints.
3. **Gate** — `scripts/compare.mjs` diffs a render against the reference (pixel score) and
   `scripts/dom-diff.mjs` walks both trees (path, tag, box ±1px, text, role, aria), plus interaction
   probes per state.
4. **Report** — `scripts/report.mjs` runs both gates over the corpus in shards and writes
   [REPORT.md](REPORT.md).

Long-running demos are compared in a resting window (the report carries a per-item `KNOWN_WAIT`), so a
loop's phase is never reported as a fidelity gap. `captures/` is generated and not committed.

## Tooling

| Script | What it does |
| --- | --- |
| `scripts/capture.mjs <slug> [--kind=block]` | record DOM + CSS + behaviour into `captures/<slug>/` |
| `scripts/compare.mjs <slug>` | screenshot two renders, print `diff N% of pixels · score N`; `STABLE=1`, `WAIT=ms`, `--local=` |
| `scripts/dom-diff.mjs <slug>` | structural walk of two renders; `--struct`, `--tags`, `WAIT=ms` |
| `scripts/report.mjs`, `report-all.sh`, `report-merge.mjs` | corpus-wide parity report (sharded) |
| `scripts/smoke.mjs` | every catalogue page returns 200, preview mounts, Code tab has files, no console errors |
| `scripts/ai-build` (via `pnpm ai:build`) | rebuild the index and both skills |
| `scripts/sync-free.mjs` | re-check the registry-derived items against their public source |

## Known residues

Eight items score below 99.5 and none is a missing feature: an undamped orbit (`customer-galaxy`,
which also scores ~96 against itself), a randomised reveal loop (`source-cards`), live clock digits
(`revenue-globe`), a 17-second race (`race-bar-chart`), a spinning wheel (`prize-wheel`), WebGL fluid
noise (`ink-fluid`), per-cell RNG (`sand-text`) and a clock lead (`orbit-logos`). Measurements are in
[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md#known-residues).

## License and provenance

Code in this repository is MIT (see [LICENSE](LICENSE)).

The visual language, component set and documentation follow **Arc** ([uiarc.dev](https://uiarc.dev)).
Registry-derived items keep their upstream text; the rest were rebuilt here against reference renders.
Nothing in this repository authenticates, bypasses an access check or ships a license token, and no
upstream credentials are stored. This project is not affiliated with uiarc.dev; if you build on the
design system commercially, license the original for support and updates. See [NOTICE](NOTICE).
