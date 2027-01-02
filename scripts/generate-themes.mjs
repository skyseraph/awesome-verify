import { readdirSync } from "node:fs";
import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const DARK = "-dark.svg";

// Every SVG in these directories that is not a dark file (the README artwork, and the blog figures
// written by generate-figures.mjs) has a generated dark counterpart named <source>-dark.svg.
export const themedAssets = [new URL("../assets/readme/", import.meta.url), new URL("../site/public/blog/", import.meta.url)].map((directory) => ({
  directory,
  names: readdirSync(directory).filter((name) => name.endsWith(".svg") && !name.endsWith(DARK)).map((name) => name.slice(0, -4)).sort(),
}));

// Dark files whose light source was removed or renamed.
export const orphanDarkFiles = (directory) => readdirSync(directory).filter((name) => name.endsWith(DARK) && !readdirSync(directory).includes(name.replace(/-dark\.svg$/, ".svg")));

// The light SVGs remain the editable source of truth for text and geometry. Dark files keep the
// same drawing with the palette of the website's dark theme.
export const darkPalette = {
  "#ffffff": "#0e1116", // canvas, and the text on an accent button
  "#e0e7ff": "#3730a3", // secondary text on the accent root
  "#0f172a": "#f1f5f9", // primary text
  "#3f4a5f": "#cbd5e1", // secondary text
  "#64748b": "#94a3b8", // muted text
  "#4f46e5": "#a5b4fc", // accent: button and root
  "#6366f1": "#818cf8", // accent
  "#3730a3": "#c7d2fe", // accent text on tinted panels
  "#c7d2fe": "#312e81", // light accent lines and borders
  "#e9e9ff": "#20253a", // tinted panel
  "#f3f3ff": "#171b28", // faint panel
  "#f5f6fb": "#1a2028", // leaf panel
  "#f7f8fc": "#12161c", // band
  "#e4e8ef": "#262d37", // panel border
  "#cbd5e1": "#36404d", // stronger border
  "#b45309": "#fbbf24", // amber
  "#1d4ed8": "#93c5fd", // blue
  "#0f766e": "#5eead4", // teal
  "#be123c": "#fb7185", // rose
};

export function renderDarkSvg(lightSvg) {
  return lightSvg.replace(/#[0-9a-f]{6}\b/gi, (color) => {
    const replacement = darkPalette[color.toLowerCase()];
    if (!replacement) throw new Error(`Add a dark-theme mapping for ${color}`);
    return replacement;
  });
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  if (args.some((arg) => arg !== "--check")) throw new Error("Usage: node scripts/generate-themes.mjs [--check]");
  for (const { directory, names } of themedAssets) {
    for (const name of orphanDarkFiles(directory)) {
      console.error(`${name} has no light source.`);
      process.exitCode = 1;
    }
    for (const name of names) {
      const target = new URL(`${name}${DARK}`, directory);
      const generated = renderDarkSvg(await readFile(new URL(`${name}.svg`, directory), "utf8"));
      let current;
      try { current = await readFile(target, "utf8"); }
      catch (error) { if (error.code !== "ENOENT") throw error; }
      if (current === generated) continue;
      if (args.includes("--check")) {
        console.error(`${name}-dark.svg is stale. Run: node scripts/generate-themes.mjs`);
        process.exitCode = 1;
      } else {
        await writeFile(target, generated);
        console.log(`Updated ${name}-dark.svg`);
      }
    }
  }
}
