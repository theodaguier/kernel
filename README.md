# Kernel

A boilerplate that carries a method rather than a starting point.

What a clone gives you is not a blank app with the wiring done — it is the wiring done
**and the three instruments that let a direction be judged before it is committed to**:

| | the question it settles |
|---|---|
| `/design` | does a component hold the visual direction, in both themes — and what is the product made of |
| `/prototype` | do the screens hold together, and is the path between them the one `docs/userflow.md` describes |
| `/schema` | what is stored, what points at what, and which of those links the database enforces |

None of the three ships. All three are derived from the product rather than drawn beside
it: `/schema` reads `convex/schema.ts` as an object, `/prototype` renders the product's own
views fed frozen data, `/design` reads the same tokens the product does. A catalogue with
its own palette proves nothing about the palette that ships.

## The stack

TanStack Start on a Cloudflare Worker, Convex as the backend, Better Auth as a Convex
component, Tailwind v4 with a CSS-first token layer, the shadcn kit, Biome, bun. The
version is resolved from git tags and from nothing else.

Every trap that cost a day to find is written down in `docs/stack.md` — the Better Auth ×
Convex integration and what does *not* apply from the standard docs, the exact version pin
and why loosening it breaks a type three files away, the Cloudflare Worker environment trap
and why both Convex URLs are baked into the bundle. That file is the most valuable thing
here.

## Starting an app

```
git clone git@github.com:theodaguier/kernel.git my-app
cd my-app && rm -rf .git && git init
bun install
bunx convex dev          # creates the deployment, writes .env.local
```

**The Convex step is not optional and it comes before `bun run dev`.** Both Convex URLs are
baked into the bundle at build time rather than read at runtime — `docs/stack.md` argues
why, and it was learned on a Cloudflare Worker — so a dev server started without them
fails on the first request with a message saying exactly that. It is the right error and
it still surprises people once.

Then, in Claude Code, five staged skills. Each stops and asks you to look at something
before the next one runs:

| | writes | you check |
|---|---|---|
| `/kernel-new` | `src/app.config.ts`, `CONTEXT.md` | the glossary. Everything downstream uses those words |
| `/kernel-direction` | the token layer in `src/styles.css` | `/design?c=colors`, **in both themes** |
| `/kernel-docs` | `docs/ux.md`, `userflow.md`, `layout.md` | `ux.md`, which the next two implement |
| `/kernel-schema` | `convex/schema.ts`, `convex/rules/` | `/schema` — the board is derived, so a wrong model is visible |
| `/kernel-screens` | the routes, the views, the flow board | `/prototype` — every named state has a frame |

The direction checkpoint is the one that carries the weight. A design system generated in
one pass and never looked at is exactly how a product ends up looking generated.

## Keeping up with the kernel

Every file here is one of three things, and `kernel.json` says which:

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

## Nothing ships until you look at it

```
bun run dev          # localhost:3000
bun run typecheck    # twice: the app, then convex/
bun run check        # biome
```

`/design`, `/prototype` and `/schema` all 404 in production, by a guard on the route rather
than a build flag — so they stay one `bun run dev` away and never need a special command to
reach.
