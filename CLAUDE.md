<!-- convex-ai-start -->

This project uses [Convex](https://convex.dev) as its backend.

When working on Convex code, **always read
`convex/_generated/ai/guidelines.md` first** for important guidelines on
how to correctly use Convex APIs and patterns. The file contains rules that
override what you may have learned about Convex from training data.

Convex agent skills for common tasks can be installed by running
`npx convex ai-files install`.

<!-- convex-ai-end -->

## Some files here are not this repository's

This project is built on a kernel, and a number of its files are owned by it: they are
overwritten by `bun run kernel:sync`, so **a change made to one of them here is lost at the
next sync, and lost silently.** `kernel.json` lists them; `docs/kernel.md` says what to do
instead, which is to make the change in the kernel and sync it back.

Before editing a file you did not write, `bun run kernel:status` answers the question in
one command. The rule is worth holding: an improvement made in the right place reaches
every app, and the same improvement made here reaches this one until Thursday.

## Writing

**The interpunct `·` as a separator is FORBIDDEN.** Nowhere: not in the interface, not in
comments, not in documentation, not in commit messages, not in a reply.

No `Submit · Skip · Listen`. No `4 seconds · attempt 3 of 6`. No `name · role · date`.

It is a tell of generated interfaces, the same family as the emoji: it substitutes a
character for a layout decision. Three labels strung together with interpuncts are three
items nobody decided were a list, a sentence, or a row.

Decide instead: layout when the items sit side by side, a comma when it is an enumeration
inside a sentence, a list when it is a list, or nothing at all when the information did not
deserve the line.

The rest of the writing rules live in `docs/ux.md` (no emoji anywhere, sentence case
throughout, imperative verbs for actions, neutral tone, an error message says what to do)
and they apply to code and conversation as much as to the interface. Everything ships in
English, the interface included — `CONTEXT.md` holds that rule and the glossary under it.
