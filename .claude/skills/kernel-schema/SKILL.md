---
name: kernel-schema
description: "Stage 4 of 5. Write convex/schema.ts with an argument beside every field, the pure logic in convex/rules/, and the captions in src/config/schema-board.ts. Run after /kernel-docs and before /kernel-screens."
---

# Stage 4 — what is stored

## Refuse to run if

- `docs/ux.md` still has the placeholder `## <Screen name>` heading. Run `/kernel-docs`.
  A schema written before the screens stores what somebody guessed would be needed.

## The check at the end is a drawing

`/schema` reads `convex/schema.ts` as a runtime object and derives the whole board — every
table, every field, every index, every `v.id()` link. So a wrong model is **visible** rather
than described, and that is why this stage comes with a page to open rather than a diff to
read.

Nothing on that board is drawn by hand. Four things cannot be derived and go in
`src/config/schema-board.ts`; the rest follows from the schema itself.

## `convex/schema.ts`

Tables from the glossary's nouns. Two rules govern the writing:

- **Every field carries the argument for its shape**, in a comment beside it. Especially
  optional: a field optional because rows already exist and a field optional because
  absence *means* something are two different facts, and only one of them is temporary.
- **An index is declared where it is queried from.** Convex will not refuse to scan a table
  you forgot to index — it will just be slow, and the day you notice is the day the table
  is large.

Three shapes worth getting right the first time:

- **Identity is a string, not a `v.id()`.** Better Auth is a Convex component that owns its
  tables inside its own space; nothing here can reference them. A user id is `v.string()`,
  and the link to it is declared by hand in the board config as unenforced.
- **Do not store what expires.** A signed URL, a token, a computed total that any read can
  derive. The kernel's ancestor deliberately had no `previewUrl` column for exactly this
  reason, and wrote the reason above the table.
- **Derived values are not stored.** A streak, a count, a rank: compute them. A stored
  derivation is a second truth with no mechanism keeping it in step.

## `convex/rules/`

Pure functions, **no Convex import**, importable from both sides. This is where the real
decisions live: what a constant is, how an input is normalised, how a deterministic choice
is made, how a value converts to another.

The property that earns the directory: a constant defined here exists in **one** place
while the server and the client each derive what they need from it. Any rewrite of such a
value elsewhere is a bug waiting to happen — and this is also where the interesting tests
live, precisely because nothing here needs a deployment to run.

If any query returns a projection of a document with something withheld, **one function
builds it and every handler calls that one**. If there is only one place the withheld thing
could leak, there is only one place to review. A projection copied into three handlers is a
leak in triplicate waiting on a single lapse of attention.

## `src/config/schema-board.ts`

The four things no schema can state:

| | |
|---|---|
| `PURPOSE` | one sentence per table. Two lines when rendered, which the card's fixed head depends on |
| `EXTERNALS` | what lives outside the schema. Better Auth arrives already declared |
| `DECLARED_EDGES` | links that are not a `v.id()` — `enforced: false`, which draws them dashed |
| `COLUMNS` | the order left to right, which is what points at what |

**Solid means the database checks the link, dashed means nothing does.** That distinction
is the one thing an ERD has to carry: it is the difference between a constraint and a rule
somebody has to keep holding up in code. Every link that is a plain string joining two
tables belongs in `DECLARED_EDGES`, or the board will claim a safety the database is not
providing.

Order `COLUMNS` so that tables owning nothing sit left and tables everything points at sit
right. Then every reference runs one way, and the links that run back are the only ones a
reader has to think about. A table missing from the list is appended to a column of its own
rather than dropped.

## Then stop

```
bun run typecheck
bun run dev
```

Say plainly:

> Open `/schema`. The board is derived, so what it draws is what you wrote — a missing
> index, a link that should have been enforced, a table nobody points at are all visible
> there in a way they are not in the file.
>
> Then run `/kernel-screens`.

Do not run stage 5.
