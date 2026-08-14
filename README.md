# Kernel

A boilerplate that carries a method rather than a starting point.

[![ci](https://github.com/theodaguier/kernel/actions/workflows/ci.yml/badge.svg)](https://github.com/theodaguier/kernel/actions/workflows/ci.yml)
[![deploy](https://github.com/theodaguier/kernel/actions/workflows/deploy.yml/badge.svg)](https://github.com/theodaguier/kernel/actions/workflows/deploy.yml)
[![releases](https://img.shields.io/badge/releases-annotated_v*_tags-0b0b0b)](https://github.com/theodaguier/kernel/releases)

[![TanStack Start](https://img.shields.io/badge/TanStack_Start-ff4154?logo=react&logoColor=white)](https://tanstack.com/start)
[![Convex](https://img.shields.io/badge/Convex-f04?logo=convex&logoColor=white)](https://convex.dev)
[![Better Auth](https://img.shields.io/badge/Better_Auth-000)](https://better-auth.com)
[![Cloudflare Workers](https://img.shields.io/badge/Cloudflare_Workers-f38020?logo=cloudflare&logoColor=white)](https://workers.cloudflare.com)
[![Tailwind v4](https://img.shields.io/badge/Tailwind_v4-38bdf8?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Biome](https://img.shields.io/badge/Biome-60a5fa?logo=biome&logoColor=white)](https://biomejs.dev)
[![bun](https://img.shields.io/badge/bun-1.3.9-fbf0df?logo=bun&logoColor=black)](https://bun.sh)
[![PostHog](https://img.shields.io/badge/PostHog-optional-1d4aff?logo=posthog&logoColor=white)](https://posthog.com)

What a clone gives you is not a blank app with the wiring done. It is the wiring done **and
the three instruments that let a direction be judged before it is committed to**:

| | the question it settles |
|---|---|
| `/manifest` | what is this, what is it made of, and where do I look |
| `/design` | does a component hold the visual direction, in both themes — and what is the product made of |
| `/prototype` | do the screens hold together, and is the path between them the one `docs/userflow.md` describes |
| `/schema` | what is stored, what points at what, and which of those links the database enforces |

None of the four ships — they 404 in production, by a guard on the route rather than a
build flag, so they stay one `bun run dev` away and never need a special command to reach.

All four are **derived from the product rather than drawn beside it**. `/schema` reads
`convex/schema.ts` as an object, `/prototype` renders the product's own views fed frozen
data, `/design` reads the same tokens the product does. A catalogue with its own palette
proves nothing about the palette that ships.

---

## Install

```
bun create theodaguier/kernel my-app
cd my-app
bunx convex dev      # in another terminal, and leave it running
bun run setup        # asks, then does it
bun run dev
```

`bun run setup` **detects everything in silence, then asks once.** What is missing arrives
on one screen, pre-selected — space toggles, enter confirms — and only the steps you keep
ask for values.

It names the app, sets the two Convex deployment variables without which every page returns
`{"status":500,"unhandled":true,"message":"HTTPError"}`, takes a PostHog key, creates the
GitHub repository and pushes, copies the Convex URLs to it as repository variables, and
poses the first version tag. It stops at the one step it cannot run for you — `bunx convex
dev`, which is interactive and keeps running afterwards.

The command each step runs is printed as it runs, so the transcript afterwards is the list
of what happened and every line of it can be replayed by hand.

`bun run setup --check` is the same thing with nothing behind it: a report, for when you
want the list rather than the doing. CI uses that one.

`bun create` downloads the repository, drops the kernel's history, initialises a fresh one,
installs, **and names the app** — `src/app.config.ts` and `wrangler.jsonc` both take the
destination directory's name, so `my-app` becomes `My app` / `my-app` before you open an
editor.

The repository is private, so `bun create` needs a token with read access:

```
export GITHUB_TOKEN="$(gh auth token)"
```

`setup` changes nothing. It reports what is done, what is missing, and the exact command for
each gap — the app's name, the Convex deployment, the Worker's name, the three repository
secrets, the three variables, the version tag. Run it whenever you are not sure what is
left.

**`bunx convex dev` comes before `bun run dev`.** Both Convex URLs are baked into the bundle
at build time rather than read at runtime, so a dev server started without them fails on the
first request. The error says exactly that, and it still surprises people once.

`docs/getting-started.md` is the whole path, from this clone to a deployed app.

## Build

Five staged skills in Claude Code. Each stops and hands you something to look at before the
next one runs.

| | writes | you check |
|---|---|---|
| `/kernel-new` | `src/app.config.ts`, `CONTEXT.md` | the glossary. Everything downstream uses those words |
| `/kernel-direction` | the token layer in `src/styles.css` | `/design?c=colors`, **in both themes** |
| `/kernel-docs` | `docs/ux.md`, `userflow.md`, `layout.md` | `ux.md`, which the next two implement |
| `/kernel-schema` | `convex/schema.ts`, `convex/rules/` | `/schema` — the board is derived, so a wrong model is visible |
| `/kernel-screens` | the routes, the views, the flow board | `/prototype` — every named state has a frame |

The direction checkpoint carries the most weight. A design system generated in one pass and
never looked at is exactly how a product ends up looking generated.

## Ship

Push to `main`. That is the whole interface.

```
ci.yml  →  version from a clean tree  →  convex deploy  →  stamp
        →  build  →  wrangler deploy  →  both halves report the version
```

`ci.yml` gates it through `needs:` rather than `workflow_run`, so a push that does not
typecheck never reaches production. Convex goes first because its schema validation is the
cheapest rejection in the pipeline. The stamp lands after the deploy and never before: a
stale answer beats a false one.

**A tag is the version and nothing else is.** `package.json` carries no `version` field and
must not gain one. `deploy.yml` resolves the version with `git describe` and refuses a bare
commit, so the first deploy needs a reachable `v*` tag.

```
git tag -a v0.3.1 && git push origin v0.3.1
```

Annotated, always — and the message **is** the release note, published verbatim by
`release.yml`. A tag ships nothing: `main` already deployed, so a tag names a build that is
live. There is no `CHANGELOG.md`.

## Keep up with the kernel

Every file is one of three things, and `kernel.json` says which:

| | | `kernel:sync` |
|---|---|---|
| owned | engine. Generic, no product knowledge | overwrites it |
| seeded | shape given once, content yours | never writes; reports that upstream moved |
| untracked | you wrote it | ignores it |

```
bun run kernel:status    # which version, what moved upstream
bun run kernel:sync      # write the owned files, report the seeded drift
```

**The rule the whole thing rests on: a kernel-owned file never needs editing by an app.**
Where a file would mix engine and content it is split instead — the rendering stays owned,
the data it renders moves to `src/config/`. `docs/kernel.md` is the full account.

## Every command

| | |
|---|---|
| `bun run setup` | what is done, what is missing, and the command for each gap |
| `bun run dev` | localhost:3000 |
| `bun run typecheck` | twice: the app, then `convex/` |
| `bun run check` | Biome, format and lint |
| `bun run build` | the client bundle and the server bundle |
| `bun run deploy` | the whole chain, by hand. CI does this on a push |
| `bun run version:print` | the string, for a shell |
| `bun run kernel:status` | what a sync would change |
| `bun run kernel:sync` | pull the kernel |
| `bun run monorepo` | open `apps/*` and `packages/*`. Once, the day a second app exists |

Always `bun run <script>` and never `bun <script>`: `bun build` and `bun test` are real bun
subcommands, and would run neither.

## The documents

Each owns exactly one question, and none repeats another.

| | |
|---|---|
| `docs/getting-started.md` | from a clone to a deployed app |
| `docs/stack.md` | every trap that cost a day to find. **Read this before debugging auth** |
| `docs/kernel.md` | what the kernel owns, and how an update arrives |
| `docs/mobile.md` | whether this product has a native app, and what the two halves share |
| `docs/monorepo.md` | the day a second application needs a workspace of its own |
| `docs/analytics.md` | PostHog: error tracking on by default, analytics behind consent |
| `docs/uploads.md` | accepting a file from outside: what to authorise, compress, verify and sweep |
| `docs/design-tooling.md` | the three instruments, and the recipes for adding to them |
| `docs/layout.md` | the column, the grid, the density |
| `docs/deploying.md` | the pipeline, with this app's real addresses |
| `docs/releasing.md` | when a tag is worth posing, and what its message has to say |
| `CONTEXT.md` | the domain: the glossary, the invariants, what the product ignores |

`docs/stack.md` is the most valuable text here. It holds the Better Auth × Convex
integration and what does *not* apply from the standard docs, the exact version pin and why
loosening it breaks a type three files away, the Cloudflare Worker environment trap, and the
two Vite ordering constraints. Every one of them was learned by being bitten.
