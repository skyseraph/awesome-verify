# README artwork

Two drawings open the README: the logo and the website entry banner. Each exists in a light and a dark file.

| File | Light | Dark |
| :--- | :--- | :--- |
| Logo | `logo.svg` | `logo-dark.svg` |
| Website entry | `website-entry.svg` | `website-entry-dark.svg` |

## How the two themes are kept

The light SVGs are the source of truth. Edit them: text, geometry, and colors.

The dark files are generated from the light files by `scripts/generate-themes.mjs`, which replaces every color through a fixed palette. Geometry and text are untouched, so the two variants always show the same drawing.

```bash
npm run themes          # rewrites every *-dark.svg
npm run themes -- --check   # fails when a dark file is stale
```

Use only colors that the generator's `darkPalette` maps; a new color stops the generator with a message asking for a mapping. Dark variants in the blog (`site/public/blog/`) come from the same script; their light files are written by `scripts/generate-figures.mjs`.

## Notes on the drawings

- **Logo.** A check mark ending in a node beside the wordmark. Rendered at 720×168; the README shows it 520 px wide.
- **Website entry.** A banner that links to the site. It names the collection's address (`skyseraph.github.io/awesome-verify`); change the address there and in `site/src/lib/site.js` together if the site moves.
- **Share card.** `site/public/og-image.png` (1200×630) is the preview image of every page. It repeats the logo and a one-line description; it was drawn with a script, not exported from an SVG, so redraw it when the wordmark changes.
- **No map drawing.** The README's "Map of the field" is a table with jump links, not an SVG: the papers and the projects share the care-stage headings, and GitHub's anchors for repeated headings carry a suffix, so a drawing would duplicate what the lists below already say.
