# Design tooling

Four pages exist to be looked at rather than shipped: `/manifest`, the front door, `/design`,
the documentation, `/prototype`, the flow board, and `/schema`, the data model. They answer
different questions and none answers another's.

| | question it settles |
|---|---|
| `/manifest` | what is this, what is it made of, and where do I look |
| `/design` | does a component hold the visual direction, in both themes — and, under Technical, what the product is made of |
| `/prototype` | do the screens hold together, and is the path between them the one `docs/userflow.md` describes |
| `/schema` | what is stored, what points at what, and which of those links the database enforces |

This document owns their configuration: what to edit to add an entry, a screen, a version or a token,
and which decisions are already settled. What the interface itself must say is in `docs/ux.md`, the
column and its density in `docs/layout.md`, the journeys in `docs/userflow.md`, the pipeline in
`docs/deploying.md`.

`/design` is still called `/design` although its sidebar now says Documentation. The route is the
machine's name — links point at it — and the descriptor is the reader's.

---

## The front door: `/manifest`

`src/routes/manifest.tsx`. It exists because a fresh clone's home screen said "nothing has
been built yet" and listed three routes, which is a placeholder pretending to be a page.

**Everything on it is derived**, which is what makes it worth keeping once the product
exists: the layers from `src/config/stack.ts`, the dependency count from `package.json`, the
tables from `convex/schema.ts` read as an object, the build from the literals Vite bakes in,
whether analytics is on from whether a key was configured. Nothing on it is a second copy,
so nothing on it can go stale — the rule `/schema` and the Libraries page follow, applied to
the front door.

Two lists are written by hand, because neither is derivable: the three instruments with the
question each settles, and the documents with what each owns. Both are the kernel's and both
change about once a year.

It keeps a local `Path` component for anything a reader might copy: `CONTEXT.MD` uppercased opens
no file and `/DESIGN` is not an address. The technical pages keep an `Ident` for the same reason,
and both are the only places monospace survives — a reader copies these back verbatim.

The seeded home screen links to it and says so. When `/kernel-screens` replaces that home
with the product, this page stays.

---

## None of them ships

All four routes carry the same guard:

```ts
beforeLoad: () => {
	if (import.meta.env.PROD) throw notFound();
},
```

A demo page reachable from the web always ends up indexed, and a reader has no business on any of
them — `/schema` in particular prints the shape of the database. The guard is on the route rather
than in a build flag so the pages stay one `bun dev` away and never need a special command to reach.

The flow board is client-only on top of that. It mounts before it renders anything, because it frames
itself by measuring the viewport and because the screens carry a live `Countdown` that would render a
second apart on two machines, which React reads as a hydration failure and throws the whole tree away
over. The data model board has neither problem and renders on the server like any other page.

## None of them needs a backend either

They read frozen data by construction, so they are the surfaces to work on before a Convex deployment
exists:

```
bun run dev:design
```

`bun run dev` refuses to start without a backend, and that refusal used to cover these three as well —
not by decision but by import graph. `src/lib/auth-server.ts` threw at module scope, which runs when
the server entry loads rather than when authentication is used, so one missing environment variable
took down every route before routing began. `src/lib/backend.ts` is what undid that: the absence of a
backend is now a value, the Convex provider is skipped rather than constructed, and the failure lands
on the routes that actually read the database.

---

## The token layer

Both pages read the same tokens as the product, and that is the point. A catalog with its own
palette proves nothing about the palette that ships.

### Where a token lives

`src/styles.css`, in four blocks and in this order:

| block | what it holds |
|---|---|
| `@custom-variant dark` / `light` | the two variants, keyed on the `data-theme` attribute |
| `:root` | the dark values, which are the defaults |
| `:root[data-theme='light']` | the light values, mirroring the block above key for key |
| `@theme inline` | the Tailwind utilities, plus the aliases shadcn components expect |

Dark lives on `:root` and light on an attribute because the product is dark first: that order avoids
a white flash before hydration for the largest number of readers.

The vocabulary is the direction's own and is finer than shadcn's. `surface`, `control`, `track`,
`disabled` and `playhead` have no upstream equivalent; they are the source of truth, and the names
shadcn expects are declared afterwards as aliases. Adding a token means touching three blocks: the
value in `:root`, its counterpart in the light block, and the alias in `@theme inline`. A token
declared in one theme and forgotten in the other does not fail loudly, it just stops changing.

### How the theme is set

`src/lib/use-theme.ts`. Three settings, two renderings: `system` is not a third theme, it is the
absence of a choice, delegating to `prefers-color-scheme`.

- The setting is stored under `<slug>:theme` — `APP.storageKey('theme')`, so it is namespaced by
  the app and two apps on one origin cannot collide — and written to `document.documentElement`, not to React
  state. The theme is a property of the document, not of a subtree.
- `THEME_BOOTSTRAP` is inlined in `<head>` and runs before paint, which is what keeps a reader who
  chose light from seeing a dark frame while React hydrates.
- Dark carries no attribute, so the default arrives with the first byte of HTML.

Both controls write to that same key, through the same hook: the catalog's segmented group in the sidebar
footer, and the flow board's radio group in its settings menu. They can never disagree about the
theme, because there is only one place the theme is kept. The data model board carries no control of
its own and reads whatever the other two left.

Both carry three states in one control — light, dark, system — because `system` is a peer of the
other two and not a modifier bolted on beside them. A switch that disables another was legible in a
footer you are looking at; in a dropdown that closes when you pick, a radio group says the same thing
in one control, and the footer now matches it.

---

## The documentation: `/design`

### The registry

Four arrays of `Entry = { id, name, render }` are gathered into `GROUPS`. Three live in
`src/routes/design.tsx` and the fourth does not:

| array | where | order | contents |
|---|---|---|---|
| `TECHNICAL` | the route | reading order | stack, repository, backend, delivery, libraries |
| `FOUNDATIONS` | the route | curated | colors, typography, specimen, radii, glass, layout, focus and motion |
| `COMPONENTS` | the route | alphabetical | the shadcn kit, one entry per component |
| `PRODUCT` | `src/config/design-catalog.tsx` | curated | the product's own components |

The first three are the same in every app built on this kernel, which is why they sit in a
file the kernel owns. `PRODUCT` is the only one that is this product's, and it is the only
one allowed to be empty — an app that has not written a component of its own yet drops the
group rather than printing a zero beside it. Its label is `APP.name`, so the group is
called whatever the app is called.

The `Entry` type is in `src/components/design/entry.ts` rather than in the route, and for a
mechanical reason: the route imports the config, so declaring the type in the route would
make the two files import each other.

`COMPONENTS` is alphabetical like the shadcn docs, because a component is looked up by its name and
never by the family someone filed it under. `TECHNICAL` is not: it is a route through the system, the
stack before the repository it is arranged in, the repository before the backend inside it, and the
dependency list last because it is the only one of the five you arrive at knowing what you want.

It comes last in `GROUPS` for the same reason. Foundations comes first, because it is the reference
every other group is judged against; Components follows, then Technical — a route through the system
read once and rarely returned to — and the product's own last. Someone opening the page to judge a
button finds it under the tokens that decide it; someone opening it to find out what the thing is
made of reaches the system maps below the sixty entries rather than above them.

The sidebar separates two planes. `All` and the four groups sit in the content, because every one of
them sets `?c=` and stays on this page; the two boards leave it, so they sit in the footer with the
theme, and nothing below the catalog is a filter on it.

`GROUPS` is flattened once into `ALL` and `IDS`. The sidebar, the search dialog and `validateSearch`
all read that same list, so an entry cannot exist in one and be missing from another.

### Adding an entry

1. Write the block in the matching file under `src/components/design/sections/`, exporting a
   `<Name>Doc` component. The product's own go in `sections/product.tsx`.
2. Register it in the right array. Alphabetically if it goes in `COMPONENTS`, in
   `src/config/design-catalog.tsx` if it is the product's.

Nothing else. The sidebar row, the count next to the group label, the command dialog and the `?c=`
value follow from the registry.

### The page's own primitives

`src/components/design/demo.tsx`, and they obey the product's rules rather than inventing a
documentation style:

| primitive | use |
|---|---|
| `Doc` | a component's header. `usage` states what it is for in THIS product, or says plainly that nothing calls it yet |
| `Demo` | one preview block. Card area by default, `plain` when the component IS a surface, no children when the block documents a decision rather than a rendering |
| `Narrow` | the product's real width, 448 px. A component judged across 900 px is judged under conditions it will never meet |
| `SpecTable` / `SpecRow` | a table of values on one grid template, headers in `Caption`. Values read down a column, so they compare |
| `Caption` | the annotation label: token names, column headings, specimen captions — the kit's own `text-xs font-medium` register |
| `Note` | prose, capped at 64 characters per line |

`Caption` annotates with the sans. Monospace survives only for what a reader copies back verbatim:
the technical pages keep a local `Ident` for package names, paths and commands, and the manifest a
`Path` for the same reason. `@TANSTACK/REACT-ROUTER` uppercased installs nothing.

Two rules hold this page together. **No lines**: what separates scaffolding from product is a label
register, and never a frame. An outline around a preview contradicts the direction at the exact spot
where it is meant to be read. **No code blocks under previews**: a source listing next to a live
component is a second copy to maintain, and a lie at the first divergence.

`Narrow` has one trap, and it has already bitten: passing another width through `className` does not
work, because `tailwind-merge` does not recognise `column` on its `max-w` scale and leaves both
classes in place. For another width, do not use the component.

### URL and shortcuts

| | |
|---|---|
| `?c=<id>` | the single entry shown. Defaults to `button`; an unknown id falls back to it |
| `?c=all` | every entry, top to bottom, for the pass where you hunt for an inconsistency |
| `⌘K` / `Ctrl K` | the command dialog. It toggles rather than opens, and ids are keywords so `alert-dialog` finds AlertDialog |

---

## The technical pages

`src/components/design/sections/technical.tsx`. Five entries answering what the rest of the catalog
cannot: what the product is made of, where each piece runs, and what may call what.

They are **maps and not documents**. Every argument they touch is already written down and argued at
length in `docs/` or beside the code it concerns, so a page here names the decision and says where it
lives. A second copy of `docs/deploying.md` rendered in a browser would be wrong within the week, and
nobody would know which of the two was.

| entry | what it settles | where the argument lives |
|---|---|---|
| Stack | the five layers and where each runs | `CONTEXT.md`, `docs/deploying.md` |
| Repository | what each directory holds | the directories |
| Backend | public against internal, and the two HTTP endpoints | `convex/http.ts`, `docs/stack.md` |
| Delivery | the four steps of a push, and where the environment lives | `docs/deploying.md` |
| Libraries | every dependency, and what it is for | `src/config/stack.ts` |

The five tables these pages render — `LAYERS`, `TREE`, `MODULES`, `DELIVERY` and `ROLES` —
are declared in `src/config/stack.ts`, not in the section file. The rendering, the three
grid templates and the reconciliation below are the same in every app; what the layers are
and what each dependency is for is not.

### The one page that is not written down

Libraries reads `package.json` rather than restating it. The names and the count come from the
manifest; `ROLES` holds the only thing a manifest cannot, which is the reason. The reconciliation runs
both ways and renders nothing when there is nothing to say:

- a package installed without a line appears under **Not documented yet**;
- a line left behind after a package is dropped appears under **Gone from the manifest**.

That import is why `resolveJsonModule` is on in `tsconfig.json`. Versions are deliberately not
printed: they live in the manifest and the lockfile, which already agree, and a third copy would date
at the first upgrade.

Three dependencies are currently in the manifest and in no import — `zod`, `@hookform/resolvers` and
`date-fns`, which came in with the shadcn form and calendar recipes. Their rows say so. Removing them
is a change to the manifest and gets made there.

---

## The data model board: `/schema`

### Nothing on it is written by hand

`convex/schema.ts` is a runtime object: every table carries its validator and every validator names
its own kind. `src/components/schema/model.ts` reads it and produces the cards — rename a field and
the node renames itself, add a table and it appears. A diagram maintained beside a schema is a second
copy, and a second copy is a lie at the first divergence.

Indexes come from `definition[" indexes"]()`. The accessor's name is a space followed by `indexes`,
which is deliberate on Convex's side: it marks an API you are not meant to reach for, and it is
documented as experimental. A board is the one caller with a claim on it, the alternative being to
retype the index list next to the file that defines it.

Four things cannot be derived, and all four are declared in `src/config/schema-board.ts`
rather than in `model.ts` — they are the product's, and `model.ts` is the kernel's:

| | |
|---|---|
| `PURPOSE` | one sentence per table. Two lines when rendered, which the card's fixed head depends on |
| `EXTERNALS` | Better Auth, which owns its tables inside the component and is absent from this schema by construction |
| `DECLARED_EDGES` | the two links that are not a `v.id()`: `games.userId` to the component's subject, and `games.date` to `dailyPuzzles.date` |
| `COLUMNS` | the order left to right, which is what points at what — see Placement below |

**Solid means the database checks the link, dashed means nothing does.** That distinction is the one
thing an ERD of this schema has to carry: `trackId` is a reference Convex refuses to break, `userId`
is a string from a component, and `date` is a day written twice and checked nowhere — which is what
makes "one daily per reader per day" a rule in code rather than a constraint in the database.

There is no legend saying so on the board, and there was one. Every link is already labelled
`reference`, `subject` or `same day`: the dash reinforces the word beside it rather than encoding
something only a key could decode, and a key for it is a manual printed on the product. The board
carries no title either — it is reached by clicking Data model.

### Placement

`src/components/schema/board.tsx`, computed once at module load like the flow board's, and for the
same reason: the canvas reframes whenever its bounds change identity.

| constant | value | what it is |
|---|---|---|
| `NODE_WIDTH` | 560 | the width of the longest row, `games.status`, printed rather than summarised |
| `HEAD_HEIGHT` | 112 | name plus two lines of purpose. Fixed and clipped, because every row's y is arithmetic from it |
| `ROW_HEIGHT` | 34 | one field |
| `COLUMN_GAP` | 260 | wide enough for a link and its label |

`COLUMNS` is the order left to right, and it is what points at what: identity and the cache own
nothing, `games` and `dailyPuzzles` point outward, `tracks` is pointed at by both. So every reference
runs right and the two unenforced links are the only ones that run back. A table absent from that list
is appended to a column of its own rather than dropped, so adding one to the schema puts it on the
board before anybody remembers the file exists.

A link leaves the **field row** that declares it and lands on the head of the table it names. That is
the whole difference between a diagram and a picture of one.

### What it does not have

No viewport switch, no version selector, no settings menu. There is one data model, it has no
mobile rendering, and the theme is set on the other two pages. It keeps the export, whole and as SVG,
through the same `export-svg.ts` the flow board uses.

---

## The flow board: `/prototype`

### Versions

`src/components/prototype/frames.tsx` holds a registry:

```ts
export const VERSIONS: BoardVersion[] = [
	{ id: "v1", label: "Direction actuelle", columns: V1_COLUMNS, flows: V1_FLOWS },
];
```

A version is a whole board, its columns and its connectors, not a variant of one screen. That is the
unit a direction is judged in: a second take on the home screen changes what the game screen has to
look like, and comparing them one frame at a time hides exactly that.

`id` and `label` answer to different people:

- **`id`** is the machine's. It appears in `?m=`, a link sent last week still points at it, and
  renaming it breaks that link silently. The columns and flows constants are named after it,
  `V1_COLUMNS` and `V1_FLOWS`, so two of them coexist legibly in one file.
- **`label`** is the name printed by the selector next to the back button. It is read nowhere else
  and exists to be rewritten once you know what the version turned out to be about.

The first entry is the default, the board `?m=` is absent for. Reordering the array changes which
board a bare `/prototype` link opens.

Adding a version is adding an entry: a fresh id, a name, its own `V<n>_COLUMNS` rendering whatever
components that take needs, and its own flows. Nothing downstream of the registry knows how many
there are. Frame ids are validated against the union of all versions, so `?f=` survives a version
switch and comparing one screen across versions reduces to the switch itself. A version that lacks
the framed screen simply opens on the whole board.

### Screens

A column is `{ group, screens }`, a screen is `{ id, title, render }`. The renderers are the
product's own views fed frozen data, never a parallel set of mockups: three helpers, `home()`,
`game()` and `signIn()`, spread a complete set of default props so a frame declares only what it
changes.

```ts
{
	id: "home-daily-resume",
	title: "Accueil, daily en cours",
	render: () => home({ daily: { status: "playing", attempt: 3 }, streak: 4 }),
}
```

The states are not invented on the board. They are the ones `docs/ux.md` already names, so the
document and the board read each other.

`Screen` wraps every frame in `<Shell fill>`. `fill` is the one thing the board asks of the product:
`min-h-svh` measures the browser viewport, which inside an 812 px frame means whatever the window
happens to be. Everything else is the screen's own, including the second column past the breakpoint,
and that works only because `Shell` uses a **container query**. It measures the frame it sits in, so
the 375 px frame shows the narrow layout and the 1440 px frame the wide one side by side in the same
browser. A media query would give both frames the layout of whatever screen the board happened to be
open on, and the board would show a product that does not exist.

### Fixtures

`src/components/prototype/fixtures.ts`, typed with `convex/rules/`. That is the point of the file
rather than a detail of it: the day a field is added to `PublicGame` or a status is renamed, the
board stops compiling instead of quietly showing yesterday's product.

Two consequences worth keeping:

- The values are dull on purpose. A fixture that looks designed ends up read as a design decision.
- The day number and the rollover instant are derived from the clock, not written down. A hard-coded
  rollover reads as a countdown of several thousand hours a few months on, which nobody can judge the
  design of. The cover is an inlined data URI so the board renders identically offline.

### Placement

Positions are derived, never written by hand: a coordinate written down is a coordinate nobody dares
change, and the point of the page is to keep adding states.

| constant | value | what it is |
|---|---|---|
| `VIEWPORTS.mobile` | 375 × 812 | below the 448 px cap, where the column is full width |
| `VIEWPORTS.desktop` | 1440 × 900 | above it, where the column centres and the rest stays empty |
| `VIEWPORTS.app` | 393 × 852 | the native surface, with iOS chrome. See below |
| `LABEL_HEIGHT` | 30 | the title above a frame. The frame box starts that much lower |
| `COLUMN_GAP` | 200 | wide enough to hold a connector and its label |
| `ROW_GAP` | 72 | between two frames in a column |
| `HEADER_ROOM` | 104 | above the first row, for the group heading |
| `ROWS_PER_COLUMN` | 4 | past this, a group wraps into a second sub-column of its own |

There is one viewport per case the layout has, and not one per device somebody owns.
`docs/layout.md` makes the web side a decision: no breakpoint, one column, capped at 448 px. Every
other width renders as one of those two, so a third web frame would document nothing.

The list is read rather than counted. `ViewportName`, the layouts, the settings menu and the `?v=`
validator all derive from the keys of `VIEWPORTS`, and the first key is the default — which is the
one `?v=` is absent for. Both of those were literals until a third case existed, and the symptom was
precise: the new viewport appeared in the menu, had no layout built for it, and had its name stripped
off the URL on the way in.

### The native frame

`app` is the one viewport that declares a `chrome`, and `src/components/prototype/device.tsx` owns
what that means. It exists for a single number: **an iPhone keeps 93 px for itself**, 59 at the top
for the status bar and the Dynamic Island, 34 at the foot for the home indicator. A native screen
framed as a bare rectangle has room it will never have, and it is reliably the heading and the
primary action that end up in the space it borrowed.

The insets reach the screen as `--safe-top` and `--safe-bottom` rather than as padding applied from
outside, because padding would push down the things meant to run *under* the bar as well — a cover, a
map, a gradient. `Shell` reads the two variables and falls back to `env(safe-area-inset-*)`, so the
same screen is laid out by the same rule on the board, in a standalone PWA and in a browser, and only
the source of the numbers differs.

The chrome contains the time and the Dynamic Island and nothing else. No battery, no signal, no
carrier: none of them changes a layout decision, and each is a pixel somebody would maintain. The
island is drawn black in both themes because it is not a surface in the direction's scale — it is the
part of the panel that does not emit light.

**What this frame is honest about is the space, and not the platform.** What renders inside it is
still the web component, so the type scale, the control heights and every transition are the
browser's. It is the one frame on this board that shows a proposal rather than a derivation, and
`docs/mobile.md` owns both that admission and the point at which it stops being true.

The frame sizes are the app's, in `src/config/flow-board.tsx`, and the platform insets are the
kernel's. An app that declared its own numbers would be free to grant itself the 40 px the frame
exists to take away.

`ROWS_PER_COLUMN` is not cosmetic. Without the wrap, one group of seven set the height of the whole
board and "fit to screen" opened at 13 percent, which is a shape you cannot read anything from.

Both layouts are built at module load, one per version and viewport. Switching hands back the same
object every time, and that matters: the canvas reframes whenever its bounds change identity, so a
layout rebuilt on each render would fight every pan the moment it landed.

### Transitions

`{ from, to, label }`, and only the ones `docs/userflow.md` describes. They are the only strokes on
the page, which is deliberate rather than an oversight of the no-line rule: here the line is the
information, and nothing else on the board simulates a separation.

The router has three cases and no more, in `connector()`: forward to a column on the right, straight
down inside a column, and the loop back up, which is the game's six-attempt cycle and therefore has
to be drawable rather than avoided. A sideways connector is labelled at a quarter of its length, in
the first gutter it crosses, both because that reads the way a board is read and because the middle
put two labels on top of each other.

### Labels, and the line that stops for them

`src/components/prototype/curve.ts`, shared with the data model board. A labelled connector is drawn
as **two curves with a gap between them**, cut by de Casteljau at the label's position, and the same
box is painted behind the word for whatever else crosses it. Monospace advances 0.6 em per character,
so the width is computed rather than measured.

What that replaced was a halo: the label given an 8 px stroke of the plane's colour to punch a hole
in what it crossed. A stroke around text follows the letters, with a join at every corner of every
glyph, and up close it is a lumpy blob around the word.

Two things about it are load-bearing and neither is obvious:

- **Every line is painted, then every label.** SVG has no z-index, so grouped per connector a label's
  box protected its word from the connectors declared above it and from nothing else — a transition
  went straight through "snippet loaded".
- **The label half carries no group opacity.** At 75 % the box is 75 % too, and a line under it came
  through at a quarter strength. The lines are faded, the labels are not, which is also the right way
  round: a label is read, a line is followed.

### URL state

Everything that answers "what am I looking at" is in the URL, and the default is always the absent
key so a bare `<Link to="/prototype">` stays legal.

| key | absent means | set by |
|---|---|---|
| `f` | the whole board is framed | clicking a frame's title |
| `v` | mobile | Settings, Viewport |
| `m` | the first registered version | the selector next to the back button |
| `flows` | connectors are drawn | Settings, Board |

### The canvas

One CSS transform and two listeners, no dependency: a canvas library brings a node model, a selection
model and an editing model for a board where nothing is editable.

| | |
|---|---|
| wheel | pans |
| `⌘` or `Ctrl` with wheel | zooms at the pointer. A trackpad pinch arrives as a wheel event with `ctrlKey`, which is why it is the same handler |
| drag | pans from anywhere. Nothing on the plane is clickable except the toolbar and the frame titles |
| `0` | fit the whole board |
| `1` | actual size, 100 percent |

Scale is clamped to 0.08 and 2, with 72 px of breathing room around framed content. The screens are
`inert` rather than `pointer-events-none`, which also takes them out of the tab order so twenty-odd
copies of the same link do not turn the board into a keyboard trap.

The work surface is `color-mix(in oklab, var(--background) 88%, black)`, mixed toward black in both
themes. The direction matters: mixed toward the foreground it landed between `background` and
`surface`, where no floating control could contrast with it in both themes at once. Downward, the
plane sits below every surface in the scale, so anything laid on it reads against it by the same rule
the direction uses everywhere else.

### Export

The board exports as SVG, either whole or one framed screen, from the menu in the top right. SVG
because it is the only format both generable and natively importable by Figma, and what comes out is
real `<text>`, so the copy stays editable on the other side instead of arriving as outlines. Three
things have to be undone before serialising, and `export-svg.ts` names all three where they happen.

---

## Recipes

**Add a component to the catalog.** Write `<Name>Doc` in the matching `sections/` file, register it
in `COMPONENTS` alphabetically.

**Add a technical page.** Write `<Name>Doc` in `sections/technical.tsx`, register it in `TECHNICAL`
where it belongs in the reading order. If the page states an argument rather than pointing at one,
the argument belongs in `docs/` and the page should link to it.

**Add a dependency.** Add its line to `ROLES` in the same file. Until you do, it is listed on the
page as undocumented.

**Add a table to the board.** Nothing to do: it is read from the schema and appears in a column of
its own. Give it a sentence in `PURPOSE`, two lines at most, and place it in `COLUMNS` if it belongs
next to something.

**Add a link the schema cannot express.** Add it to `DECLARED_EDGES` with `enforced: false`, which is
what draws it dashed. A `v.id()` needs no entry.

**Add a screen to the board.** Add a `{ id, title, render }` to the right column of `V1_COLUMNS`,
calling `home()`, `game()` or `signIn()` with only what changes. If the state is new to the product,
name it in `docs/ux.md` first.

**Add a transition.** Add `{ from, to, label }` to that version's flows, using existing frame ids. An
unknown id draws nothing rather than throwing.

**Add a version.** Add an entry to `VERSIONS` with a fresh id, a name, and its own columns and flows
constants. Keep frame ids identical to the version you want to compare against, so `?f=` carries
across the switch.

**Add a viewport.** Add an entry to `VIEWPORTS` in `src/config/flow-board.tsx`. Nothing downstream
counts them. Do it because the layout has a case that neither existing frame shows, and give it a
`chrome` only if that case is a native app.

**Add a token.** Declare it in `:root`, mirror it in the light block, alias it in `@theme inline`,
then look at it in `/design`, entry Colors, in both themes.
