# Rules for this repository

This is the application. The design is the Figma file `SrlhxoxykF9UtSJlaDb1de`; the design system is
`@gokulravichandran-ux/claude-ds` (Figma file `EsdsWlGCQQvVZ3N3GBWCYs`).

## Strictly Claude DS

1. Every interface element is a Claude DS component. No raw buttons, links, inputs, tables or SVGs, and no other UI
   library. ESLint and `npm run check:ds` enforce this.
2. App CSS (CSS modules) is for layout only, and every value is a Claude DS token: `var(--spacing-6)`,
   `calc(var(--spacing) * 95)`, `var(--foreground)`.
3. Figma component names and variants match the code: `Button variant=primary` is `<Button variant="primary">`.
4. If Claude DS lacks something, stop and say so. It is added to Claude DS first (Figma, code, release), then the
   package in `vendor/` is updated. Never build a local replacement.

## How a screen is built

1. The owner approves the design in Figma.
2. One branch and one pull request per screen (`feature/<screen>`).
3. Compare the result with Figma at the design's size, in Light and Dark.
4. Run `npm run verify` before every push.
5. The owner reviews and merges. Never push a screen to `main` directly.

Sample data lives in `src/data/`. There is no backend.
