# The stack, and what it costs to get wrong

The rules that follow from the tools rather than from the product. TanStack Start on a
Cloudflare Worker, Convex as the backend, Better Auth as a Convex component, Tailwind v4,
Biome, bun, and a version resolved from git tags alone.

**This document belongs to the kernel.** It is the same in every app built on it, it is
overwritten by `bun run kernel:sync`, and it must not be edited here — a correction made
locally is lost at the next sync and, worse, is lost only for this app. Fix it in the
kernel and sync.

What is this product's own — the route structure it needs, what its rules directory holds,
what its tests cover — is in `docs/guidelines.md` beside it. Two subjects have a document of
their own rather than a section here, both because they handle data that came from outside
the app and that deserves the room: `docs/analytics.md`, for PostHog, and `docs/uploads.md`,
for anything a reader sends you as a file. The domain is in `CONTEXT.md`,
the screens in `docs/ux.md`, the layout in `docs/layout.md`, the three non-shipping routes
in `docs/design-tooling.md`, the pipeline in `docs/deploying.md`.

Nearly every rule below was learned by being bitten. Where that is the case, the bite is
written down with it: a convention whose reason is missing is a convention somebody will
undo.

---

## Choosing between query, mutation, action and httpAction

| Need | Type |
|---|---|
| Read, reactively | `query` |
| Write, transactionally | `mutation` |
| Reach anything outside Convex | `action` — queries and mutations cannot `fetch` |
| Return something other than JSON, or be called outside the Convex client | `httpAction` |

The two reasons for the last row are worth telling apart, because only one of them is
about the response. An endpoint returning audio, an image or a CSV is an `httpAction` for
the first reason; `/version` is one for the second — `curl` has to be able to ask, and
there is no session to ask it with.

A file **arriving** is none of the four. The bytes go straight from the browser to Convex
storage and through no function of yours at all, which is why it has a document rather than
a row: `docs/uploads.md`.

---

## Better Auth goes through the Convex component

Auth is provided by `@convex-dev/better-auth`. It is an integration **distinct from the standard
install**, and a good part of the workflow documented on better-auth.com does not apply.

### What does not apply

| Standard procedure | Here |
|---|---|
| `npx @better-auth/cli migrate` / `generate` | Nothing to run. The component owns its schema. |
| Database adapter — `pg.Pool`, Drizzle, Prisma | None. The database is Convex. |
| `auth.ts` looked up in `./`, `./lib`, `./utils`, `./src` | `convex/auth.ts`, mandated. |
| `BETTER_AUTH_URL` | `SITE_URL`. |
| `drizzle-kit push`, `prisma migrate` | Not applicable. |

Following the standard workflow here produces migrations that serve nothing and an adapter that
conflicts with the component. It is this project's most likely trap, because the generic
documentation is the first thing you find.

### The integration's files

- `convex/auth.config.ts`
- `convex/auth.ts`
- `convex/http.ts`
- `src/lib/auth-client.ts`
- `src/lib/auth-server.ts`
- `src/routes/api/auth/$.ts`
- `src/routes/__root.tsx`

**`convex/http.ts` hosts two things**: `authComponent.registerRoutes()` and this app's own
endpoints. One `httpRouter` for both — it is not a conflict, but you need to know it before opening
the file expecting to find only one or only the other.

### Environment variables

- `BETTER_AUTH_SECRET`
- `SITE_URL`
- `VITE_CONVEX_URL`
- `VITE_CONVEX_SITE_URL`, the one ending in `.site`
- `CONVEX_DEPLOYMENT`

### The SSR half reads `import.meta.env`, never `process.env`

`src/lib/auth-server.ts` takes the two Convex URLs from `import.meta.env`, which Vite replaces with
string literals at build time. Not `process.env`, and this was learned the hard way.

`process.env` is a runtime read. It works on a Node or Bun host, where something populated the
environment before the process started. **A Cloudflare Worker has no ambient environment**, only the
bindings declared for it — so both values arrived as `undefined`, the non-null assertions said
nothing, and `@convex-dev/better-auth` fell back to reading `CONVEX_SITE_URL` itself, found nothing,
and threw on the first request. Every page returned 500 while the static assets served perfectly,
which is a confusing shape of failure to reach from a green build and a successful deploy.

Baking the values removes the failure mode rather than configuring around it: there is nothing left
to read at runtime and nothing to forget to set. It also makes the two halves agree, since
`src/integrations/tanstack-query/root-provider.tsx` has always read the client half this way.

The corollary is worth stating: **the two `VITE_*` are needed by the build, not by the deployment.**
A `wrangler.jsonc` that sets them as `vars` would create a second copy that can drift from the baked
one, and a drift there points the client at one Convex deployment and SSR at another.

### Two traps specific to TanStack Start

1. **Vite has to bundle `@convex-dev/better-auth` during SSR**, otherwise module resolution fails. To
   configure before looking for why nothing starts.
2. With `expectAuth: true` on `ConvexQueryClient`, **signing out requires a page reload**. The setting
   avoids unauthenticated queries before the initial auth, and it is paid for there.

### The auth smoke test

Three commands, with the server running, proving the whole chain — TanStack Start, the `/api/auth`
proxy, the Convex httpAction, the Better Auth component, the anonymous plugin, the database write:

```
curl -s localhost:3000/api/auth/ok
# {"ok":true}

curl -s -X POST localhost:3000/api/auth/sign-in/anonymous \
     -H 'Content-Type: application/json' -d '{}'
# {"token":"…","user":{…,"isAnonymous":true,…}}
```

To replay after any update to `better-auth`, `@convex-dev/better-auth` or `convex`. A green typecheck
does not prove that auth answers.

### `better-auth`'s version is pinned, and it has to stay that way

`package.json` pins **`better-auth` to exactly `1.6.15`**, with no caret and no tilde. This is not
caution on principle.

The component declares it accepts `>=1.6.11 <1.7.0`. Within that range, **`1.6.26` breaks the typing**
of `ConvexBetterAuthProvider`: `ReactAuthClient` stops being assignable to `AuthClient`, and the
error surfaces in `__root.tsx`, very far from its cause. Measured — the typecheck goes from 1 to 2
errors depending on the installed version alone, with identical code.

The trap is that the peer range **allows** the broken version. A `~1.6.15` would let a `bun update`
reintroduce the defect, and the error message would never point at the update.

Before loosening the pin, check that the typecheck still passes.

### Plugins

The **`anonymous` plugin is officially supported**, with no schema change. It is what makes an
account-free journey possible at all: a visitor gets a real identity on their first gesture, without
a screen, and it is linked to a real account later if they ever create one. Also supported: email
OTP, generic OAuth, JWT, magic link, one tap, phone number, two factor, username.

**`sso` is incompatible** with Convex — direct dependencies on Node.js. Do not offer it.

Import from the dedicated path rather than from the index, for tree-shaking:
`better-auth/plugins/anonymous`, not `better-auth/plugins`.

---

## Tooling

**Biome** for lint and format, installed by the scaffold through `--toolchain biome`. Scripts:
`bun run lint`, `bun run format`, `bun run check`.

**`src/components/ui/` is formatted but not linted**, through `linter.includes` in `biome.json`.
Those fifty-odd files come from the shadcn CLI and go back to it on the next `shadcn add`, so a
`useSemanticElements` or `noArrayIndexKey` finding in one of them is a note about somebody else's
decisions that survives exactly until the component is regenerated. Twenty-four of them stood
between the repository and a lint gate that could ever be green. Formatting stays on because
formatting is the one thing a regeneration cannot argue with.

**`bun run typecheck`** runs `tsc --noEmit` twice, once per `tsconfig.json`: the root one covers the
app, `convex/tsconfig.json` covers the backend and excludes `_generated`. Neither is reachable from
the other, so one command runs both and CI runs that command rather than its own.

**bun** as the package manager. Always `bun run <script>` and never `bun <script>` for `package.json`
scripts: `bun build` and `bun test` are real bun subcommands — the bundler and the test runner — and
would run neither `build` nor `test:rules`.

The post-install scripts of `esbuild` and `lightningcss` are allowed through `package.json`'s
`trustedDependencies` field. Without it, bun blocks them and their native binaries are missing.

**Nothing here is generated any more, and that is the point of the kernel.** An app is a
clone of it, not a run of a scaffolder. The genealogy is worth keeping anyway, because it
says which decisions were somebody else's default and which were made here — the kernel's
ancestor was generated by the **TanStack CLI**, not by the shadcn CLI, the Convex and
Better Auth wiring being the fragile part and therefore going first, on a bare project:

```
npx @tanstack/cli@latest create <name> --framework React \
  --package-manager pnpm --toolchain biome \
  --no-git --no-examples --no-install --non-interactive \
  --add-ons convex,shadcn,tanstack-query
```

`--package-manager pnpm` is reproduced as it was actually run; the project moved to bun
afterwards. Rewriting the command would give a false genealogy, which is the one thing a
genealogy must not do.

**Do not use the TanStack CLI's `better-auth` add-on.** It installs standalone Better Auth, with its
own database and its own demo route — not the Convex component. The two are incompatible, and only
the name brings them together.

TypeScript strict. No `any` in rules code: that is precisely where a type carries a guarantee.

---

## Versioning

**A git tag is the version, and nothing else is.** `package.json` has no `version` field and must not
gain one: the package is private and never published, so a number written there would be a second
truth to keep in step with the tags, and it would be stale on every commit that forgot it.

Releasing is therefore one command, and the message is written in an editor rather than passed as
`-m` — it is the release note, and `docs/releasing.md` argues both the shape and the reason:

```
git tag -a v0.3.1 && git push origin v0.3.1
```

`git push origin <tag>` and not `git push --tags`: one tag, chosen, rather than every tag the local
clone happens to hold.

Annotated (`-a`) and never lightweight — `git describe` without `--tags` only sees annotated ones, and
the two kinds must not be able to disagree. The scheme is semver with a leading `v`, which is also
what `scripts/version.ts` matches on: any tag not shaped `v[0-9]…` is invisible to it, so tags used
for anything else are free.

**Everything else derives.** `scripts/version.ts` runs
`git describe --tags --always --dirty --match "v[0-9]*"` and produces one of three shapes:

| shape | meaning |
| --- | --- |
| `v0.3.1` | HEAD is exactly the tag |
| `v0.3.1-4-g9f2c1ab` | four commits past it |
| `v0.3.1-4-g9f2c1ab-dirty` | the working tree has uncommitted changes |

`--dirty` is not cosmetic. A build made from an edited tree is not the tagged build, and a version
naming a commit it does not contain is worse than no version. `APP_VERSION` overrides the lot, for
a builder that has the answer but not the history — a shallow clone, a container copying only `src`,
a workflow that resolved it in an earlier step. Failing everything, the version is the literal
`unversioned`, which reads as an unanswered question in a way `0.0.0` would not.

`APP_VERSION` and `APP_COMMIT` are the two handles in this project that carry no app name,
and the exception is deliberate: every other handle is derived from `src/app.config.ts`,
which a YAML file cannot import. A name derived from the slug would be a second copy
living in three workflows.

### The tag message is the release note

Pushing a `v*` tag publishes its annotated message as the GitHub Release, verbatim, through
`.github/workflows/release.yml`. There is no `CHANGELOG.md` and no generated changelog: the
exhaustive list of changes is the compare view, which the workflow links, and a note is worth
writing only where it says something the diff cannot.

The tag ships nothing. `main` deploys on every push, so a tag arrives after the fact and names a
build that is already live. What to write, when a tag is worth posing, and what the workflow refuses
to publish are in `docs/releasing.md`.

### The front end bakes it in, the backend is stamped

Vite `define`s three literals from that resolution, once per build or per dev server start, and
`src/lib/version.ts` is the only file allowed to read them. **Once** is worth remembering: a tag posed
while `bun run dev` is running changes nothing until it is restarted, and HMR will not tell you. Because `define` is a textual substitution
it reaches the client bundle and the SSR bundle alike, so a server-rendered page and the script that
hydrates it cannot disagree about which build they are.

Convex has no equivalent: `convex deploy` bundles `convex/` on its own, and a Convex function has
neither a filesystem nor a subprocess to ask git. The version arrives as a deployment environment
variable instead:

```
bun run deploy            # convex deploy, THEN stamp production
bun run stamp-version     # the dev deployment, on its own
bun run version:print     # just the string, for a shell
```

**The stamp comes after the deploy, never before.** Setting it first opens a window where the
deployment claims a version whose code is not live — a claim nobody can check and everybody believes.
Setting it last opens the opposite one, where it still reports the previous version for a few seconds.
A stale answer beats a false one. `--prod` refuses a dirty tree outright: that version names a build
that exists on one machine and nowhere else.

An unstamped deployment reports `unstamped`, which is a real state and not a failure — a bare
`convex deploy`, or the local dev deployment.

`version:print` and not `version`: npm reserves `version` as a lifecycle script for `npm version`.

### Where it surfaces

- **The foot of every page**, from `Shell` — a sibling of `main` and never a child of it. Inside the
  column it rides the vertical centring and comes to rest in the middle of the plane on a tall
  window: written as a footer, rendered as a last paragraph. As the last flex child of a `min-h-svh`
  plane it sits on the fold when the screen is short of content and at the true bottom of the
  document when it overflows. A `fill` shell has none: that is a frame on the prototype board, and
  twenty of them stamping the same version turns a fact about the page into wallpaper.
- **The console**, once per session, plus `window.__<slug>__` for anything scripting the page.
- **`GET $VITE_CONVEX_SITE_URL/version`**, unauthenticated, in the body and in the
  `X-<Name>-Version` header. Both handles are spelled by `src/app.config.ts` and neither is
  written out anywhere else. A smoke test against a live deployment should print this
  first: every check below it is only as meaningful as knowing which deployment answered.
- **`GET /api/health` on the site**, a server route that returns the bundle's own version, commit
  and build time. It exists because the page cannot be asked: the shell is streamed, so the first
  flush is a script harness and the markup carrying the footer arrives once the Convex subscription
  resolves. A deploy check greping the body would be measuring how fast the page settles rather than
  which bundle answered. `no-store`, because a cached answer to "which build is this" would be
  believed.
- **`api.version.deployed`**, the same thing as a Convex query, for a console or a dashboard. **No
  product code calls it**, and that is a decision rather than an omission: the front end and the
  backend deploy separately, so they differ for a minute or so at each deploy, and a permanent
  subscription on every page to surface a discrepancy that resolves itself would cost more than it
  ever tells anyone.

The footer prints the version alone, never the wordmark under it. Wherever the home screen
already sets the app's name at a size you cannot miss, repeating it in a footer is
furniture.

---

## Naming

**Everything is written in English**, the shipped interface included. `CONTEXT.md` holds the glossary:
one term per domain concept, and a document, a ticket or a test name uses that term and never a
synonym. Proper nouns are the one exception, and they are not really one: a title, a place or a
person's name does not translate, and forcing it to is a worse error than leaving it.

An identifier absent from that glossary is either an implementation detail or a domain term somebody
forgot to write down — and which of the two it is has to be decided.

Comments explain **why**, never what. `// we do not preload the next tier: it would hand the client
back the audio truncation protects` has its place. `// increment attempt` has none.

### The app is named once

`src/app.config.ts` holds two values, the display name and the slug, and **derives every
handle from them**: the theme's storage key, the version header, the `window` global, the
exported SVG filenames, the document title, the documentation's last sidebar group.

The rule is not tidiness. Each of those is something a person or a script holds onto, and
each used to be a separate decision nobody made twice — rename the app, miss one, and the
theme is read from a key nothing writes any more. That failure looks like a lost
preference, not like a missed rename, which is why it survives.

The module is imported from both sides. `convex/http.ts` reaches it with a relative path,
the way `src/` already reaches `convex/rules/`: there is one app and it cannot be named
differently at each end. Anything that has to be spelled out in a YAML file is the one
exception, and there are exactly two of them, listed under Versioning.

---

## Taken from the vault

Cross-project rules, and they arrived here already argued. They are engineering rather
than direction, which is why they belong to the kernel: a second app gets them without
having to rediscover what they cost.

**A component absorbs its copies, or it does not exist.** A shared component does not ship without
its callers being migrated in the same move. A component at 5% adoption is not an abstraction, it is
one more copy with a false comment.

**Semantics in the ARIA attribute, appearance in the class.** `aria-pressed`, `aria-disabled` and
company carry the state; the class carries the appearance. Forbidden: the colour ternary at the call
site, which does not reach the descendants.

**Any value written twice is a token.** The column width, the gutter and the control
height are the three every app has, settled in `docs/layout.md`. The app's own name is the
fourth, settled in `src/app.config.ts`.

**Layout has its own document.** Column, gutters, 4 px grid, absence of breakpoints: `layout.md`. An
`sm:` or an `md:` written in product code means a second layout has been introduced, which starts
with a change to that file.

**No module written before its caller.** A contract that conforms to its tests and is wired to
nothing passes review without being executed once. Every batch ships its consumers.

**Instrument before assuming.** Faced with unexpected behaviour — a request answering too late, a
transition that does not play — measure before fixing. It has already been shown what three
plausible hypotheses were worth against one `curl`.

**Set aside**, because specific to e-do: "the gutter, not the border", and the zero border
radius. An app is free to adopt either as a direction decision; neither arrives as one.

---
