# Technical conventions

The rules this product needs and no other would.

What follows from the tools rather than from the product — Convex, Better Auth, Cloudflare, bun,
Biome, the version resolved from git tags — is in `docs/stack.md` beside it. **That file belongs to
the kernel and is not edited here**; this one is yours.

The domain is in `CONTEXT.md`, the screens in `docs/ux.md`, the journeys in `docs/userflow.md`, the
layout in `docs/layout.md`, the three non-shipping routes in `docs/design-tooling.md`.

A convention in this document should be settled. One that is still open is a convention the code
will settle by accident, in whichever direction the first file went.

---

## Structure

```
convex/
  schema.ts          tables and indexes
  rules/             pure logic — NO Convex import
  http.ts            httpRouter — Better Auth's routes and this app's endpoints
src/
  app.config.ts      the app's name, and every handle derived from it
  config/            what the kernel renders and cannot know on its own
  routes/            TanStack Start file-based routing
  components/
    screens/         a screen's appearance, with no data of its own
  lib/               client utilities
docs/
```

Two directories carry a rule rather than a habit.

### `convex/rules/` carries the real decisions

Pure functions, with no dependency on Convex, testable without infrastructure. They are importable
**from both sides**, which is what lets a constant exist in a single place while the server and the
client each derive what they need from it. Any rewrite of such a value elsewhere is a bug waiting to
happen.

The directory is also where the interesting tests live, precisely because nothing in it needs a
deployment to run.

### `src/config/` is the product's half of what the kernel renders

Five files, each the counterpart of something the kernel owns: `stack.ts` feeds the Technical pages,
`design-catalog.tsx` the documentation's last sidebar group, `schema-board.ts` the four things a data
model board cannot derive from a schema, `flow-board.tsx` the screens and transitions on the flow
board, `analytics.ts` the events this product sends.

`analytics.ts` also carries a decision rather than only data, and it is the one to record here: the
consent posture. `docs/analytics.md` supplies the mechanism and a conservative default; **which
regimes apply and what the banner says is this app's to decide**, and an unwritten decision is one
that gets re-taken differently by whoever next touches the file.

Anything the kernel would have to edit for this app to be correct belongs here, and nothing else
does. `docs/kernel.md` says why.

---

## The container/view split

**A route reads data and holds gestures. A view takes props and returns markup.** Nothing in
`src/components/screens/` knows what a query is.

This is not a style preference, and it is the one convention worth defending hardest: it is what
makes `/prototype` possible. The flow board renders these same views with frozen data, so every
state `docs/ux.md` names can be looked at side by side. A screen that reads its own data cannot go
on a board, and the board fills up with a parallel set of mockups that drift from the product on the
first change.

---

## <The rule that decides this product's route structure>

Every product has one constraint that settles how its routes are cut, and it is worth finding before
the first route rather than after the first animation that refuses to play.

One that recurs: **a CSS transition interpolates between two successive values of one DOM node.** If
the node is destroyed and recreated between two states, the browser paints the final state directly
and the transition never exists. Two routes rendering the same page through two differently named
components are a remount boundary even when the screen looks identical — so a screen whose states
must animate between each other is one route, and its state comes from the query rather than the
URL.

---

## Errors

**No silent failure.** A function that cannot do its job throws; it does not return an empty object a
caller will mistake for "nothing to do".

**The errors the client has to tell apart carry a type**, because the journey gives them different
behaviours. A generic message forces the interface to guess, and it guesses wrong at the moment it
matters.

---

## Tests

Name the harnesses, what each covers, and what none of them can reach.

The product this kernel came from ran three, all by hand, with no test runner installed — two
standalone `tsx` scripts and one Python script against a live deployment. That is a defensible scale
and it costs no configuration; `vitest` and `convex-test` remain the natural path the day the number
of cases justifies it.

What is worth writing down whatever the scale: **which claims are measured rather than inspected.**
A rule that a payload never exceeds a size is proven by weighing the response, and by nothing else.

### `ci:test` is what the pipeline runs

`.github/workflows/ci.yml` runs one script, `ci:test`, and it is the app that decides what that
chains. The workflow is owned by the kernel, so a step added to it would be lost at the next sync;
`package.json` is the app's, so the seam lives there.

Chain into it only the harnesses that **can** run in CI. A harness needing a live deployment, a
server on localhost or a network call stays out and gets run by hand — and say so here, beside the
harness, or somebody will add it to the chain and spend an afternoon on a red pipeline.
