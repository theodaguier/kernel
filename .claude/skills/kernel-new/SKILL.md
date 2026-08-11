---
name: kernel-new
description: "Stage 1 of 5. Turn a concept into this app's identity: writes src/app.config.ts and CONTEXT.md — the glossary, the invariants, and what the product deliberately ignores. Run this first on a fresh clone of the kernel, before any direction, document, schema or screen."
---

# Stage 1 — what this product is

The first of five staged skills. Each one stops and hands you something to look at before
the next runs, and this is deliberate: the failure mode of generating an app in one pass is
not that it breaks, it is that it looks generated.

| stage | writes | you check |
|---|---|---|
| **1. `/kernel-new`** | `src/app.config.ts`, `CONTEXT.md` | the glossary |
| 2. `/kernel-direction` | the token layer | `/design?c=colors`, both themes |
| 3. `/kernel-docs` | `ux.md`, `userflow.md`, `layout.md` | `ux.md` |
| 4. `/kernel-schema` | `convex/schema.ts`, `convex/rules/` | `/schema` |
| 5. `/kernel-screens` | routes, views, the flow board | `/prototype` |

## Refuse to run if

- `src/app.config.ts` already names something other than `App`. This stage has run. Say so
  and stop rather than rewriting an identity the rest of the repository is already using.

## What this stage is for

**Every later stage uses the words settled here and only those words.** The schema's table
names, the screens' labels, the tests' names, the commit messages. That is the whole reason
the glossary comes before anything else — a term invented in stage 4 because stage 1 never
named it is a term that will have three synonyms by stage 5.

## Interview

Ask, and wait for answers. Do not infer a domain from the app's name.

1. **What is this, in one sentence?** Not the pitch, the mechanism.
2. **Who uses it, and what are they called?** "User" is a default, not an answer — a
   reader, a player, a member, an operator, a patient. The word ends up on screen.
3. **What are the nouns?** The three to eight things the product is about. For each: what
   identifies it, and what it is called in the singular. These become tables in stage 4 and
   they are chosen here.
4. **What must always be true?** Rules that no type enforces. This is the invariants
   section and it is the hardest question — push for two or three, and take "I don't know
   yet" over an invented one.
5. **What does this deliberately NOT do?** Score, ranking, notifications, sharing,
   collaboration. Naming a non-goal now is what makes adding it later a decision rather
   than a drift.
6. **Does it need accounts?** Anonymous-first, sign-in required, or none at all. Better
   Auth is already wired; the answer changes which plugins stage 5 turns on.

If an answer is thin, say which one and why it matters, then ask again. A vague glossary is
worse than a short one.

## Write

### `src/app.config.ts`

The two declared values only — `NAME` and `SLUG`. Everything else in that file derives, and
nothing about the derivations should be edited.

Then update `AGENTS.md`'s first line and heading with the name and the one-sentence
description.

### `CONTEXT.md`

Fill the four sections the scaffold already lays out. Its own comments say what belongs in
each; follow them rather than restating them here.

Two rules on the writing itself:

- **A definition says what the thing IS, not what it is for.** "A song from the catalogue,
  identified by its `deezerId`, the only durable handle" is a definition. "Lets the player
  guess" is a use.
- **An invariant that a type enforces is not an invariant.** If the compiler already
  guarantees it, delete the row. What belongs is what only code holds up — a count that
  must not exceed six, a uniqueness the database does not constrain.

Number the invariants. They get referred to by number in reviews and tests, and a numbered
list is the only kind you can point at.

## Then stop

Print the glossary back and say plainly:

> Read the glossary before stage 2. Every later stage uses these words and only these
> words, so a term that is wrong here is wrong in the schema, on screen and in the tests.
>
> Then run `/kernel-direction`.

Do not run stage 2. Do not offer to.
