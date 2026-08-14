# The monorepo

One repository, more than one application. When it is worth it, what shape it takes here,
and why that shape is not the one the Turborepo documentation draws.

---

## Not yet

A workspace layout buys a build graph, a second resolution pass and a cache. It costs a
level of indirection on every path, every script and every tool that knew where things
were. Around a single application that is machinery with nothing to orchestrate.

So there is one trigger, and it is not the feeling that the repository is getting big:

> **A second application has to exist.**

A second application is one with its own `package.json`, its own TypeScript project, its own
bundler, and a React it pins itself. A native app is the usual one — `docs/mobile.md` owns
that decision. A marketing site on a different framework is another. A second set of routes
in the same Vite app is neither, and neither is a directory you would like to tidy.

---

## The command

```
bun run monorepo --check    what it would write
bun run monorepo            do it
```

It writes four things and **moves nothing**: `workspaces` and a wider `typecheck` in
`package.json`, a `turbo.json`, and the two directories with a note in each saying what goes
in it. Then `bun install`.

It runs once. A further application after that is a directory, a `package.json` and its
three task scripts — turbo already has the tasks, so there is nothing left to register.

---

## The layout, and why the web app is not in `apps/`

```
src/  convex/  public/  vite.config.ts  wrangler.jsonc     the web app, at the root
apps/
  mobile/       Expo, when it exists. See docs/mobile.md
packages/       what two applications need and neither owns
docs/  scripts/  .github/  biome.json  turbo.json
```

Every Turborepo example puts the first application in `apps/web`. This one does not, and the
reason is specific rather than a preference.

**Four kernel-owned files derive what they render by reaching out of `src/`:**

| | reaches |
|---|---|
| `src/routes/manifest.tsx` | `../../convex/schema`, `../../package.json` |
| `src/components/schema/model.ts` | `../../../convex/schema` |
| `src/components/design/sections/technical.tsx` | `../../../../package.json` |

That is not incidental — it is the property the front door, the data model board and the
Libraries page are built on. Nothing on them is a second copy, so nothing on them can go
stale. Moving `src/` into `apps/web` breaks all four at once, and **an app cannot fix it**:
every one of those files is owned, so the repair would be overwritten by the next
`kernel:sync`, silently.

Fixing it properly means an alias layer the app owns — a split `tsconfig`, a `paths` block,
and the same aliasing repeated for Vite's config loader. That is a real refactor of the
kernel's module boundaries, and it buys symmetry between two applications, one of which does
not exist yet.

So the shape here is asymmetric, and the asymmetry is the claim: **this repository has one
application that IS the repository, and any number of others that are not.** The second one
is a workspace with a normal shape, and it loses nothing by the first one not being.

What that costs is honest to state: `package.json` at the root holds both the workspace
declaration and the web app's dependencies, and `apps/mobile` and the web app do not look
alike. If a third application ever makes that intolerable, the fix is the alias layer above,
in the kernel, and then a move — not a local edit.

---

## What turbo does and does not run

| | |
|---|---|
| `bun run typecheck` | the app, then the backend, then `turbo run typecheck` over the workspaces |
| `bun run build` | **the web bundle, and only that** |
| `turbo run build` | the workspaces |

`typecheck` is widened by the migration because `.github/workflows/ci.yml` is owned by the
kernel and runs that exact command. Widening what the name covers is the only way an app
gets a second workspace into the pipeline without editing a file that would be overwritten
at the next sync — the same seam `ci:test` is.

`build` is deliberately left alone. `deploy.yml` builds the Worker with it, and it has to
keep meaning the web bundle and nothing else. A native app is built by EAS, on its own
cadence, and has no business in a chain that ends with `wrangler deploy`.

Until a workspace exists, `turbo run typecheck` finds nothing and returns immediately. The
pipeline does not change shape on the day the migration runs; it changes on the day the
second application lands.

### The root project excludes `apps/` and `packages/`, and it always did

`tsconfig.json` includes `**/*` because it is the web app's project and, before the
migration, everything under the root was the web app. It is not after, so it carries an
`exclude` for both directories permanently — the cost before the migration is nil, since
neither exists.

Getting this wrong does not look like a configuration mistake, which is why it is written
down. The first workspace to land was an Expo app; the root project compiled its files under
the web app's settings and reported that a React Native `View` has no `className`, that its
`@/…` paths resolve to nothing, and that `vite/client` was missing — **eighteen errors, none
of them real, in files that typecheck cleanly under their own project one directory down.**
Every one of them invites a fix in the workspace, and every such fix would be wrong.

Two things that make it worse than a normal misconfiguration: the workspace is *also*
checked correctly by `turbo run typecheck` in the same command, so the same file passes and
fails in one run; and the root project is kernel-owned, so an app that diagnoses this
correctly still cannot fix it — which is the case this paragraph exists to prevent.

---

## What the second application takes from this repository

| | |
|---|---|
| the backend | `../../convex/_generated/api`, out of the workspace and into the root. Under Metro that needs `watchFolders` and `nodeModulesPaths` in `metro.config.js` — the documented Expo monorepo setup, not a workaround |
| `CONTEXT.md` | one glossary, and that is the entire point of the file |
| `docs/ux.md`, `docs/userflow.md` | the screens and the journeys are the product's, not one surface's |

And what it must not take: `src/components/ui/`, which is Radix on the DOM, and
`docs/layout.md`, which is a web column. `docs/mobile.md` argues both, and holds the one
thing that is copied in neither direction and derived instead — the token layer.

---

## Dependencies stay at the root, until they do not

The migration does not move any dependency into a workspace. Bun hoists them into the root
`node_modules` anyway, so one declaration at the root resolves from everywhere.

What makes a per-workspace declaration worth writing is **two workspaces needing different
versions of the same package** — which is exactly what `apps/mobile` does with React and
React Native, and which it declares for itself. Move one down when that day comes, one at a
time, with a typecheck after each.

---

## See also

- `docs/mobile.md` — the native surface, which is the usual reason to be reading this
- `docs/kernel.md` — owned, seeded, and why an owned file may not be edited here
- `docs/deploying.md` — the pipeline, which this deliberately does not change
