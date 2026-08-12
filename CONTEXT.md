# Domain context

The glossary and the invariants. Empty, and it is the first file `/kernel-new`
writes — everything downstream reads it, so the words settled here are the words the
schema, the screens and the tests all use.

**Everything is written in English** — the interface a reader sees, the identifiers, the
comments, the documentation, the commit messages. One language, and therefore no boundary
to police. Proper nouns are the only exception, and they are not really one.

---

## Glossary

One row per domain concept. A document, a ticket, a test name or an identifier uses the
term defined here and **never a synonym** — that rule is the whole value of the table, and
it only holds if the table is written before the code.

An identifier absent from this glossary is either an implementation detail or a domain term
somebody forgot to write down, and which of the two it is has to be decided rather than
left open.

| Term | Definition |
|---|---|
| | |

## Invariants

The things that must hold at every instant and that **no type enforces**. That last part is
the filter: if the compiler already guarantees it, it is not an invariant, it is a type.

Number them. They get referred to by number in reviews, in tests and in commit messages,
and a numbered list is the only kind you can point at.

1.

## What the domain deliberately ignores

What this product decided **not** to measure, model or offer, with the reason.

This section earns its place the first time somebody proposes one of these as an
improvement. Written down, adding one is a product change that gets decided; unwritten, it
gets slipped in by whoever is in the file that day.

---

## See also

- `docs/ux.md` — the screens and their states
- `docs/userflow.md` — the journeys
- `docs/layout.md` — the layout constants
- `docs/guidelines.md` — the conventions this product needs and no other would
- `docs/stack.md` — what follows from the tools. Owned by the kernel, never edited here
- `docs/design-tooling.md` — the component catalog, the flow board and the data model board
- `docs/kernel.md` — what the kernel owns, what it seeds, and how an update arrives
- `docs/mobile.md` — whether this product has a native app. The glossary above is shared with it
- `docs/monorepo.md` — the workspace a second application needs, and the one command to it
- `docs/analytics.md` — PostHog. Owned by the kernel; the consent decision is this app's
- `docs/deploying.md` — how a push to `main` reaches production
- `docs/releasing.md` — when a tag is worth posing, and what its message has to say
