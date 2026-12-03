# Architecture

How the library is laid out, how an item is verified, and every measured quirk that a maintainer has to
know before editing one.

## Layout

| Path | What lives there |
| --- | --- |
| `src/components/arc/<slug>/` | one item: `<slug>.tsx`, `<slug>.module.css`, `demo.tsx` |
| `src/components/arc/blocks/<slug>/` | registry-derived blocks that import `../../lib/*` and `../../button/button` |
| `src/components/arc/foundation.css` | design tokens, light and dark |
| `src/components/arc/lib/` | shared helpers: `motion-tokens.ts`, `media.ts`, formatting |
| `src/site/` | docs shell: `Layout`, `Sidebar`, `TopNav`, `ItemPage`, markdown renderer, source reader |
| `src/frame/` | the bare preview route (`/frame/<slug>`) and its shell CSS |
| `src/data/catalog.json` | groups, ids, tiers, descriptions |
| `src/data/frames.json` | per-item frame layout (`layout`, `width`, `canvas`) |
| `public/docs/<slug>.md` | the docs page for an item |
| `ai/` | index, MCP server, skills, installer |

`src/previews.ts` auto-registers every `demo.tsx` through `import.meta.glob`, so adding an item needs no
shared-file edit.

## Tokens and type

Everything reads semantic variables from `foundation.css`: `--background`, `--surface`,
`--surface-muted`, `--foreground`, `--text-secondary`, `--text-muted`, `--border`, `--accent` and the
`--accent-*` family, `--radius-*`, `--space-*`, `--shadow-*`, plus `--font-body` / `--font-display`.

The base sheet mirrors the reference rules that components assume:

- `h1..h6 { font-weight: 500; line-height: 1.1 !important }`, and `h1, h2, h3` take
  `--font-display` with `--tracking-display`.
- `body` carries `letter-spacing: -0.01em`; form controls need `letter-spacing: inherit`, because the
  user agent resets it on `button`, `input`, `textarea` and `select`.
- Focus rings come from `:focus-visible` in the base sheet; never hand-roll one.

If an item looks 1–5 px off, check these three rules before touching the item.

## Verification

Two gates, plus a report.

```bash
node scripts/dom-diff.mjs <slug> [--kind=block]        # tree, boxes ±1px, text, roles
STABLE=1 PYTHON=…/python3 node scripts/compare.mjs <slug>   # pixel score, target ≥ 99
node scripts/report.mjs --only=<slug> --out=…          # both, in the corpus format
```

- `compare.mjs` screenshots two renders (1280×900 at dsf 2) and prints `diff N% of pixels · score N`.
  `STABLE=1` samples until two consecutive frames are byte-equal (the settled state); `WAIT=<ms>` delays
  the sample; `--local=` points at another base URL.
- `dom-diff.mjs` walks both trees and compares path, tag, box (±1 px), text, role and aria labels.
  `--struct` skips boxes, `--tags` skips boxes and text (for marquees and streamers).
- `report.mjs` runs both in shards and merges into `REPORT.md` with `report-merge.mjs`. Rows record the
  better of the fixed-delay and settled samples, plus the DOM mismatch count.

References are recorded with `scripts/capture.mjs <slug> [--kind=block]` into `captures/<slug>/`
(`frame.html`, `styles.css`, `chunk.js`, `meta.json`). `captures/` is generated and not committed.

## Shell quirks a maintainer will hit

These are properties of the preview shell, measured once, and handled per item rather than globally.

| Symptom | Cause | Handling |
| --- | --- | --- |
| Element 1–5 px short/long | shell sets `box-sizing: border-box` on all descendants | `.foo.foo { box-sizing: content-box }` on the affected element |
| Demo capped at 744 px | `.canvas > * { width: 100% }` | `.demo.demo { max-width: … }` |
| Heading 4.8 px shorter | base sheet sets `line-height: 1.1` for headings | item CSS sets the intended leading where a component declares its own |
| sr-only table shows box drift | reference preflight collapses table borders | `.srOnly table { border-collapse: collapse } th,td { padding: 0 }` |
| Form control 2 px taller | user agent padding on controls | `.root :where(button, input) { padding: 0 }` scoped to the item |
| Radix portal unstyled | content renders into `body`, outside `.root` | re-apply the scoped selectors to the portal content class |
| Card flattens at a width | reference shell flattens some items under a threshold | implement as a `flat` prop or a scoped media query, with the measured threshold in a comment |

## Known residues

Eight items sit below 99.5, and none is a missing feature:

| Item | Score | Why |
| --- | --- | --- |
| `customer-galaxy` | ~96.5 | undamped 1.6°/s drift never settles; the reference scores ~96 against itself |
| `source-cards` | ~96.9 | randomised reveal spans per load |
| `revenue-globe` | ~98.1 | live clock digits |
| `race-bar-chart` | ~98.8 | 17-second race, no rest state |
| `prize-wheel` | ~98.9 | rotor sampled mid-spin |
| `ink-fluid` | ~99.1 | WebGL fluid noise equals the upstream's own load-to-load variance |
| `sand-text` | ~99.1 | per-cell tone RNG |
| `orbit-logos` | ~99.2 | clock lead before the ring starts |

`useId` prefixes, canvas particle positions, `Math.random` datasets and autoplay phase are also
irreducible across two live pages and are never counted as regressions.

## Adding an item

1. Put the implementation in `src/components/arc/<slug>/` (`<slug>.tsx`, `<slug>.module.css`).
2. Add `demo.tsx` with a default export and `export const meta = "Live · component"` (or `· block`).
3. Add `public/docs/<slug>.md` and a row in `src/data/catalog.json` (group, tier, description).
4. `node scripts/frames-sync.mjs --write` adds the frame entry if it is missing.
5. Run both gates, then `node ai/build.mjs`, `pnpm build`, `node scripts/smoke.mjs`.
