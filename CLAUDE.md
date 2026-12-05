# Sticky Filters — project notes

Live: https://sticky-filters.vercel.app
Repo: https://github.com/helloitsyana/sticky-filters
Vite + React + Motion. Code lives in `src/App.jsx` and `src/index.css`. Vercel deploys automatically on every push to `main`.

Run locally: `npm install`, then `npm run dev` (http://localhost:5173).
Open with filters already picked: `?picked=design,code,ai`.

## How it works

### Two layers on top of each other
```
.filters
  .blobs  (aria-hidden) — colored shapes with the gooey SVG filter; their text is transparent
  .labels               — real <button>s with sharp text, absolutely placed exactly over .blobs
  .total                — "27 results ×", shows up when 2+ filters are picked
```
Both layers render the same pills with the same text, so widths match to the pixel. The filter is only on `.blobs`, so the text stays sharp.

### Gooey filter (`#goo` in App.jsx)
`feGaussianBlur` → `feColorMatrix` (alpha × 20 − 9: soft edges become sharp again, close shapes merge) → `feComposite atop` (sharp original shapes on top). Blur is 10 on desktop, 6 on phones.

### State drives everything
- `picked` — array of selected ids. Always update it with a function: `setPicked(prev => ...)`.
- `gaps` — 0 if a pill is in the same state as its left neighbour in the same row (they stick), `space` otherwise (28 desktop, 12 phones).
- `corners(i)` — square corners where a pill touches a neighbour, so a group is one smooth capsule.
- `gradient(i)` — each blob has `--l`, `--c`, `--r` color stops; at a seam both pills use the same mix, so colors flow. The variables are registered with `@property`, so they animate.
- `squeeze(f, i)` — the pressed pill gets 4px smaller (height and padding), 2px margin on each side keeps neighbours still.
- `useNarrow(720)` — phones get two rows (3 + 2); pills only stick within their row.
- `useReducedMotion()` — all springs become the calm one.

### Tokens (`:root` in index.css)
`--pill` (white), `--pill-on` (#d6336c, white text 4.6:1), `--ink` (#1d2f4f), `--ink-on`, `--sky-top`, `--sky-bottom`, `--cloud`, `--focus`.
Type: Instrument Serif, regular and italic (the only weights it has), `letter-spacing: 0.02em`.

### Background
Sky gradient on `body`; four clouds, each made of four radial-gradient puffs, size set by `--s`, drifting across the sky left to right in 45–75s, looping. Clouds stop with reduced motion.

## Accessibility
- Filters are `<button aria-pressed>`; the total has `aria-live="polite"`; the clear button has `aria-label` and moves focus to the first filter when used from the keyboard.
- Contrast checked: white on pink 4.6:1, ink on white 13:1, ink on the sky 5.7:1+.

## Bugs already fixed (don't reintroduce)
| Bug | Cause | Fix |
| --- | --- | --- |
| Pill flashed as a plain rectangle on tap in Safari | Safari drops SVG filters from elements with `transform` | press by changing height/padding, never `transform: scale` inside `.blobs` |
| Hairline between pills in Safari | filter blended in `linearRGB` | `colorInterpolationFilters="sRGB"` on the filter |
| Merged group looked lumpy | rounded inner corners left notches the filter filled unevenly | `seam = 0`: square corners at seams |
| Second quick click undid the first | `setPicked` used a stale `picked` | functional update `setPicked(prev => ...)` |
| Counts floated mid-height | label and count were separate flex items | wrap them in one `.text` span so they share a baseline |
| `backdrop-filter` glass didn't work with the goo | a filter on the parent cuts children off from the backdrop | removed; pills are flat |
| `font: 500 15px/1 inherit` ignored | `inherit` isn't allowed inside the `font` shorthand | separate properties |

## Working rules
- Test in Chrome **and** Safari, and on a real phone.
- Small commits in English, authored by Yana only, no Co-Authored-By line.
- Everything published to the repo is in English.
- After visual changes, regenerate `public/og.png` (1200×630) with the dev server running:
  ```bash
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --hide-scrollbars --window-size=800,420 --force-device-scale-factor=1.5 --virtual-time-budget=5000 --screenshot="$PWD/public/og.png" "http://localhost:5173/?picked=design,code,ai"
  ```
- Demo video for posts: the `iphone-demo-video` skill (4:3, 1440×1080). It needs a single HTML file, so record from a build (`npm run build`), not from the live URL.
