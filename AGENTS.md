# Agent notes

- **Gate**: `bun run fmt:check`, `lint`, `knip`, `typecheck` and `test` from the repo root, the same steps as `.github/workflows/ci.yml`.
- **The engine never imports the site.** The CLI loads `quartz.config.ts` by path and hands it to `src/build.ts`. Page layouts reach the engine as options to `Plugin.ContentPage` and friends.
- **`.scss` and `*.inline.ts` imports need `src/loader.ts`**, a Bun plugin that compiles them on import. It must load before anything that reaches a component. vitest has no such loader, so a test there can import a module only if nothing beneath it imports one of those.
- **`quartz dev` is two processes**: `cli/dev.ts` serves and watches the source, its child `cli/watch.ts` builds and watches the content.
- **`*.inline.ts` runs in the browser.** Register every listener's removal with `window.addCleanup`, or it piles up as the SPA navigates.
- **`build` is never cached by turbo**: the vault is gitignored, so turbo can't see notes change.
- **Quartz is a fork now.** `quartz update` is gone; port upstream fixes by hand.
- **Vercel builds the site** with the settings in `apps/web/vercel.json`, root directory `apps/web`. It runs both commands through the Bun version in `packageManager`, because the engine runs on Bun and Vercel only promises "Bun 1".
- **`cleanUrls` must stay on**: links point to `/page`, the build writes `page.html`.
- **Markdown tables**: `<!-- prettier-ignore -->` on the line above, `:-:` in every delimiter cell, cells unpadded.
