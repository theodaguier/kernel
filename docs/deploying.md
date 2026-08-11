# How a push reaches production

Production is `$SITE_URL`, and this document's job is to be the one place that spells it out. Fill
the two names in the table below on the day production exists — the procedure is the kernel's, the
addresses are the app's, and a runbook with a placeholder in it has never helped anybody at 2 a.m.

It is deployed from every push to `main`, and from nothing else. Tags publish release notes and ship nothing; that is `docs/releasing.md`.

Two things are deployed, in one workflow, and they are allowed to disagree for about a minute at
each push. `docs/stack.md` already ratified that skew — it is why no product code subscribes to
`api.version.deployed`.

| | deployed by | runs on |
| --- | --- | --- |
| the backend | `bunx convex deploy`, then stamped | Convex cloud, `<deployment>` |
| the app | `bunx wrangler deploy` | Cloudflare Workers |

## The shape

`.github/workflows/ci.yml` runs on pull requests and is called by `deploy.yml` through `needs:`, so
a push that does not typecheck never reaches production. Then one job: resolve the version, deploy
Convex, stamp it, build the bundle, deploy the Worker, ask both halves which build they are.

There is no container, no registry, no reverse proxy and no DNS record written by hand. The Worker's
custom domain is declared in `wrangler.jsonc`, and `wrangler deploy` creates and maintains the
record and the certificate itself.

## Why this is simpler than what it replaced

The first version of this pipeline targeted a self-hosted Dokploy instance, and most of its
complexity came from one fact: Dokploy clones `--depth 1`, so `git describe` inside its build
returned a bare SHA. The version had to be resolved in CI and pushed into the builder's environment
through its API before asking for a build, which meant reading the application's environment back so
as not to erase it, and a race where Dokploy built the tip of `main` rather than the commit that
triggered the run.

Building the bundle in the workflow deletes all of that. The history is right there, so
`git describe` answers correctly, and the artefact that ships is the one this run built from this
commit. `SNIPPIT_VERSION` and `SNIPPIT_COMMIT` remain in `scripts/version.ts` as the documented
escape hatch, and the workflow still sets them — but now as a statement of what it already knows,
not as a repair.

## The order, and why

**Convex first.** Its schema validation is the cheapest rejection in the pipeline, so a bad change
never reaches the bundle step. If it fails, nothing else runs and the site keeps serving the old
bundle against the old backend, which is fully consistent and the best available failure. And for
the minute of skew, Convex-first means an old client against a new backend: the direction every
backend deploy already assumes. App-first would mean a new client calling functions that are not
there yet.

**The version is resolved before the deploy, not after.** `convex deploy` regenerates
`convex/_generated`, and if a byte moves the tree is dirty — at which point
`scripts/stamp-version.ts --prod` refuses, correctly, but it refuses *after* the backend has shipped
and *before* it has been stamped. Reading the version from the clean tree and handing it back
through `SNIPPIT_VERSION` makes `-dirty` unreachable in the step that would reject it.

**The stamp comes after the deploy.** `convex/version.ts` argues it at length. A stale answer beats
a false one.

## Where the environment lives

Three places, and the split is not arbitrary.

**Baked into the bundle at build time.** `VITE_CONVEX_URL` and `VITE_CONVEX_SITE_URL`, read by Vite
in the workflow from repository variables. A running Worker reads no environment for these at all —
they are string literals in both bundles by the time it starts.

**On the Convex deployment**, set with `convex env set --prod` and never anywhere else:
`SITE_URL`, `BETTER_AUTH_SECRET`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, plus `APP_VERSION` and
`APP_BUILT_AT`, which the stamp writes.

**In `wrangler.jsonc`**, which is committed: nothing but the runtime's own configuration. Should the
Worker ever need a secret, it goes through `wrangler secret put` and not into that file.

## Setting it up, once

1. **Convex production.** `bunx convex deploy` once from a terminal — the first time it asks for
   confirmation and there is no `--yes` to give it, which is why a human types this one. Then:

   ```
   bunx convex env set --prod SITE_URL <the app's origin>
   bunx convex env set --prod BETTER_AUTH_SECRET "$(openssl rand -base64 32)"
   bunx convex env set --prod GOOGLE_CLIENT_ID <id>
   bunx convex env set --prod GOOGLE_CLIENT_SECRET <secret>
   ```

   `SITE_URL` is the one to get right. `convex/http.ts` uses it for
   `Access-Control-Allow-Origin`, and `convex/auth.ts` passes it to Better Auth as its base URL.
   Wrong, and the page loads perfectly while every cross-origin call fails: the browser console says
   `blocked by CORS policy` and the server logs say nothing at all. A mismatched port is enough.

   In the Google console, on the OAuth client, add the authorised redirect URI **exactly**:

   ```
   <SITE_URL>/api/auth/callback/google
   ```

   `<SITE_URL>/api/auth/callback/google`, and **not** the Convex `.site` URL — `convex/auth.ts` says
   so beside the guard that enables Google, and Better Auth's base URL is `SITE_URL`. Getting this
   wrong costs a round trip through Google that ends on `redirect_uri_mismatch`, which is only
   visible after clicking through the consent screen: the sign-in endpoint answers 200 and Google
   answers 302, so nothing looks wrong until a human tries it.

   The same OAuth client can hold several URIs, so the localhost one used in development stays. One
   client for both is a deliberate simplification; splitting them is a change to make when
   production has users worth isolating from a laptop.

   Then seed the catalogue against production, and generate a **Production** deploy key.

2. **A Cloudflare API token** with **Workers Scripts Edit**, **Workers Routes Edit** and **DNS Edit**
   on `byfoundry.app`. All three, and the second is the one that gets forgotten: a token with only
   Scripts Edit uploads the Worker perfectly and then fails on
   `/zones/<id>/workers/routes` with `Authentication error [code: 10000]`. Since `wrangler` exits
   non-zero on that, the step fails even though the code is live — measured, not predicted.

   The account id is not a secret and is readable with the same token:

   ```
   curl -sS -H "Authorization: Bearer $TOKEN" https://api.cloudflare.com/client/v4/accounts \
     | jq -r '.result[] | "\(.name)  \(.id)"'
   ```

3. **Repository secrets**: `CONVEX_DEPLOY_KEY`, `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`.
   **Repository variables**: `VITE_CONVEX_URL`, `VITE_CONVEX_SITE_URL`, `PUBLIC_SITE_URL`. Put the
   secrets in a `production` GitHub Environment so a fork's workflow can never read them.

4. **Deploy once by hand** before trusting the pipeline: `bun run build && bunx wrangler deploy`.
   The first `wrangler deploy` is also what creates the custom domain, and watching it do that is
   worth more than reading that it will.

## Checking it by hand

```
curl -s "$SITE_URL/api/health"                    # which bundle is live
curl -s "$VITE_CONVEX_SITE_URL/version"           # which backend is live
```

Both should name the same version within a minute of each other. They will disagree during a deploy,
and that is the skew this document opened with.

`/api/health` exists because the page cannot be asked: the shell is streamed, so the footer arrives
after the Convex subscription resolves and a grep over the body would be measuring how fast the page
settles rather than which bundle answered.

## Local

`bun run dev` is the dev server. `bun run preview` builds nothing but serves the last build under
**workerd**, the same runtime Cloudflare runs, which is the only way to find out locally that
something needs `nodejs_compat`.

Two traps worth knowing, both met while setting this up:

- `compatibility_date` in `wrangler.jsonc` cannot run ahead of the bundled `workerd`. Set it to a
  date that binary does not know and preview refuses to start, naming the newest date it supports.
  Raise it only together with `wrangler`.
- Changing `wrangler.jsonc` needs a rebuild. The config is copied into `dist/server/.vite` at build
  time, so a preview after an edit is still running the old one, and says so confusingly.
