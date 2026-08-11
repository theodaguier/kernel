# User journeys

The paths a reader takes, and the behaviour decided for each. The vocabulary is the one in
`CONTEXT.md`. The screens and their states are in `docs/ux.md`; this document says **where you go
through**, not what it looks like.

Two of its properties are what make it worth writing before any screen:

- **The connectors on `/prototype` are these journeys and only these.** A transition on the board
  that no journey describes means one of the two documents is wrong.
- **The edge cases are decided here, once.** An edge case not written down gets decided by whoever
  is in the file that day, differently each time, and nobody finds out until two of those answers
  meet.

`/kernel-docs` writes the sections below.

---

## The rule the journeys rest on

State an invariant that holds across every path, if the product has one, and say what it buys.

The product this kernel came from had exactly one — **a game's state lives on the server**, so no
journey depended on what the browser remembered — and it is what made most of its edge cases
harmless rather than handled. One sentence at the top of this document is worth more than nine
defensive branches further down.

---

## F1 — <first journey>

```
<where it starts>  →  <where it lands>
```

The prose under the diagram is where the decisions go. What is created and when, what the reader
notices, what they do not. Numbered `F<n>` because journeys get referred to by number in reviews,
in tests and on the board.

---

## Edge cases

The paths nobody designs and everybody eventually takes. Numbered `C<n>`, same reason.

Each gets a decided behaviour, not a description of the problem. "The reader reloads mid-action" is
a situation; "the action is idempotent and the reload shows the same state" is a decision.

| | Case | Decided behaviour |
|---|---|---|
| C1 | | |

The ones worth going looking for, because they recur in every product: two of the same action fired
at once, a reload in the middle of one, the same account in two tabs, a session that expires between
opening a screen and acting on it, a resource that disappears while somebody holds a link to it.

---

## What these journeys guarantee

The short list a reviewer can check a change against. Written as guarantees rather than as features,
because that is the form a regression breaks visibly.
