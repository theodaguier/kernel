---
name: kernel-screens
description: "Stage 5 of 5. Build the routes as thin containers, the views as pure components in src/components/screens/, and the flow board in src/config/flow-board.tsx so every state docs/ux.md names has a frame. Run last, after /kernel-schema."
---

# Stage 5 — the screens, and the board that proves them

## Refuse to run if

- `convex/schema.ts` is still `defineSchema({})`. Run `/kernel-schema`.
- `docs/ux.md` has no named states. Run `/kernel-docs`. This stage builds exactly what that
  document names, and with nothing named there is nothing to build against.

## The split, and why it is not a preference

**A route reads data and holds gestures. A view takes props and returns markup.** Nothing
in `src/components/screens/` knows what a query is.

That is what makes `/prototype` possible. The board renders these same views with frozen
data, so every state can be looked at side by side. A screen that reads its own data cannot
go on a board, and the board fills up with a parallel set of mockups that drift from the
product on the first change — which is the failure this whole arrangement exists to avoid.

So: `useQuery` in the route, never in a view.

## Build, in this order

### 1. The views

One per screen, in `src/components/screens/`. Props cover **every state `docs/ux.md`
names** — loading, empty, error, and after the action succeeded, not only the happy one.

Use `Shell` for the envelope and never re-implement it. `bare` when the screen draws its
own surfaces; `wide` only for a screen `docs/layout.md`'s table says takes two columns, and
if you find yourself wanting it for one the table does not list, the table is the thing to
change first.

### 2. The routes

Thin. Read data, hold gestures, pass props. If a route grows a branch that decides what the
screen looks like, that branch belongs in the view as a prop.

### 3. The fixtures and the board

`src/config/flow-board.tsx`. Two properties to preserve:

- **Fixtures are typed against `convex/rules/`.** That is the point of them rather than a
  detail: the day a field is added or a status renamed, the board stops compiling instead
  of quietly showing yesterday's product.
- **The values are dull on purpose.** A fixture that looks designed gets read as a design
  decision. Derive anything time-dependent from the clock rather than writing it down — a
  hard-coded future instant reads as a countdown of several thousand hours a few months on,
  which nobody can judge the design of.

Then one frame per named state, and one connector per journey `docs/userflow.md` describes.
A `home()` / `screen()` helper spreading default props is worth writing as soon as one
screen has three states: a frame then declares only what it changes, which is the only way
a board of thirty frames stays readable.

Do not invent states on the board. If a state is worth a frame it is worth a row in
`docs/ux.md`, and it goes there first.

## Then check the two documents against each other

This is the stage's real output, and it is a comparison rather than a build:

- every state named in `docs/ux.md` has a frame;
- every frame has a name in `docs/ux.md`;
- every connector is a journey in `docs/userflow.md`, and every journey is drawn.

A mismatch means one of the two is wrong. Say which you think it is and why; do not
silently make the board match the document or the document match the board.

## Then stop

```
bun run typecheck
bun run check
bun run dev
```

Say plainly:

> Open `/prototype`. Press `0` to fit the whole board, and switch the viewport in Settings
> — the 375 and 1440 frames render side by side because `Shell` uses a container query, so
> what you see is the real narrow layout and the real wide one at the same time.
>
> This is the last stage. What comes after is ordinary work, and the recipes for adding a
> component, a screen, a version or a token are at the end of `docs/design-tooling.md`.

If the app has never run against a real backend, say so: `bunx convex dev` has to have
created a deployment, and `/prototype` renders frozen data so it will look fine either way.
