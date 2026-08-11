# Architecture decision records

One file per decision that was hard to make and would be expensive to unmake.

`docs/agents/domain.md` points here, and until now the directory did not exist — which is
its own small lesson: a document that refers to a place nobody created is read as an
instruction nobody follows.

## What belongs here, and what does not

Most of what this project decides is already written **beside the thing it decides**, and
that is deliberate: `CONTEXT.md` holds the invariants, `docs/ux.md` the screens,
`docs/layout.md` the density, `docs/stack.md` the traps, and a comment beside a constant
holds the reason for its value. None of those become ADRs.

An ADR is for the decision that has **no such place** — one that cuts across the whole
system, or that was taken between two options where the loser deserves to stay recorded.
The test: could a reader six months from now reasonably propose the alternative, and would
you have to reconstruct the argument from scratch? Then write it down.

If the decision has an obvious home in one of the documents above, it goes there. A record
duplicated in two places is a record that will disagree with itself.

## Shape

`NNNN-a-short-title.md`, numbered in sequence, never renumbered.

```markdown
# 0001 — <the decision, as a statement>

**Status** accepted | superseded by 0007
**Date** YYYY-MM-DD

## Context
What was true that forced a choice.

## Decision
What was chosen, in the present tense.

## Consequences
What this costs, including what it now makes hard. This section is the one that
earns the file — a record listing only benefits is an advertisement.

## Rejected
The alternatives, and the specific reason each lost. Not "it was worse".
```

Superseding a record does not mean deleting it. Mark it superseded, name the record that
replaces it, and leave it in place: the reason a decision was reversed is worth as much as
the reason it was taken.
