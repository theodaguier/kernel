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

## Icons

**Phosphor, and always the `/ssr` entry.**

```tsx
import { MagnifyingGlass } from "@phosphor-icons/react/ssr";

<MagnifyingGlass weight="…" />
```

Phosphor rather than another set for a reason worth naming: it ships six weights of the same
drawings. A set with one weight forces a choice between an icon too light beside 500-weight text and
one too heavy beside a label, and the usual answer is to mix two families.

`@phosphor-icons/react/ssr` and never the package root. The root's icons resolve their weight and
colour from a React context, which is what makes them client components. The `/ssr` build takes
everything from props and renders on the server like any other element, which is what this stack
wants.

### The weight is this product's decision, and it goes here

> **Weight.** Not settled.

One weight, everywhere, and it is a direction decision rather than a preference — it belongs beside
the palette and the type scale, not in whichever component was written first. Two things worth
knowing before choosing:

- an **achromatic** direction pushes toward `fill`, because a stroked glyph with no colour carrying
  it is a hairline against a near-flat surface, and it reads as faint beside a 500-weight label;
- a direction with a **strong accent** can carry `regular` or `bold`, since the colour does the work
  the mass would otherwise have to.

### There is no default, and there cannot be one

The obvious move is an `IconContext.Provider` at the root. **It does nothing here.** The `/ssr`
build's base component reads no context at all: `weight` comes from props and falls back to
`regular`. A provider renders, changes nothing, and looks like it worked.

So the weight is written at every call site, which makes a forgotten one a real defect and an
invisible one — nothing overlaps, nothing overflows, nothing errors, and one icon on one screen
simply has less mass than its neighbours.

Hence a command rather than an eye:

```
bun run check:icons
```

`scripts/check-icons.ts` resolves which names come from Phosphor **per file** rather than guessing
from capitalisation, so it stays quiet enough to be worth running. It checks that a weight was
chosen and never which one — that part is the paragraph above. It exits non-zero naming the file and
line.

The three non-shipping routes are exempt, along with `src/components/ui/`: those files arrive from
the shadcn CLI and are replaced by it, so a weight added there is lost at the next `add`. An icon a
product wants at its own weight belongs in the component using the primitive, not in the primitive.

---

## Destructive actions

A destructive action is one a reader cannot walk back, and the system has two marks for it, not one.
**Which mark is not a question of how red.** It is a question of whether the action is about to
happen or merely being reached for.

- **`destructive`** — a filled red pill. The *confirmation*, where the action is one tap from landing
  and the colour is the last warning. A screen carries one of these at most.
- **`ghost-destructive`** — a red label on a transparent ground. The *trigger*, the thing a
  destructive verb looks like in a list row or as a trailing control, the one that opens the
  confirmation. iOS puts the text in red and leaves the row neutral; this is the same.

A destructive verb that goes straight through with no confirmation takes `destructive`; one that
opens a confirmation takes `ghost-destructive`. The mistake both exist to prevent is the unmarked
case — a "Remove" beside a member, or a "Leave this household" at the foot of a screen, drawn as a
neutral control because nobody chose a variant. That is invisible when it happens: a red label
renders neutral, nothing overlaps, nothing overflows, nothing errors, and the hazard is simply gone
from the page. The native primitives (`ListRow`, `NativeButton`, `MenuItem`) carry the same intent
as a boolean `destructive`, and an alert action carries it as `role="destructive"`.

Hence a command, of the same shape as `check:icons`:

```
bun run check:destructive
```

The vocabulary is deliberately narrow — `remove`, `delete`, `leave`, `withdraw`, `discard`,
`abandon`, `forget`, `sign out`, `erase`, `revoke`, and their close kin — and lives in the check
rather than in this document. Verbs that are destructive *sometimes* (`reset`, `clear`, `close`) are
out, because flagging them cries wolf more than it catches an omission. A label that matches the
vocabulary but is not destructive in context — a "leave it running" that keeps something alive — is
silenced with a `check-destructive:ignore` comment on the line or the one above it.

The check reads the label, not the handler, because the handler is a variable and the label is
usually a literal. That is its honest limit: a label or a variant passed in dynamically is out of
reach, and the rule has to travel with those by review. What it catches reliably is the literal verb
that should have worn a mark and does not — the case that would otherwise never be reported.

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

## <What this product accepts as an upload>

Delete this section if nothing is ever uploaded. Otherwise it holds four answers, and they are
answers no boilerplate can supply because each of them costs money or exposure in a way that is
specific to this product.

| | |
|---|---|
| **the formats** | the closed list, and the reason a format that is not on it was left off |
| **the ceiling** | the largest file accepted, derived from what these readers are connected to rather than from a platform limit |
| **public or private** | whether a stored file may be served by a bearer URL, or has to go through an `httpAction` that checks the session on every request |
| **the compression budget** | the longest edge and the quality per kind of image, so three screens cannot disagree |

`docs/uploads.md` is owned by the kernel and holds the mechanism, the traps and the reasoning
behind each of those four. **What is decided here is only the part that is this product's.**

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
