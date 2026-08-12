# The native surface

Whether this product has an app, what it would be made of, and which half of the existing
codebase crosses over when it does. Not how to build a React Native app in general — that is
Expo's documentation, and repeating it here would date within a release.

The kernel ships **no Expo application**, and that is a decision rather than a gap. What it
ships is the instrument for judging whether the app is worth building, and the account of
the layout it needs the day it is.

---

## The decision comes first, and it is not a default

A native app is a second product with a second release cadence, a second store review and a
second set of crashes. The web half already runs on a phone. So the question is not "would
an app be nice" — it is which of these the product cannot do without.

| | |
|---|---|
| **Does it need something the browser will not give it?** | Push notifications on iOS outside a home-screen install, background audio, the camera at full frame rate, Bluetooth, health or location while the app is closed. One of these is a reason. "Feels more native" is not. |
| **Does the audience arrive with the app already open?** | An app is a thing people return to. A product reached from a link, a search or a share sheet is being asked to become a habit it has not earned yet. |
| **Does a home-screen install cover it?** | A PWA gets an icon, a splash screen, offline caching and standalone chrome. `Shell` already honours `env(safe-area-inset-*)`, so the layout is correct there today. Most of what people mean by "an app" is this. |

Write the answer down, here, with the date:

> **Decision.** Not settled.

Until it says otherwise, the sections below describe a product that does not exist, and the
`app` viewport on `/prototype` is a proposal rather than a derivation.

---

## What is prototyped before anything is installed

`/prototype` frames at one size per case the layout has, and `app` is the native case:
393 × 852 with iOS chrome. `src/components/prototype/device.tsx` owns the numbers, and the
only thing they are there for is the **93 px an iPhone keeps for itself** — 59 at the top
for the status bar and the Dynamic Island, 34 at the foot for the home indicator. A native
screen drawn as a bare rectangle has room it will never have, and it is always the heading
and always the primary action that end up in the space it borrowed.

The screen is handed those insets as `--safe-top` and `--safe-bottom` rather than being
padded from outside, because a frame that padded uniformly would push down the things meant
to run under the bar as well — a cover, a map, a gradient. `Shell` reads the two variables,
which is the same arrangement the real app has with `useSafeAreaInsets()`.

**Be exact about what this frame is honest about and what it is not.** It is honest about
the space, and that is most of what a layout decision turns on. It is not honest about the
platform: what renders inside it is the web component, not a React Native view, so the
type scale, the control heights, the scroll physics and every transition are the browser's.

### Put it last in `VIEWPORTS`, and the reason is not tidiness

The first entry of that object is the board's default — the one a bare `/prototype` link
opens — and **what a layout is judged as first is what it becomes.**

That is not a hypothesis. An app built on this kernel put `app` first, and within a day its
web layout had a title bar with a back chevron, four tabs pinned to the foot of the browser
window, and a 448 px column adrift in 1440 px of empty page. Every one of those decisions
was reasonable given the one before it, and the first one was opening the board on a
handset. Nobody decided to build a phone; the board proposed one and each screen agreed.

So `desktop` first for a product that ships in a browser, and this frame after it. The
inversion costs nothing and is invisible until it has already cost a week.

The same care applies to what the frame draws over the app. The status bar and the home
indicator are painted **above** whatever renders inside, because that is what the platform
does — an app whose own header sits under them on a device would be a bug, and a frame that
let it look fine would be hiding one.

The board's rule everywhere else is that a frame renders the product's real view fed frozen
data. This is the one frame that does not, and it stops being an exception the day
`apps/mobile` exists — at which point the frame renders the native screens through
`react-native-web`, or it is deleted and the app is judged on a simulator. Deciding which is
part of building the app, not part of prototyping it.

---

## What the app would be made of

| layer | | |
|---|---|---|
| runtime | Expo, with the development build rather than Expo Go | anything with a native module rules Expo Go out on the first day |
| navigation | Expo Router | file-based, the same shape `src/routes/` already has |
| interface | HeroUI Native, on Uniwind | Tailwind for React Native. `heroui-native`, and **not** `@heroui/react` — different package, different styling engine, different colour format |
| data | the Convex React client | the same subscriptions, the same generated api, the same functions |
| identity | Better Auth, through `@better-auth/expo` | tokens in `expo-secure-store` rather than in a cookie |

The two halves talk to **one backend**. That is the whole reason this is worth doing at all
rather than writing a second product: the schema, the functions, the rules and the identity
are already one thing, and the app is a second reader of them.

---

## What crosses the boundary, and what does not

| | |
|---|---|
| `convex/` | **shared, unchanged.** The schema, the functions, and `convex/rules/` — which calls nothing and is importable by anything, which is what that directory is for |
| `CONTEXT.md` | **shared.** One glossary. A term that means one thing on the web and another in the app is the failure that document exists to prevent |
| `docs/ux.md`, `docs/userflow.md` | **shared.** A screen's states and the journeys between them are the product's, not the surface's. A state that exists on only one of the two says so in the document |
| `docs/layout.md` | **not shared.** The column, the cap and the gutter are a web layout. The app has its own constants and its own document beside them |
| `src/components/ui/` | **not shared.** shadcn is Radix on the DOM. There is no port and there should be no attempt at one |
| the token values | **translated, once, in one direction.** See below |

Nothing is shared by copying. A value that exists on both sides and is written twice is a
value that will differ by Thursday, and neither copy will say which one is right.

---

## The direction, twice

`src/styles.css` declares the direction in **oklch**, in four blocks, dark on `:root` and
light behind an attribute. HeroUI Native reads **HSL** through Uniwind's own theme block. So
the palette exists twice and cannot be imported across.

The rule is the same one the kernel applies everywhere else: **one authority, and the second
copy is derived from it rather than maintained beside it.** `src/styles.css` is the
authority — it is what `/design` renders, and `/design` is where the direction is judged.
The app's `global.css` is generated from it, mechanically, and regenerated rather than
edited.

That generator is not written, because the palette it would translate does not exist yet:
`/kernel-direction` writes the token layer, and translating placeholders is work with no
subject. Write it the day the app is real, put it in `scripts/`, and make it fail loudly on
a token declared in one theme and not the other — that is the failure mode the web half
already has and the one nobody notices, since a missing token does not error, it just stops
changing.

---

## Auth is the one place the two halves cannot share a module

Better Auth's Expo and cross-domain client plugins are **mutually exclusive** — the two
cannot sit in one client instance — so `src/lib/auth-client.ts` cannot serve both surfaces.
The app gets its own, and the server-side configuration gains what the app needs:

- `expo()` beside `convex({ authConfig })` in `convex/auth.ts`, which is seeded and therefore
  yours to change;
- `trustedOrigins` gaining the app's URI scheme alongside `SITE_URL`;
- every social callback pointed at the Convex site URL, `https://<deployment>.convex.site/api/auth/callback/<provider>`, and not at the app.

`SITE_URL` stays what it is: the origin the web half is served from. It is read at module
load in `convex/auth.ts` and throws with the fix in the message when it is missing — see
`docs/stack.md`, which owns that trap and every other one in this integration.

---

## It needs the monorepo, and that is the moment to do it

An Expo app cannot live in `src/`. It needs its own `package.json`, its own TypeScript
project, its own bundler and a React version it pins itself. The day the decision above says
yes is the day this repository grows a second workspace:

```
bun run monorepo
```

It moves nothing — the web app stays where it is, and `apps/mobile` goes beside it.
`docs/monorepo.md` argues that shape, and covers what the app takes from this repository:
the backend at `../../convex/_generated/api`, which needs `watchFolders` in a Metro config,
and the glossary.

Do it in that order. Migrating "so it is ready" adds a build graph and a cache to a
repository with one application in it.

---

## See also

- `docs/monorepo.md` — the workspace the app lives in, and the one command that opens it
- `docs/design-tooling.md` — the board the `app` viewport is drawn on
- `docs/stack.md` — the Better Auth × Convex integration, and every trap in it
- `docs/layout.md` — the web layout, and why the app does not inherit it
- `CONTEXT.md` — the glossary both surfaces use
