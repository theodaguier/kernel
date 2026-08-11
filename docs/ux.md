# Screens and states

What each screen shows, **all of its named states**, and what each action triggers. The vocabulary is
the one in `CONTEXT.md`; the paths leading to these states are in `docs/userflow.md`.

**This document contains no visual direction** — no palette, no typography, no density. Structure,
states and behaviours on one side; appearance in a separate pass, judged on `/design`. Density and
the column belong to `docs/layout.md`.

It has one job beyond describing screens, and it is the reason it comes before any of them are
built: **it names every state**. `/prototype` renders exactly the states named here, so a state with
no name has no frame, and a frame with no name in this document means one of the two is wrong.
Finding out which is the whole value of keeping them in step.

Every decision in this document should be settled by the time it is written. A question still open
is a question the screen will answer by accident.

`/kernel-docs` writes the screen sections below, from the glossary and the journeys.

---

## <Screen name>

What it is for, in one sentence.

If one element is dominant, say so here and say why. That is structural rather than visual — it is
about which gesture the reader repeats — so it belongs in this document and not in the direction.

### States

Every state gets a name. The name is what the flow board's frame is called, what a test is called,
and what everybody says in a review, so it is worth choosing rather than describing.

| State | What is shown | How it is reached |
|---|---|---|
| | | |

### Actions

| Action | What it triggers | What the reader sees next |
|---|---|---|
| | | |

---

## Cross-cutting

Everything below applies to every screen. It arrives with the kernel already argued, because none of
it depends on what the product is.

### Accessibility

- **Everything is reachable by keyboard.** If the product has a repeated gesture, the mouse must
  never be mandatory between two of them.
- A change the reader did not cause is announced in an `aria-live` region. Without it, a screen
  reader only sees an element changing size.
- `prefers-reduced-motion` removes the decorative animations. Motion that carries information stays:
  progress is not decoration.
- **A state is never carried by colour alone.** Every screen has to read in greyscale.

### Writing the labels

- **No emoji, nowhere.** Not in the labels, not in the messages, not in anything the product
  generates for the reader to send on. They have become the signature of the generated interface,
  and they replace the right word with a symbol to guess.
- **No interpunct `·` as a separator**, anywhere. Three labels strung together with interpuncts are
  three items nobody decided were a list, a sentence or a row. Decide instead: layout when they sit
  side by side, a comma inside a sentence, a list when it is a list, or nothing at all when the
  information did not deserve the line.
- Neutral, direct tone. No exclamations, no laboured congratulations, no "Oops".
- Sentence case throughout, buttons included.
- An error message says **what to do**, not what failed. "Try again" beats "Error 500".
- Action labels are bare imperative verbs: *Save*, *Skip*, *Submit*, *Try again*. Not "To save", not
  "Saving" — the imperative is the only English form that reads as a button.
- **One word per fact, everywhere it appears.** If a thing is *found* in one place it is *found* in
  all of them; a synonym in any one makes a reader wonder what changed. Where two words are genuinely
  needed, split them by meaning and write the split down here — that is what stops a third from
  appearing.
- One spelling per number. A count written `#142` on screen and `no. 142` elsewhere is one number
  under two spellings.

### What is never displayed

If the product holds something the reader must not see before a certain moment, name it here and
make the rule absolute. A rule with an exception is a rule somebody will find the exception to.

The check belongs in the network tab rather than the eye: a value absent from the screen and present
in the payload is not absent.

<!-- a seeded change, to prove it is reported and not written -->
