# Social media manager

The front end of the [socialmedia-manager Figma file](https://www.figma.com/design/SrlhxoxykF9UtSJlaDb1de/socialmedia-manager-claudeDS),
built only from [Claude DS](https://github.com/gokulravichandran-ux/Claude-DS)
([Storybook](https://gokulravichandran-ux.github.io/Claude-DS/)).

## Run it

Needs Node 22 or newer. No access token is needed: the design system package is in `vendor/`.

```bash
npm install
npm run dev
```

## Commands

| Command            | What it does                                                        |
| ------------------ | ------------------------------------------------------------------- |
| `npm run dev`      | Run the app locally                                                 |
| `npm run build`    | Type-check and build into `dist/`                                   |
| `npm run check:ds` | Fail if anything other than Claude DS components and tokens is used |
| `npm run verify`   | Every check CI runs (first time: `npx playwright install chromium`) |

## Screens

| Screen        | Figma                                                   | Code                                   |
| ------------- | ------------------------------------------------------- | -------------------------------------- |
| Analytics     | Dashboard section: `5:3538` (Light), `5:3579` (Dark)    | `src/pages/Analytics.tsx`              |
| Members       | User management flow: `5:3624`, `5:3724`, `5:3841`      | `src/pages/members/Members.tsx`        |
| Member detail | User management flow: `5:3966`, `5:4072`                | `src/pages/members/MemberDetail.tsx`   |
| Create post   | Create post flow: `33:3963` (eight screens, Jira WAT-8) | `src/pages/create-post/CreatePost.tsx` |

Pages are linked in `src/routes.ts`. Dark mode is in the account menu, top right. Changes to members
and posts are kept in memory, so reloading brings the sample data back.

## Updating Claude DS

In the Claude DS repository, check out the release tag, then run `npm ci`, `npm run build` and `npm pack`. Copy the
`.tgz` into `vendor/`, delete the old one, and run
`npm install ./vendor/claude-ds-<version>.tgz`.
