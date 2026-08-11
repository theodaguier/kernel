---
name: kernel-sync
description: "Pull a newer kernel into this app: run kernel:status, apply the owned files, and work through the seeded drift the sync deliberately refuses to write. Also the skill to reach for when an owned file needs changing."
---

# Pull a newer kernel

Not part of the five-stage pipeline. Run it whenever the kernel has moved, or when you are
about to edit a file you did not write.

Read `docs/kernel.md` first if you have not. The whole arrangement rests on one rule — **a
kernel-owned file never needs editing by an app** — and everything below follows from it.

## Look before writing

```
bun run kernel:status
```

It prints three things: the installed tag, the incoming one, and what would change. Nothing
is written.

Read the owned list. If it names a file this app has quietly edited, **stop and say so**.
That edit is about to be lost, and lost silently — it is exactly the failure the manifest
exists to prevent, and it is worth a sentence before it happens rather than a bug report
after. `git log -- <path>` says who changed it and why.

## Apply

```
bun run kernel:sync
```

It refuses a dirty tree, which is the point: what it wrote has to be one `git diff` away.
Then:

```
git diff
bun run typecheck
bun run check
```

Read the diff rather than trusting it. An owned file changing shape can break a seeded file
that calls it — that is a seam the kernel got wrong, and it is worth reporting upstream
rather than patching here.

## The seeded report is work

Owned files are written for you. **Seeded ones are not**, and the report is the only signal
they moved: a new token block, a new section in a document, a dependency the kernel gained
or dropped.

The script keeps its clone when there is drift and prints the command:

```
git -C <the clone> diff <installed>..<incoming> -- <path>
```

Go through them one at a time and decide. Some are worth taking whole, some in part, some
not at all — that is what "seeded" means, and it is the reason the script does not guess.
`package.json` in particular: the kernel adding a dependency does not mean this app needs
it, and the kernel dropping one does not mean this app can.

## When an owned file needs to change

Three steps, and skipping the first is the failure this document exists to prevent:

1. Make the change **in the kernel**, with the argument written beside it.
2. Tag the kernel — annotated, `v*`, and the message is the release note.
3. `bun run kernel:sync` here.

The local shortcut works, survives review, and disappears at the next sync. Worse, the
improvement stays local: made in the right place it reaches every app, made here it reaches
this one until Thursday.

If the change is needed because the kernel would otherwise be wrong *for this app
specifically*, that is not a change to an owned file. It is a **missing seam**: the engine
should stay owned and the part that varies should move into `src/config/`. Say so — the
five seams that already exist are listed in `docs/kernel.md` and they all started as
exactly this observation.

## Finish

```
git commit
```

Commit `.kernel-version` with it. It is a fact about this repository, not a scratch file:
two clones that disagree about which kernel they are on will disagree about which files are
safe to edit.

One consequence worth knowing: `scripts/kernel-sync.ts` is owned like anything else, so it
updates itself — and a fix to it only takes effect on the sync *after* the one that pulled
it in.
