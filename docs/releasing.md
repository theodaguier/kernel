# Cutting a release

The version scheme, and everything that derives from a tag, is in `docs/stack.md` under
"Versioning". This is the other half: when a tag is worth posing, and what to write in it.

---

## A release ships nothing

Production is deployed from every push to `main`. By the time a tag exists, the code it names has
been serving readers for hours or days. **A tag does not ship a build; it names one that already
shipped.**

That single fact decides the rest of this document. It means a release cannot be prepared, because
there is nothing left to prepare. It means the note cannot be written in the future tense. It means
there is no release candidate, no freeze and no train — and it means the note is the only thing a
release actually produces, so it is the only thing worth being careful about.

It also means a release is a decision and never a chore. Nothing forces one. You pose a tag when the
product has crossed a line you would describe to someone out loud: anonymous games now survive a
sign-in, the first tier is audible on Safari. If that sentence does not come, there is no release to
cut, and a tag posed to mark the passage of time names a milestone nobody reached.

## The message is the release note

Pushing a tag matching `v[0-9]*` runs `.github/workflows/release.yml`, which reads the annotated
tag's message and publishes it as the GitHub Release. The subject line becomes the title, the body
becomes the body, and one link to the compare view is appended under a rule.

There is no `CHANGELOG.md`, no generated changelog and no conventional-commit tooling. Those produce
a list of commits, and the list of commits already exists, is exhaustive and is never wrong: it is
the compare view the workflow links to. A note is worth writing only where it says something the
diff cannot.

## The shape

```
<subject: one line, a sentence, no full stop, no version number>

<one paragraph per change a reader would notice, one line each>

<optionally, one closing paragraph for what a reader will not notice>
```

**The subject is a statement, not an imperative.** A commit message is imperative because it
instructs the tree: apply this. A tag is applied to nothing. It names a state that already exists, so
the present indicative is the honest mood. *Anonymous games survive a sign-in*, not *Make anonymous
games survive a sign-in*.

**It does not repeat the version.** GitHub prints the tag beside the title on its own. A title of
`v0.3.0` gives you the version twice and the content zero times. The workflow refuses a subject
containing the tag name.

**The body says what changed for a reader.** Not what was refactored, not which files moved, not how
many commits it took. If a change cannot be stated in terms of what a reader can now do, or can no
longer suffer, ask whether it belonged in a release at all.

**Changes with no player-visible effect get one closing paragraph, or nothing.** The test is whether
a future reader needs it: a schema migration, a dependency that has to stay pinned, a test that
exists because of the bug named two paragraphs above. That last one earns its line precisely because
it says why the fix will hold. A refactor does not. There is no section for these, because a section
has to be filled.

**No headings.** `git tag` cleans the message with `strip`, which deletes comment lines, so a body
line beginning `# What changed` is removed by git before the tag object is written and you find out
on the release page. The note is short prose and does not want headings anyway, but that is the
reason it cannot have them.

**Do not hard-wrap the body.** One paragraph per line, blank line between. A release body renders
with markdown line breaks, so a paragraph wrapped at 72 columns comes out as a ragged column of
broken lines. Unwrapped reads correctly in a terminal too, because the terminal wraps it. The
subject stays under 72, because that one really is read as a line, by `git tag -n1` and
`git log --decorate`.

The writing rules in `docs/ux.md` apply here in full: English, sentence case, neutral tone, no emoji.
The interpunct is banned by `CLAUDE.md` and the workflow rejects it. Domain words are the ones in
`CONTEXT.md` and never synonyms —
`breakdown`, `catalogue`.

## Two examples

Both are real notes from the product this kernel was extracted from — a music game — kept
because an invented example is always flabbier than one somebody actually had to write. Read
them for the shape and the register, not for the vocabulary: yours comes from `CONTEXT.md`.

A feature release:

```
Anonymous games survive a sign-in, and training keeps a history

A player who has been playing without an account no longer loses anything by signing in with Google. The games played anonymously, the dailies already finished and the streak they add up to move onto the Google account the moment it is linked. Before this, signing in created a second player and left the first one unreachable, with no way back to it and nothing on screen to say so.

Training now has a history of its own on the account screen, beside the daily's. It counts the one thing the domain measures, the attempt a game finished on, and it is shown unnamed and unranked: training is drawn per player, so there is nobody it could be compared to.

The merge is one-way and it drops things, deliberately. Linking a Google account that has already played its own dailies keeps that account's games; the anonymous games it cannot place are discarded rather than merged onto a date that already has a result. One daily per reader per day is an invariant, and an invariant wins against a convenience.
```

A fix release:

```
The first tier is audible again on Safari

A snippet is cut at a frame boundary, and on Safari the 0.8 second tier was being handed to a decoder that spent most of it starting up. The shortest tier was the one least likely to be heard at all, so a player who skipped it was skipping nothing. The snippet is now decoded before the listen button reports itself ready, which costs a moment on the first listen of a game and nothing on the five after it.

Nothing about the tiers themselves changed, and a game in progress is unaffected.

Underneath, test:rules gained a case on the byte length of the first tier. It is invisible to a player and it is written down here anyway, because the fix above is only as durable as the test under it, and the next person to change the byte arithmetic will meet the test rather than the bug.
```

## Writing it

Read the range before writing a word:

```
git fetch origin
open "https://github.com/<owner>/<repo>/compare/v0.2.0...main"
```

Written from memory, a note names the two changes you remember and quietly claims the eight you
forgot were not worth mentioning. The workflow prints the note next to the commits it covers in the
job summary, which is where a paragraph naming something nobody built shows up — but it prints it
after publishing, so the compare view is the moment that matters.

## The command

By hand, in the editor:

```
git tag -a v0.3.0
git push origin v0.3.0
```

From a script or an agent, with a quoted heredoc:

```
git tag -a v0.3.0 -F - <<'NOTE'
Anonymous games survive a sign-in, and training keeps a history

A player who has been playing without an account no longer loses anything…
NOTE
```

**Never `-m`.** Two reasons, and the second is the one that bites. Repeated `-m` flags are paragraphs
you cannot see next to each other while writing, which is how `v0.1.0` ended up a single line. And
inside double quotes a backtick is command substitution, so a note mentioning `dailyPuzzle` runs
`dailyPuzzle`. A quoted heredoc suppresses every expansion; the editor never had the problem.

**`git push origin v0.3.0`, not `git push --tags`.** One tag, chosen. `--tags` pushes every local
tag, and the workflow publishes anything shaped `v[0-9]*` — including the one you posed last month
to test something.

## What the workflow refuses

It publishes nothing and fails loudly when:

- the tag is lightweight. `%(contents)` on a lightweight tag returns the *commit* message, which
  would read plausibly and describe one commit out of however many;
- the message is empty, or is a subject with no body. A release cannot ship undescribed;
- the subject is not followed by a blank line, or spans several lines;
- the subject names the version, or runs past 100 characters;
- the message contains an interpunct or an emoji;
- the tagged commit is not on `main`, so nothing ever deployed it;
- production reports a build that does not contain the tagged commit. It waits five minutes first,
  because a tag pushed in the same breath as its commit can outrun the deploy.

The last one asks the honest question rather than the strict one. Not *is production exactly this
tag* — for a continuously deployed product it never is for long, and it is already past it — but
*does what production is running contain what this tag names*. An unstamped production warns instead
of failing: `convex/version.ts` calls `unstamped` a real state and not an error, and a guard that
contradicts the doctrine it guards is worse than none.

Re-running the workflow on a tag that already has a release updates it rather than colliding, so a
failed deployment check is recoverable with a re-run and no force-pushed tag.
`workflow_dispatch` takes a `skip_deployment_check` input for the case where the check is wrong and
you know why.

## v0.1.0

The first tag is in French and it is a single line:

```
Première version étiquetée: jeu jouable, daily et entraînement, comptes Google.
```

It stays exactly as it is. It was written when the product was in French, and a tag is the one kind
of record whose whole value is that it was made at the time — rewriting it would give a false
genealogy, for the same reason `docs/stack.md` reproduces the TanStack CLI command with the
`--package-manager pnpm` the project no longer uses.

The workflow would refuse it, correctly, on the subject-with-no-body rule. Its GitHub Release is
therefore created by hand, once, with `--latest=false` so that backfilling it does not take the
badge from a later release:

```
gh release create v0.1.0 --title "First tagged version, in French" --latest=false --notes-file - <<'NOTE'
Première version étiquetée: jeu jouable, daily et entraînement, comptes Google.

That line is the tag message, and it is the only French release note there will be. It was written when the interface still shipped in French, and it is kept rather than translated: a tag records what was true on the day it was posed. Everything after it, the interface included, is in English.

It is also the only release note not published by the workflow. It is one line, so the checks in .github/workflows/release.yml refuse it, and the right answer is to let it be the exception rather than to soften the rule for every release after it.
NOTE
```

Everything from `v0.2.0` onwards is written under the rules above. And the next tag is `v0.2.0` and
not `v1.0.0`: nothing about a release process is a reason to leave `0.x`, and `0.x` is what lets the
daily's shape keep changing without the ceremony a `1.0` would import.
