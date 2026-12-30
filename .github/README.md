# docs

My Obsidian vault, published at [docs.saurav.page](https://docs.saurav.page/) with a vendored fork of [Quartz 4](https://quartz.jzhao.xyz/).

## Commands

```sh
bun install
bun run sync         # clone the vault into apps/web/vault
bun run dev          # http://localhost:8080, rebuilds on note and source changes
bun run build        # static site in apps/web/public
bun run check-links  # notes that link to nothing
bun run lint         # oxlint
bun run typecheck    # tsc, for every package
bun run test         # vitest (quartz) and bun test (web)
bun run knip         # unused files and dependencies
bun run fmt          # oxfmt (fmt:check in CI)
```

## Layout

- `apps/web`: the site. `quartz.config.ts` picks plugins and theme, `quartz.layout.ts` arranges components, `scripts/` syncs the vault and checks links.
- `packages/quartz`: the engine, `@repo/quartz`, and its `quartz` command. `docs/` is Quartz's own documentation; `bun run docs` in `apps/web` serves it.
- `packages/config`: shared tsconfig and oxfmt settings.

## Deploys

Vercel builds every push with `bun run deploy`, which clones the vault and builds the site. Settings are in `apps/web/vercel.json`; the project's root directory is `apps/web`, and it needs a `VAULT_TOKEN` that can read the private vault repo. A push to the vault repo should call the project's deploy hook.
