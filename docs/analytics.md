# Analytics and error tracking

PostHog, for two jobs that do not have the same requirements.

**This document belongs to the kernel.** It is overwritten by `bun run kernel:sync` and must
not be edited here — the mechanism is the same in every app. What is this app's own is
`src/config/analytics.ts`, which names its events, and the consent decision recorded at the
bottom of this page's checklist.

---

## The two jobs, and why the distinction runs through everything

| | error tracking | product and marketing analytics |
|---|---|---|
| what it is | operational | commercial |
| when it must work | the first visit, before anybody is asked anything | after a decision |
| what it follows | a failure | a person, across sessions |

**Error tracking has to work before consent** or it misses exactly the failures that matter
most: the ones a reader hits before they ever become a user. A product that only records
errors from consenting visitors has a blind spot precisely where its funnel leaks.

**Analytics is what a consent decision is actually about.** Not the event, the *person* —
following somebody across sessions is the part that needs a cookie, and the cookie is the
part that needs an answer.

One client serves both. The difference is carried by **persistence**, not by two SDKs:

- **Before consent**, the client keeps its state in memory. No cookie, no `localStorage`
  entry, and each reload is a new anonymous visitor. Events are still captured — errors
  included — they simply cannot be joined into a history.
- **After consent**, `grantAnalyticsConsent()` switches persistence to
  `localStorage+cookie`. Nothing else changes.

`person_profiles: 'identified_only'` is the other half of it: a profile is created when the
app calls `identifyReader()` and never by accident.

### What this document does not decide

**Whether that default is right for this product, and what the banner says, is the app's
decision.** Which regimes apply, whether anonymous in-memory capture needs consent in your
reading, how long you keep what you collect — none of that is inherited from a boilerplate,
and a kernel claiming otherwise would be worse than one saying nothing.

What the kernel supplies is the mechanism and a conservative starting point. Record the
decision in `docs/guidelines.md`, under a heading somebody will find.

---

## Absent by default, and not even downloaded

No `VITE_POSTHOG_KEY`, no analytics: every function in `src/lib/analytics.ts` is a no-op and
the app runs unchanged. That is the same shape as the optional Google provider in
`convex/auth.ts`, and for the same reason — a third-party dependency that silently does
nothing is far better than one that throws on a page nobody was analysing.

**The SDK is not in the main bundle.** `posthog-js` weighs 235 kB and the import is dynamic,
gated on the key, so an app with no key never fetches it and an app with one fetches it as
its own chunk after the first paint. Measured: the main chunk went from 1,248 kB to 1,012 kB
when the import was made dynamic.

It is the same rule the direction applies to the 700 font weight. A thing nobody applies is
a download nobody needs.

## The key is baked, not read

`import.meta.env`, never `process.env`. Vite replaces both names with string literals at
build time, which is the only mechanism reaching the client bundle and the SSR bundle alike
— and a Cloudflare Worker has no ambient environment to read at runtime anyway.
`docs/stack.md` argues it at length for the Convex URLs; the reasoning is identical.

The consequence worth stating: **switching analytics on or off is a rebuild**, never a
runtime toggle. Set `VITE_POSTHOG_KEY` as a repository *variable* rather than a secret — it
is a public key, it ends up in a bundle anybody can read, and a variable is visible in the
Actions log where a secret is masked.

```
gh variable set VITE_POSTHOG_KEY
gh variable set VITE_POSTHOG_HOST   # only if not the EU default
```

The host is the one setting here with a jurisdiction attached. `https://eu.i.posthog.com` is
the default in the code. Change it deliberately.

---

## What is wired, and where

| | |
|---|---|
| `src/lib/analytics.ts` | the client, the consent posture, every export. **Owned** |
| `src/config/analytics.ts` | the events this product sends. **Seeded** — yours |
| `src/routes/__root.tsx` | starts it, sends pageviews, reports boundary errors |

### Errors arrive by two paths, and they do not overlap

- **Uncaught**, through `capture_exceptions: true`. Anything reaching `window.onerror` or an
  unhandled rejection. No code at the call site.
- **Caught by React**, through `captureError()` in the root `errorComponent`. A render that
  throws never reaches `window.onerror` — the error boundary caught it first — so the screen
  showing the failure is also the only place that can report it.

A third path is yours: `captureError(error, context)` for what a `catch` swallowed on
purpose. An action that failed and was recovered from is invisible to the reader, and it
should not also be invisible to you.

### Pageviews come from the router

`capture_pageview` is **off** in the client config. In a single-page app PostHog's own
handler fires on the first document load and then never again, because no document
navigation follows. `__root.tsx` reads the router's resolved pathname instead and sends one
`$pageview` per route — after `beforeLoad` has settled, so a pageview means the reader has
actually arrived somewhere.

### Session recording is off

A decision, not a default. Recording captures the reader's screen, which is a different
order of collection from an event name. Turning it on is a change to what this product
collects and belongs in a commit of its own, with the argument written here.

---

## The trap that will cost you an afternoon

**`reset()` after `opt_in_capturing()` silently stops capturing.**

`reset()` returns the client to its default consent state. With an opt-out default, that
state is *opted out* — so the order matters and only one of the two works:

```ts
posthog.reset()            // first
posthog.opt_in_capturing() // second
```

The reason this bites rather than being noticed: **`reset()` is what you call on sign-out.**
A sign-out handler that resets after a consent grant leaves a client that looks configured,
throws nothing, logs nothing, and sends nothing. `grantAnalyticsConsent()` has the order
right; anything else calling `reset()` should go through `resetReader()`.

---

## Naming events

`src/config/analytics.ts` declares a union of every event this product sends, and `track()`
accepts nothing else.

That union is the point of the file. An event cannot be spelled two ways, so a dashboard
built on `signup_completed` does not quietly go flat the day somebody writes
`signup_complete` in a new file. **That failure is silent on both ends**: the code works, the
chart is empty, and nobody connects the two for a month.

It is the rule `CONTEXT.md` applies to the domain, applied here — one term per concept, and
never a synonym.

| | |
|---|---|
| shape | `snake_case`, `object_verb`, verb in the **past tense** |
| good | `checkout_started`, `invite_accepted`, `export_failed` |
| not | `startCheckout`, or `checkout` alone, which says nothing about which moment it marks |

**A property answers a question you would otherwise need a second event to ask.**
`plan: "annual"` on `subscription_started` saves an `annual_subscription_started`, and saves
it forever: a property can be grouped, an event name cannot be un-split.

**Nothing identifying goes in a property.** No email, no name, no free text a reader typed.
Those belong on the profile, through `identifyReader()`, where consent governs them.

---

## Checklist for an app turning this on

1. Create the project in PostHog, note the key and the region.
2. `VITE_POSTHOG_KEY` in `.env.local`, and as a repository variable for CI.
3. Decide the consent posture and **write the decision in `docs/guidelines.md`** — whether
   the in-memory default is enough for you, and what the banner says.
4. Call `grantAnalyticsConsent()` / `revokeAnalyticsConsent()` from wherever that is asked.
5. Call `identifyReader()` on sign-in and `resetReader()` on sign-out.
6. Declare the first events in `src/config/analytics.ts`, then use `track()`.
7. Check it: open the app, then PostHog's activity view. An event that does not arrive within
   a few seconds is a key problem or a consent problem, and the console says which.
