# Sticky Filters

Filter pills that melt into each other when they share a state.

[Live](https://sticky-filters.vercel.app) · [Code](src/App.jsx)

![Sticky Filters](public/og.png)

## How

React, Motion and one SVG filter.

Pick a filter and it sticks to its picked neighbours; unpick it and it pulls away, stretching like a drop of liquid before it lets go. The liquid is a gooey SVG filter: blur the pills, then sharpen the blur back, so pills that come close merge into one shape. React keeps a list of picked filters; everything else follows from it — the gaps, the corners that turn square where pills touch, the colors that flow across the seams, the total underneath. Pick two or more to see the total, and clear it all with the cross. On phones the filters stack in two rows.

How it's put together and the Safari quirks it works around are in [`CLAUDE.md`](CLAUDE.md).

## Run

```bash
npm install
npm run dev
```

Open a link with filters already picked: [`?picked=design,code,ai`](https://sticky-filters.vercel.app/?picked=design,code,ai).

---

Font: [Instrument Serif](https://fonts.google.com/specimen/Instrument+Serif).
