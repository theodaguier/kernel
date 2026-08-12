# Layout

This document owns the column, the gutters, the density and the behaviour across widths. It is the
counterpart of `ux.md`, which owns the screens and their states and which explicitly excludes any
question of density.

What is written here is looked at rather than read: the `/design` page, entry "Layout", shows the
column at 375 px and beyond 448, with the real measurements. The text gives the reasons, the page
gives the numbers.

The diagrams on that page use a colour key, the same one from diagram to diagram:

| | |
|---|---|
| **blue** | the content, the width actually usable |
| **green** | the gutter, a container's inner space |
| **amber** | the gap between two sibling blocks, set by `gap` |
| **red** | what this document forbids |

There is no tint for the margin, whereas the box model has one everywhere else. That is the `gap`
rule made visible by an absence, and it is deliberate.

---

## The column

The product is a single centred column, and nothing else. No screen has a sidebar, a fixed header
or a second column, and none will without this document changing first.

That is the kernel's starting layout and it is a real decision, not a placeholder: a single column
is the arrangement that needs no breakpoint, and the first breakpoint calls for a second. Change it
if this product needs something else — but change it here, before the first screen, rather than one
`md:` at a time.

| | value | token |
|---|---|---|
| Column | 448 px | `--container-column`, utility `max-w-column` |
| Gutter | 24 px, all four edges | `--spacing-gutter`, utility `p-gutter` |
| **Content** | **400 px at most** | derived |

The 400 px is the number that counts, and it is the one that gets forgotten. Tailwind's preflight
sets `box-sizing: border-box`: the column's 448 px **include** both gutters. When sizing an album
cover or a line of text, the available width is 400, never 448.

The envelope is written once, in `src/components/shell.tsx`, as **three nested elements with one job
each**:

| | Job |
|---|---|
| the plane | viewport height, and the `@container` the width is read from |
| the column | `max-w-column`, the gutter, and the vertical centring |
| the card | the gap between blocks, and the surface past the breakpoint |

It used to be one element doing all three, which is why it could not take a background: a background
on the centring element fills the viewport, not the content.

`justify-center` stays on the **column**, never on the card. That is what keeps the promise below —
content taller than the screen starts from the top and scrolls, instead of overflowing in both
directions with its head out of reach.

`min-h-svh` and not `min-h-screen`. The `vh` unit is measured with the address bar retracted: the
column would overflow by a hundred-odd pixels for as long as the bar is deployed, that is on arrival
at the page, exactly when the screen's one action has to be visible without scrolling.

`justify-center` only centres if room is left. As soon as the content exceeds the available height,
the column starts from the top and scrolls normally. Nothing is ever cut off out of reach.

The root gap is the only thing that varies from screen to screen, through `className`:

| Screen | Gap |
|---|---|
| Home | 32 |
| Game, sign-in | 24 |
| Not found | 16 |

---

## The screen kinds, and what each one is made of

**Fill this in before the second screen, not after the tenth.** A product has two or three kinds of
screen, each with its own chrome, and the cost of leaving it unwritten is not that a screen looks
wrong — it is that every screen decides for itself and no two agree. That divergence is invisible
one screen at a time and obvious on the flow board, by which point it is thirty files.

Most products land on some version of this:

| | section screen | pushed screen | bare screen |
|---|---|---|---|
| **what it is** | the root of a top-level section | anything reached from another screen | onboarding, sign-in, failure |
| **screens** | | | |
| **top bar, wide** | | | |
| **top bar, narrow** | | | |
| **navigation, narrow** | | | |
| **way back** | none — it is a root | always | none |
| **column** | | | |

Two rules that hold whatever the answers are:

**Derive the kind, do not configure it.** A shell that takes `showBackButton` and `titleStyle` as
separate props permits a screen with a back control and a root screen's title, which no platform has
an example of. Deriving the register from the presence of a way back makes the impossible
arrangement unspellable.

**A pushed screen keeps the section navigation.** It is still inside the section it was reached
from, and removing the tabs makes going back the only way out of somewhere the reader did not travel
far to get to.

### The numbers, measured rather than intended

Write them down, and **read them off the rendered product rather than off the classes meant to
produce them.** The two disagree more often than anyone expects: a scroll container's padding
cancelled by a snap alignment, a bar padded to one value while the content below it uses another, an
inset read from `env()` where the frame supplies a variable. Every one of those looks deliberate in
the code and wrong on the screen.

| | narrow | wide |
|---|---|---|
| **top bar height** | | |
| top bar inset above | `--safe-top`, falling back to `env(safe-area-inset-top)` | |
| top bar horizontal padding | | |
| title size and weight | | |
| hairline under the bar | | |
| **content horizontal padding** | the gutter | the gutter |
| **content vertical padding** | | |
| **gap between blocks** | | |
| **foot navigation** | | |
| space reserved for it | | |
| **overlay** | | |

**The bar and the content share the gutter**, and it is the one alignment worth re-checking after
any change to either. A bar padded to 8 while the content sits at 24 puts every control on a line
nothing else in the product uses, and nobody can name what is wrong with it.

The exception is a control with padding of its own: aligning its **box** with the gutter pushes its
glyph inside the text below. Pull it out by its own padding instead, so the glyph lands on the gutter
and the hit area extends over the edge — which is where a thumb reaching for it goes anyway.

---

## The 4 px grid

Six steps, and nothing between them.

| | Use |
|---|---|
| **4** | What belongs to the same object: a label and its field, an icon and its wording. |
| **8** | Two lines of one block. |
| **12** | Two neighbouring controls, the rows of a list. |
| **16** | Two blocks of one section. |
| **24** | The gutter, and two sections of one screen. |
| **32** | Two regions nothing connects. |

Tailwind's half-steps — `gap-2.5`, `pt-3.5` — are forbidden. They are convenient at the moment they
are written and invisible afterwards: nobody tells 10 px from 12 px on a screen, but everybody sees
that three blocks meant to be identical are not. A gap that no step justifies rarely justifies itself
at all.

Gaps are set with `gap` on a flex container, never with `space-y-*` nor with a margin on the child.
`gap` belongs to the parent, the only one that knows what it is assembling; a margin carried by the
child follows it everywhere else, where it is wrong.

---

## What escapes the grid

Three families, and they are limited to these.

**The graduations.** The 2 px between `TierBar`'s segments and the 3 px `--radius-tick` are not
layout gaps, they are strokes. Below those values, the bar's first tier reads as a dot and not as a
segment — precisely at the attempt where the bar most needs to read as a scale. The reason is written
above the code.

**Control heights.** It is the height that sits on the grid, not the vertical padding that would
produce it. `--spacing-control` is 48 px and governs the button as well as the field, which is the
only way to get them to the same height when they touch. Vertical padding got there by accident as
long as the text size did not move, and stopped getting there at the first typographic adjustment.

The corollary: `h-control px-5` and not `px-5 py-3.5`. The horizontal padding stays free, it carries
no promise of alignment.

**The scaffolding.** The grid governs the product. `/design`, `/prototype` and `/schema` are
instruments that do not ship, and their own chrome — the sidebar, the boards' floating controls, the
cards on the data model — sits in a denser register of its own: 10 px monospace, 32 px rows, and the half-steps that go with them. That
register is what tells scaffolding from product on a page whose whole purpose is to judge the
product, so it is deliberate rather than tolerated. It stops at the chrome: everything inside a
preview or a frame is the product, and the grid applies to it in full.

---

## Mobile and desktop

**There is one breakpoint, at 896 px, and a screen crosses it only by earning it.**

The argument against widening holds for most of any product: a 900 px wide input is harder to aim at
than a 400 px one, and a six-row list at desktop width becomes a line of text lost in the middle of
nothing. That argument was never about width. It is about whether the screen has **a second thing to
show.**

| | value | token |
|---|---|---|
| Column | 448 px | `--container-column`, utility `max-w-column` |
| **Two columns** | **896 px** | `--container-wide`, utility `max-w-wide` |

896 is 448 × 2, and that is the whole design. **The column is never widened; a second one is set
beside it.** Every measurement of the first survives — 400 px of content, a 24 px gutter, the same
4 px grid, the same controls at the same size. That is what lets one set of components serve both
layouts with no variant.

### Which screens take it, and the test they have to pass

| Screen | Two columns | Why |
|---|---|---|
| | | |

**Two columns need two blocks of comparable weight, and width is not one of them.** That sentence
is the whole test, and it was written down in the product this kernel came from only after three
layouts had been built and taken back out. Each failed the same way, and the shapes recur:

- A screen split into an 896 px card whose entire right half was empty below its one button.
- Two alternatives put side by side on the argument that they are alternatives rather than a
  sequence. True of the meaning, false of the shapes: one carried three lines and a countdown, the
  other carried a button. The pair read as one full column and one empty, with the two primary
  actions landing at different heights.
- A reveal paired against a summary, which put a 128 px image in a 330 px well with the rest of the
  card empty beside it.

A fourth was built later with the two halves given genuinely different subjects. It held, and it was
still not chosen: the screen it competed against solved the same emptiness without widening
anything, by dropping the wrapping card. **Emptiness is not always an argument for a second column.
Often it is an argument against a surface.**

Keep this table and the `wide` prop on `Shell` in step. A comment in the code claiming a screen takes
the second column, where this table says otherwise, gets read as permission — that happened, and a
stale comment is worse than a missing one.

### `bare`, for a screen that draws its own surfaces

The card is the shell's third level, and some screens refuse it. A home screen whose heading sits
directly on the plane and whose sections are each a surface of their own is the usual case; wrapped
in the shell's card as well, they read as boxes inside a box, a gutter apart and saying the same
thing.

`bare` removes that card and nothing else. The plane, the column, the 448 px cap and the vertical
centring stay the shell's business on every screen — only the surface is in dispute. A bare screen
also keeps its gutter past the breakpoint, since there is no card left to move the padding onto.

What works is the pairing the content actually offers rather than the one the width invites: a
block that spans, the pair sitting under it, and a closing band that spans again. Three bands, one
of which happens to be split.

A screen declares it with `wide` on `Shell`, not with a class:

```tsx
<Shell wide className="gap-6">
```

A prop because it is a product decision about the screen, and this table is where it is recorded. A
`md:max-w-…` slipped in at a call site would answer the same question in a place this document
cannot see.

**`wide` sizes the column; it does not gate the grid.** The `@container` sits on the plane, so
`@wide:` asks how wide the *window* is, not how wide this column ended up — a screen capped at 448
still matches `@wide:grid` and splits its 400 px in two. The grid classes are therefore
written only onto the screen that has the pair, and `@wide:` decides only whether there is room for
it.

### The card

Past the breakpoint the column also gains a **surface**: `--surface`, radius `lg`, and the gutter
moved inside as its padding.

On a phone the screen **is** the card. It runs edge to edge, and drawing a second edge 24 px inside
the first says nothing. At 1440 px the same column has no edge at all — that was the actual
complaint about the desktop rendering: text adrift in the middle of a plane, a quarter of the width
empty on either side, and nothing saying the emptiness was meant. A surface makes the surrounding
space deliberate instead of left over.

It is a step of **lightness**, which is how this system separates everything. No line, and not the
one shadow either — `--overlay-shadow` belongs to layers that float above content, not to content
sitting in the page. In light theme the step goes the other way, white card on a grey canvas, exactly
as the palette does everywhere else.

The gutter moves rather than doubles: `p-gutter` comes off the column and goes onto the card, so the
content keeps 400 px in one column and two of 408 in the wide layout. **The 448 × 2 arithmetic only
works if the padding is counted once.**

`--surface` was declared in `styles.css` as "the card" from the first commit and had no consumer in
the product until this. A token nobody applies is a decision nobody made.

### It is a container query, not a media query

The rule about `sm:` and `md:` stands, unchanged: **an `sm:` or an `md:` in product code is a
signal, not a detail.** Nothing here uses one. The second layout is reached through `@container` and
`@wide:`, and the distinction is not academic.

A media query asks how wide the **device** is. A container query asks how much room **this column**
actually has. The second is the right question, and the first gives a wrong answer in a place that
matters: on the flow board, every frame is a fixed-width div inside one browser window. Under a
media query a 375 px frame sitting in a 1440 px window would render the desktop layout, and the
board — the one instrument for judging this decision — would show a product that does not exist.

`Shell` carries the `@container`; `--container-wide` feeds **both** the `@wide` breakpoint and the
`max-w-wide` utility, so the layout cannot switch at a width it does not then take.

The gutter still does not vary. A gutter shrinking below 360 px calls for a breakpoint, and the first
one calls a second one six months later.

---

## Safe areas

Not handled, and that is a choice rather than an oversight. The application runs inside the browser
chrome: the address bar and the home bar already occupy the zones `env(safe-area-inset-*)` protects,
and `min-h-svh` is enough to stay clear of them.

The rule for the day it becomes installable: the bottom gutter becomes
`max(var(--spacing-gutter), env(safe-area-inset-bottom))`, and that one only. The sides only need it
in landscape, an orientation in which a 448 px column never meets a notch.

---

## The tokens

Declared in the `@theme inline` block of `src/styles.css`, with their reason written beside them.

| Token | Value | Utilities |
|---|---|---|
| `--container-column` | `28rem` | `max-w-column` |
| `--container-wide` | `56rem` | `max-w-wide`, and the `@wide` container breakpoint |
| `--spacing-gutter` | `1.5rem` | `p-gutter`, `gap-gutter`, `px-gutter` and so on |
| `--spacing-control` | `3rem` | `h-control` |

There is **no** token per spacing step. `gap-3` already reads; a `gap-spacing-medium` would be an
indirection with no gain, and the grid holds together through the list above, not through a name.
Only values carrying a product decision get promoted to tokens: the column's width, the gutter, a
control's height.
