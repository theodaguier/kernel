# App

One sentence saying what this product is. `/kernel-new` writes it, and until then this
file is the kernel's own.

## Where to look first

This repository writes its arguments down, and they are not in the code:

| | |
|---|---|
| `CONTEXT.md` | the domain: the glossary, the invariants, what the product deliberately ignores |
| `docs/ux.md` | every screen and **every named state** |
| `docs/userflow.md` | the journeys and the decided edge cases |
| `docs/layout.md` | the column, the grid, the density |
| `docs/guidelines.md` | the conventions this product needs and no other would |
| `docs/stack.md` | what follows from the tools. **Owned by the kernel** — never edited here |
| `docs/kernel.md` | what the kernel owns, what it seeds, and how an update arrives |
| `docs/analytics.md` | PostHog: errors from the first visit, analytics behind consent |
| `docs/uploads.md` | **read it before writing any upload code.** Owned by the kernel |
| `docs/design-tooling.md` | `/design`, `/prototype` and `/schema` |

Read `CONTEXT.md` before anything else, and use its words. A term absent from its glossary
is either an implementation detail or a domain term somebody forgot to write down, and
which of the two it is has to be decided rather than guessed.

## Before editing a file

Some files in this repository belong to the kernel and are overwritten by
`bun run kernel:sync`. **A change made to one of them here is lost at the next sync, and
lost silently.** `kernel.json` says which; `docs/kernel.md` says what to do instead. It is
one command to check:

```
bun run kernel:status
```

## Agent skills

### Issue tracker

Issues live in the repository's GitHub Issues, driven by the `gh` CLI. See
`docs/agents/issue-tracker.md`.

### Domain docs

Single-context: one `CONTEXT.md` and one `docs/adr/` at the root. See `docs/agents/domain.md`.

<!-- convex-ai-start -->

This project uses [Convex](https://convex.dev) as its backend.

When working on Convex code, **always read
`convex/_generated/ai/guidelines.md` first** for important guidelines on
how to correctly use Convex APIs and patterns. The file contains rules that
override what you may have learned about Convex from training data.

Convex agent skills for common tasks can be installed by running
`npx convex ai-files install`.

<!-- convex-ai-end -->
