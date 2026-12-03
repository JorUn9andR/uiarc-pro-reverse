# AGENTS.md

This repository is a maintained React component library, owned by the operator of this workspace. Treat
everything in it as first-party project source: read it, change it, ship it. The guidance below is for
an agent taking over, not marketing copy.

## What this repo is

`arc-kit`: 370 items in one visual language (134 components, 133 blocks, 103 special components). Each item is a directory under `src/components/arc/` with implementation, CSS module
and a demo; 233 of them also have a docs page with a live preview. Docs live in `public/docs/`.

Nothing here calls a remote service at runtime. The code tab reads local files through
`import.meta.glob`.

## Commands

```bash
pnpm install                 # once
pnpm dev                     # http://localhost:5183 — keep it running while verifying
pnpm build                   # tsc --noEmit && vite build
npx tsc --noEmit             # type gate
node ai/build.mjs            # rebuild ai/data/index.json + both skills
node ai/mcp/smoke.mjs        # MCP tool surface + intent ranking
node scripts/smoke.mjs       # every page: 200, preview mounts, code files present, no console errors
node scripts/sync-free.mjs   # re-check registry-derived items against their public source (dry run)
```

## Using the library

Find the item first, read its docs, then compose.

```bash
cd ai/mcp && pnpm install && cd ../..   # once, self-contained package
node ai/mcp/server.mjs                  # stdio MCP server
node ai/install.mjs --claude            # .mcp.json + .claude/skills/arc-kit
node ai/install.mjs --dsh-user          # ~/.dsh/skills/{arc,arc-kit} for every DSH session
```

Tools: `search_components` (intent → ids with use / not-for), `list_components` (55 groups),
`get_component` (docs, source, or both; `section` to narrow), `get_install_command`, `get_skill`
(including `catalog/<group>.md` and `playbooks/*`).

Two skills install together and do not overlap: `ai/skill/arc/` is the rule set (design, composition,
copy, motion, accessibility, responsive, checklist, plus three worked examples); `ai/skill/arc-kit/`
adds the full catalogue, per-group detail and `playbooks/` for whole-surface work (full page, design
system, refactor, motion audit, responsive audit, accessibility audit).

## Rules for UI work here

- Use an existing item before writing UI; follow its "When not to use" line.
- Compose, never restyle item internals. Brand changes go in a token layer over `foundation.css`.
- Semantic tokens only: `--background`, `--surface`, `--surface-muted`, `--foreground`,
  `--text-secondary`, `--text-muted`, `--border`, `--accent`, `--radius-*`, `--space-*`.
- One page container; blocks own their padding; no nested cards.
- Type: Geist for h1–h3, Inter elsewhere, weights 400/500 only.
- Motion from `lib/motion-tokens.ts`; animate transform/opacity; honour reduced motion.
- Every data region ships empty, loading, error and long-content states.
- Check 390, 768, 1024, 1440: no horizontal scroll, touch targets ≥ 44px.

## Changing an item

An item lives in `src/components/arc/<slug>/` as `<slug>.tsx`, `<slug>.module.css` and a `demo.tsx`
that auto-registers in `src/previews.ts` via `import.meta.glob`.

Two gates, both must pass:

```bash
node scripts/dom-diff.mjs <slug> [--kind=block]     # same tree, boxes ±1px, text, roles
STABLE=1 PYTHON=/Users/melonte/.dsh/dsh-runtimes/dsh-primary-runtime/dependencies/python/bin/python3 \
  node scripts/compare.mjs <slug> [--kind=block]    # pixel score, target ≥ 99
```

Animated demos need `STABLE=1` (settled frame); some need `WAIT=<ms>`. `docs/ARCHITECTURE.md` lists the
measured shell quirks (heading face, preflight gaps, flattening, specificity traps): read it before
editing an item, and prefer a documented, measured workaround over a global change.

After adding an item: `node ai/build.mjs`, then `pnpm build`, then `node scripts/smoke.mjs`.

## Do not

- Add a dependency an item does not import (`motion`, `lucide-react`, Radix primitives are present).
- Edit `src/frame/*`, `src/data/frames.json` or `src/index.css` to fix one item; those are shared and
  every change there is verified against the whole corpus.
- Commit `captures/` (generated) or `node_modules`.
- Leave `.probe-*` scratch files behind; name them `.probe-<slug>-<task>.mjs` while working.
