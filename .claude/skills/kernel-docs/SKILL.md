---
name: kernel-docs
description: "Stage 3 of 5. Write docs/ux.md (every screen and every named state), docs/userflow.md (the journeys and the decided edge cases) and docs/layout.md (column, grid, density). Run after /kernel-direction and before /kernel-schema."
---

# Stage 3 — the screens, the journeys, the density

Three documents, and between them they are the contract the last two stages implement.

## Refuse to run if

- `CONTEXT.md` has an empty glossary. Run `/kernel-new` — these documents are written in
  its words and there are none yet.

## Why this comes before the schema and the screens

Two properties, and neither is decoration:

- **`docs/ux.md` names every state, and `/prototype` renders exactly the states it names.**
  A state with no name has no frame; a frame with no name in the document means one of the
  two is wrong. Stage 5 depends on this being true.
- **`docs/userflow.md` decides the edge cases once.** An edge case not written down gets
  decided by whoever is in the file that day, differently each time, and nobody finds out
  until two of those answers meet.

## `docs/ux.md`

One section per screen. For each: what it is for in one sentence, then **every named
state** in a table, then the actions and what each triggers.

- **The name of a state is a decision.** It becomes a frame's title, a test's name and what
  everyone says in review. `daily-resume` is a name; "the one where a game is already
  going" is a description.
- **Structure only.** No palette, no typography, no density — those are stage 2's and
  `docs/layout.md`'s. The one exception is hierarchy when it is structural: if one element
  is dominant because it is the gesture the reader repeats, say so and say why.
- Cover the states nobody designs: loading, empty, error, and the state after the action
  succeeded. A screen documented only in its happy state gets built only in its happy state.
- The cross-cutting section arrives written and stays. Do not restate it per screen.

## `docs/userflow.md`

Journeys numbered `F<n>`, edge cases numbered `C<n>`, each with a **decided behaviour**
rather than a description of the problem. "The reader reloads mid-action" is a situation;
"the action is idempotent, the reload shows the same state" is a decision.

Open with the invariant the journeys rest on, if the product has one. The product this
kernel came from had exactly one — a game's state lives on the server, so no journey
depended on what the browser remembered — and one sentence at the top was worth more than
nine defensive branches underneath.

Go looking for the edge cases that recur everywhere: the same action fired twice at once, a
reload in the middle of one, the same account in two tabs, a session expiring between
opening a screen and acting on it, a resource deleted while somebody holds a link to it.

Only journeys written here become connectors on the board. Keep them honest.

## `docs/layout.md`

Mostly arrives written, because the reasoning transfers and the numbers are what change.
Read it, then settle:

- **the column** — its width, and whether there is one at all;
- **the grid** — the kernel's is 4 px, six steps, no half-steps;
- **the control height** — a button and a field side by side must be the same height, and
  that height is what sits on the grid, never the padding that would produce it;
- **the breakpoint** — the kernel has one, at 896 px, and a screen crosses it only by
  earning it. Fill in the table of which screens do.

**Two columns need two blocks of comparable weight, and width is not one of them.** That
sentence is in the file with three failed layouts behind it. Keep it and keep the table it
governs in step with the `wide` prop on `Shell` — a code comment contradicting that table
gets read as permission, which has already happened once.

If the product genuinely has no second layout, say so and delete the breakpoint rather than
leaving an unused token. Any `sm:` or `md:` written in product code means a second layout
was introduced, and that starts here.

## Then stop

Say plainly:

> Read `docs/ux.md`. It is the contract the last two stages implement — the schema stores
> what these screens show, and the flow board renders the states this file names.
>
> Then run `/kernel-schema`.

Do not run stage 4.
