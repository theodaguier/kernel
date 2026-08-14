# From a clone to a deployed app

One path, in order. Nothing here is optional and nothing is out of order — each step is
what makes the next one possible.

At any point:

```
bun run setup
```

**It asks, then it does it.** It works out what is missing, shows the exact command before
running it, and `n` skips any step. What it will not do is guess at a value only you have —
those it asks for, with a sensible default in brackets.

`bun run setup --check` is the same thing with nothing behind it: a report, for when you
want the list rather than the doing. It is what CI runs, and what a script should call.

---

## 1. The repository

```
export GITHUB_TOKEN="$(gh auth token)"    # the kernel is a private repository
bun create theodaguier/kernel my-app
cd my-app
```

That is the whole first step. `bun create` downloads the repository, drops the kernel's git
history, initialises a fresh one with an initial commit, runs `bun install`, and names the
app: `src/app.config.ts` and `wrangler.jsonc` both take the destination directory's name.

The name is a guess and it is meant to be corrected. `my-app` becomes `My app` — sentence
case, because that is what `docs/ux.md` asks for everywhere and a scaffolder that
title-cases by default plants the opposite habit in the one file every screen reads its name
from. `/kernel-new` is where it gets decided properly, along with everything else the name
implies.

Cloning by hand still works and costs three more commands:

```
git clone git@github.com:theodaguier/kernel.git my-app
cd my-app && rm -rf .git && git init
git add -A && git commit -m "From the kernel"
bun install
```

`rm -rf .git` is what makes this an app rather than a fork. **The kernel is not a dependency
— it is a copy.** Nothing here imports it, nothing resolves to it at build time, and the
repository builds and deploys with the kernel unreachable. What is external is only the
update channel: `.kernel-version` records where the kernel lives, `kernel.json` records which
files it owns, and `bun run kernel:sync` is the one thing that reaches out. `docs/kernel.md`
is the full account.

`.kernel-version` arrives carrying the source and no version. Pin one when you are ready to
start tracking updates:

```
bun run kernel:sync      # records the tag it synced from
```

On a fresh clone it writes nothing — the files already are the kernel's — and from then on
`bun run kernel:status` answers what moved upstream.

## 2. The backend

```
bunx convex dev
```

This creates the deployment and writes `.env.local` — with `CONVEX_DEPLOYMENT` and
`VITE_CONVEX_URL`, and **not** `VITE_CONVEX_SITE_URL`. Nothing writes that one, so every
fresh app is a variable short until `bun run setup` derives it: same deployment, `.cloud`
swapped for `.site`. **It comes
before `bun run dev`, and that is not a preference.** Both URLs are baked into the bundle
at build time rather than read at runtime, so a dev server started without them fails on
the first request. The error says exactly that, and it still surprises people once.

`docs/stack.md` argues why they are baked. The short version: a Cloudflare Worker has no
ambient environment, only the bindings declared for it, and the failure mode when this is
got wrong is every page returning 500 while the static assets serve perfectly.

`bun run dev` refuses to start without both, rather than binding a port it cannot answer on.
A server that can only serve 500s should not be reachable — being stopped is cheaper than
being told, especially when the assets keep serving and the whole thing reads as a code
problem.

Leave `bunx convex dev` running in its own terminal while you work.

### Two variables the deployment needs, and nothing sets for you

`bun run setup` offers both, generates the secret, and asks where the app is served from.
By hand it is:

```
bunx convex env set SITE_URL http://localhost:3000
bunx convex env set BETTER_AUTH_SECRET "$(openssl rand -base64 32)"
```

**Either way, do it now rather than at production time.** These live on the Convex deployment rather than in
`.env.local`, because Convex functions have no filesystem to read a `.env` from — and
`bunx convex dev` does not set them when it creates the deployment.

Without them Better Auth has no base URL and no signing key, so the first request that
reaches auth throws and **every page returns
`{"status":500,"unhandled":true,"message":"HTTPError"}` while the static assets serve
perfectly.** A green build, a successful push, and a page that says nothing about what is
wrong. `convex/auth.ts` now throws with these two commands in the message, but meeting that
message still costs you the detour.

`SITE_URL` has to match the origin the app is actually served from, **port included**. A
mismatch there is the other half of the same failure: the page loads and every cross-origin
call is refused, with `blocked by CORS policy` in the browser console and nothing at all in
the server logs.

`bun run setup` checks both, and it reads them off the deployment rather than off your
machine.

## 3. The app

```
bun run dev
```

**If step 2 is not done yet, this stops rather than starting** — a server whose product
routes cannot answer is cheaper to be refused than to be handed. But the first three stages
below need no backend at all, so there is a second way in:

```
bun run dev:design
```

That serves `/design`, `/prototype` and `/schema` without a Convex deployment. Product
routes render their shell and fail at their first query, which is the honest behaviour and
the reason the plain `bun run dev` still refuses.

The dividing line is stage 4: **`/kernel-new`, `/kernel-direction` and `/kernel-docs` never
touch the database**, and `/kernel-schema` is the first that does. So the glossary, the
token layer and the screen documents can all be written and judged before a backend exists,
which is usually the order the work actually happens in.

Then, in Claude Code, five staged skills. Each stops and hands you something to look at
before the next one runs.

| | writes | you check |
|---|---|---|
| `/kernel-new` | `src/app.config.ts`, `CONTEXT.md` | the glossary — everything downstream uses those words |
| `/kernel-direction` | the token layer in `src/styles.css` | `/design?c=colors`, **in both themes** |
| `/kernel-docs` | `docs/ux.md`, `userflow.md`, `layout.md` | `ux.md`, which the next two implement |
| `/kernel-schema` | `convex/schema.ts`, `convex/rules/` | `/schema` — the board is derived, so a wrong model is visible |
| `/kernel-screens` | routes, views, the flow board | `/prototype` — every named state has a frame |

You can stop after any of them and come back. There is no state file: which stage you are
at is legible from the files themselves.

---

## 4. Production, once

Everything below is done once, in this order, and then never again.

### The repository on GitHub

`bun run setup` offers all of this: it asks for the repository name and whether it is
private, creates it, pushes, sets the two Convex variables from `.env.local`, asks for the
production URL, and offers the first tag. By hand it is:

```
gh repo create <name> --source=. --private --push
git tag -a v0.1.0 -m "First deploy." && git push origin v0.1.0
```

**The tag is not optional.** A tag is the version and nothing else is: `deploy.yml` resolves
it with `git describe` and **refuses a bare commit**, because a build whose version names no
release is worse than no version at all. Without a reachable `v*` tag the first deploy fails
on its version step, with a message saying so.

### Convex production

```
bunx convex deploy                                    # once, by hand, it asks for confirmation
bunx convex env set --prod SITE_URL <the app's origin>
bunx convex env set --prod BETTER_AUTH_SECRET "$(openssl rand -base64 32)"
```

`SITE_URL` is the one to get right. `convex/http.ts` uses it for
`Access-Control-Allow-Origin` and `convex/auth.ts` passes it to Better Auth as its base URL.
Wrong, and the page loads perfectly while every cross-origin call fails: the browser console
says `blocked by CORS policy` and the server logs say nothing at all. A mismatched port is
enough.

Google sign-in is optional and disabled when either variable is absent, which is deliberate:

```
bunx convex env set --prod GOOGLE_CLIENT_ID <id>
bunx convex env set --prod GOOGLE_CLIENT_SECRET <secret>
```

The authorised redirect URI in the Google console is `<SITE_URL>/api/auth/callback/google`
— the **site**, never the Convex `.site` URL.

### Analytics, if you want them

Optional, and off until a key exists. Create the PostHog project, then:

```
echo 'VITE_POSTHOG_KEY=phc_…' >> .env.local
```

Error tracking works from the first visit; product analytics waits for consent, which the
app grants through `grantAnalyticsConsent()`. **The consent decision is yours and the kernel
does not take it** — `docs/analytics.md` has the mechanism, the trap that costs an afternoon,
and the checklist.

Without a key nothing is captured and the 235 kB SDK is never downloaded, because the import
is dynamic and gated on it.

### Cloudflare

In `wrangler.jsonc`: set `name` to the app's slug, and uncomment `routes` with the domain
once the zone exists on the same Cloudflare account.

Declaring the domain there rather than clicking it in the dashboard is what makes
`wrangler deploy` create and maintain the DNS record itself — no A record to write, no
certificate to obtain, no reverse proxy in the path. Without a route the Worker still
deploys and answers on `<name>.<subdomain>.workers.dev`, which is enough to check a build.

### The three secrets and the three variables

```
gh secret set CONVEX_DEPLOY_KEY        # Convex dashboard, Settings, Deploy keys, production
gh secret set CLOUDFLARE_API_TOKEN     # Cloudflare, My Profile, API tokens, Edit Workers
gh secret set CLOUDFLARE_ACCOUNT_ID    # Cloudflare, Workers overview, right-hand column

gh variable set VITE_CONVEX_URL        # the .cloud URL — setup copies it from .env.local
gh variable set VITE_CONVEX_SITE_URL   # the same, ending in .site — likewise
gh variable set PUBLIC_SITE_URL        # where the app is served from — setup asks

gh variable set VITE_POSTHOG_KEY       # optional, and a variable rather than a secret
```

**The three secrets are the ones `bun run setup` will not touch.** Each is a value only you
have, and `gh secret set` prompts for it rather than taking it on a command line where it
would land in a shell history. The three variables it does offer are values it already
holds or can ask for in one word.

**Secrets against variables is not a style choice.** The three `VITE_*` and `PUBLIC_SITE_URL`
are variables because they are not secret, they are baked into a bundle anybody can read,
and a variable is visible in the Actions log where a secret is masked — which matters when
the question is *which deployment did that build point at*.

`deploy.yml` checks all three secrets before doing anything and names the missing ones. That
check exists because without it the first thing to fail is `convex deploy`, reporting "No
CONVEX_DEPLOYMENT set, run npx convex dev to configure a Convex project" — an accurate
sentence that sends you to configure a local development deployment, which is neither the
problem nor the fix.

Then `bun run setup` should be green.

---

## 5. What happens on a push

`.github/workflows/deploy.yml`, on every push to `main` and on nothing else.

1. **`ci.yml` runs first**, through `needs:` rather than `workflow_run`. That is a real
   barrier: a push that does not typecheck never reaches production. The `workflow_run`
   alternative fires after the fact and cannot stop anything.
2. **The version is resolved from the clean tree**, before anything ships. `convex deploy`
   regenerates `convex/_generated`, and if a byte moves the tree is dirty — at which point
   the stamp refuses, correctly, but *after* the backend has shipped and *before* it has
   been named. Resolving first makes `-dirty` structurally unreachable in the step that
   would reject it.
3. **Convex, then the stamp, then the bundle, then the Worker.** Convex first because its
   schema validation is the cheapest rejection in the pipeline. The stamp after the deploy
   and never before: stamping first opens a window where the deployment claims a version
   whose code is not live, and a stale answer beats a false one.
4. **Both halves are asked which build they are**, and the run fails if they disagree with
   the version it just shipped.

The two halves deploy separately and disagree for about a minute at each push. That skew is
ratified rather than fought — it is why no product code subscribes to the backend's version
query.

## 6. Cutting a release

```
git tag -a v0.3.1 && git push origin v0.3.1
```

Annotated (`-a`) and never lightweight: `git describe` without `--tags` only sees annotated
ones, and the two kinds must not be able to disagree. The message is written in an editor
rather than passed with `-m`, because **the message is the release note** — `release.yml`
publishes it verbatim as the GitHub Release.

`git push origin <tag>` and not `git push --tags`: one tag, chosen, rather than every tag
the local clone happens to hold.

**A tag ships nothing.** `main` deploys on every push, so a tag arrives after the fact and
names a build that is already live. There is no `CHANGELOG.md`: the exhaustive list of
changes is the compare view, which the workflow links, and a note is worth writing only
where it says something the diff cannot.

`docs/releasing.md` argues when a tag is worth posing and what its message has to say.

---

## Checking it by hand

```
curl -s "$SITE_URL/api/health"           # which bundle is live
curl -s "$VITE_CONVEX_SITE_URL/version"  # which backend is live
```

Both should name the same version within a minute of each other.

`/api/health` exists because the page cannot be asked: the shell is streamed, so a grep over
the body would be measuring how fast the page settles rather than which bundle answered.

## Where to look next

| | |
|---|---|
| `docs/stack.md` | every trap that cost a day to find. Read it before debugging auth |
| `docs/kernel.md` | what the kernel owns, and how an update arrives |
| `docs/analytics.md` | PostHog, and the consent decision that is yours to take |
| `docs/uploads.md` | the day a reader has to send you a file. Read it before writing one |
| `docs/deploying.md` | the pipeline in full, with this app's real addresses |
| `docs/design-tooling.md` | `/design`, `/prototype`, `/schema`, and the recipes for adding to them |
| `CONTEXT.md` | the domain. Read it before writing anything |
