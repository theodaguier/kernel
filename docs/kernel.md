# The kernel, and what it owns

This app is built on a kernel — a repository holding the method rather than the product.
Its three non-shipping routes, its delivery chain, its auth wiring and the documents that
argue all of it are the same in every app built on it, and they are meant to keep improving
after this app was started.

That only works if there is a clear answer to one question, and this document is it: **when
the kernel and this app disagree about a file, which of the two is right?**

---

## The rule everything rests on

**A kernel-owned file never needs editing by an app.**

Not "should not" — *needs*. Where a file would have to mix engine and content, it is not
classified, it is **split**: the rendering and the reconciliation stay owned, the data they
render moves into `src/config/`. That is why an overwrite is safe rather than merely
convenient.

The splits already made, and they are the shape of every future one:

| the kernel's half | the app's half |
|---|---|
| `src/routes/design.tsx` — the registry, the sidebar, the search dialog | `src/config/design-catalog.tsx` — the product's own entries |
| `src/components/design/sections/technical.tsx` — the layout and the `package.json` reconciliation | `src/config/stack.ts` — the five tables it renders |
| `src/components/schema/model.ts` — deriving cards from the schema | `src/config/schema-board.ts` — purposes, externals, unenforced links, column order |
| `src/components/prototype/board.tsx` — placement, connectors, canvas | `src/config/flow-board.tsx` — the screens, the states, the transitions |
| `src/lib/analytics.ts` — the client, the consent posture, the error capture | `src/config/analytics.ts` — the events this product sends |
| `docs/stack.md` — what follows from the tools | `docs/guidelines.md` — what follows from this product |
| `docs/stack.md` — how Better Auth is integrated, and every trap in it | `convex/auth.ts` — which providers, which plugins, what happens on link |

If you find yourself needing to edit an owned file to make this app correct, that is not a
reason to edit it. It is a seam the kernel is missing, and the fix goes in the kernel.

---

## The three classes

`kernel.json` lists them, and the sync script reads that file **from the incoming copy**
rather than from this one. The manifest is itself owned, so the version being synced is the
authority on what it owns — otherwise a file the kernel started owning last month would
never reach an app that has not synced since.

| | what it means | what `kernel:sync` does |
|---|---|---|
| `owned` | engine. Generic, no product knowledge | overwrites it |
| `seeded` | shape given once, content yours | never writes; reports that upstream moved |
| listed in neither | you wrote it | ignores it |

**Nothing is ever deleted.** Only paths the manifest lists are written, so a component you
added under `src/components/ui/` survives by construction. A sync that could delete would
have to be trusted; this one only has to be read.

---

## Syncing

```
bun run kernel:status    # which version is installed, and what moved upstream
bun run kernel:sync      # write the owned files, report the seeded drift
```

It refuses a dirty working tree, the same rule and the same reason as
`stamp-version --prod`: what it writes has to be visible in one `git diff` and revertible in
one command. A diff shared with unrelated edits is how an overwrite goes unnoticed.

It targets the newest annotated `v*` tag on the kernel. `--tag v0.4.0` pins an older one,
`--source <git-url>` names the kernel the first time and is then recorded.

`.kernel-version` holds the source, the tag and the date. It is the only state, and an app
that loses it can recover by syncing with an explicit `--source` and `--tag`.

**Commit it.** It is a fact about this repository, not a local scratch file — two clones of
the same app that disagree about which kernel they are on will disagree about which files
are safe to edit. The dirty-tree check ignores this one path for the same reason, since the
script writes it itself.

The script updates itself, and that is not a trick: `scripts/kernel-sync.ts` is owned like
anything else, so a sync that improves it improves it here too. The one consequence worth
knowing is that a fix to the sync script only takes effect on the sync *after* the one that
pulled it in.

### Adopting on a codebase that already existed

The kernel assumes it came first. On an app that did not start from it, the first sync lands
twenty-odd owned files at once — and on an advanced codebase those are exactly the files
somebody has customised. That is not an adoption, it is a revert waiting to happen.

`kernel.local.json` is the way through. It is the one file the manifest deliberately does
not list, so it survives every sync:

```json
{ "exclude": ["src/components/shell.tsx", "src/components/ui/**"] }
```

Excluded paths stay yours. They are **reported on every run** rather than silently skipped,
by pattern rather than by file — one glob over the shadcn kit is one decision, and printing
its fifty-six files would bury the report under it.

That reporting is the whole difference between a decision and a drift: you are told, each
time, exactly which improvements this app is choosing not to receive. An exclusion is meant
to be temporary. Remove the line when you are ready to take that file, and the next sync
brings it.

**What a foreign codebase has to write before any of this compiles** is the seams: the five
`src/config/` files and `src/app.config.ts`. The owned engine imports them, so a raw sync
onto a project without them fails with a short, precise list of missing modules — which is
the list of what to write. Measured on one: forty-eight errors, all of that one kind, and
zero once the six files existed.

### The seeded report is work, not noise

Owned files are written for you. Seeded ones are not, and the report is the only signal that
they moved: a new token block, a new section in a document, a dependency the kernel gained.
Some of those are worth taking and some are not, and only you can tell which — that is what
"seeded" means.

It is a real diff rather than a guess. The script clones the kernel with its history and
runs `git diff <installed>..<incoming>` over the seeded paths, so what it shows is exactly
what changed between the version you have and the one arriving.

---

## Changing something the kernel owns

Three steps, and skipping the first is the failure this whole document exists to prevent:

1. Make the change **in the kernel**, with its argument written beside it.
2. Tag the kernel. `docs/releasing.md` applies there too: annotated, `v*`, and the message
   is the release note.
3. `bun run kernel:sync` here.

The local shortcut is tempting and it is a trap with a delay on it. The change works, it
survives review, and it disappears at the next sync — silently, because nothing announces
an overwrite of a file the manifest says is not yours. Worse, the improvement stays local:
made in the right place it reaches every app, made here it reaches this one until Thursday.

`bun run kernel:status` answers "have I edited something I should not have" in one command,
and it is worth running before a sync rather than after.
