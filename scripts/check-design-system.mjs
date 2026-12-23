// Fails when the app stops being "Claude DS only":
//  1. packages: src may import only React, Claude DS, the Inter font and local files
//  2. CSS: layout only. Colours, type, spacing, radius and shadows must come from Claude DS tokens.
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';

const root = join(import.meta.dirname, '..');
const allowedPackages =
  /^(react|react-dom|react-dom\/client|@gokulravichandran-ux\/claude-ds(\/styles\.css)?|@fontsource\/inter\/.+|\.{1,2}\/.+)$/;
const tokenOnly =
  /^(color|background|border|outline|box-shadow|font|line-height|letter-spacing|fill|stroke|padding|margin|gap|row-gap|column-gap|inset|top|right|bottom|left|width|height|min-|max-|border-radius|flex-basis)/;
const plainValue =
  /^(0|auto|none|inherit|transparent|100%|100dvh|100vh|min-content|max-content|fit-content|solid|dashed)$/;

const problems = [];
const files = readdirSync(join(root, 'src'), { recursive: true }).map((f) => join(root, 'src', f));

for (const file of files.filter((f) => /\.tsx?$/.test(f))) {
  const code = readFileSync(file, 'utf8');
  for (const [, source] of code.matchAll(/(?:from|import)\s*\(?\s*['"]([^'"]+)['"]/g)) {
    if (!allowedPackages.test(source))
      problems.push(`${relative(root, file)}: package "${source}" is not allowed`);
  }
}

for (const file of files.filter((f) => f.endsWith('.css'))) {
  const css = readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  for (const [, prop, value] of css.matchAll(/(?:^|[;{])\s*([a-z-]+)\s*:\s*([^;{}]+)(?=[;}])/g)) {
    if (!tokenOnly.test(prop)) continue;
    const rest = value
      .replace(/calc\(var\(--spacing\) \* [\d.]+\)/g, '')
      .replace(/var\(--[\w-]+\)/g, '')
      .trim();
    const ok = rest.split(/\s+/).every((part) => part === '' || plainValue.test(part));
    if (!ok)
      problems.push(`${relative(root, file)}: "${prop}: ${value.trim()}" does not use a Claude DS token`);
  }
}

if (problems.length) {
  console.error(`Design system check failed:\n- ${problems.join('\n- ')}`);
  process.exit(1);
}
console.log('Design system check passed: only Claude DS components and tokens.');
