---
name: kernel-direction
description: "Stage 2 of 5. Write this app's visual direction into the token layer in src/styles.css — the four blocks, in OKLCH, both themes, each value with its argument beside it. Run after /kernel-new and before /kernel-docs."
---

# Stage 2 — the direction

**This is the checkpoint that matters most.** A design system generated in one pass and
never looked at is exactly how a product ends up looking generated. The stage ends by
sending you to a page and waiting.

## Refuse to run if

- `src/app.config.ts` still says `App`. Run `/kernel-new` first — a direction chosen
  without a domain is a mood board.

## What you are writing into

`src/styles.css`, four blocks in a fixed order, and the order is load-bearing:

| block | what it holds |
|---|---|
| `@custom-variant dark` / `light` | the two variants, keyed on `data-theme` |
| `:root` | the default theme's values |
| `:root[data-theme='…']` | the other theme, **mirroring the first key for key** |
| `@theme inline` | the Tailwind utilities, plus the aliases shadcn expects |

Read the file before writing to it. It arrives with a working achromatic direction and the
argument for every value that had one, and those arguments are the thing to preserve or
replace — never to delete silently.

**Adding a token means touching three blocks**: the value in the default theme, its
counterpart in the other, and the alias in `@theme inline`. A token declared in one theme
and forgotten in the other does not fail loudly. It just stops changing.

## Interview

1. **Dark first or light first?** Not "does it have both" — both is not optional. Which one
   is the default, meaning which one arrives with the first byte of HTML and needs no
   attribute. Get this wrong and readers see a flash of the wrong theme before hydration.
2. **How much colour?** Three real answers: achromatic with one accent, achromatic with
   none, or a hue that carries the brand. Push back on "a few colours" — every hue in the
   palette is a decision somebody will apply.
3. **What separates things?** Lightness, or lines. The kernel arrives committed to
   lightness — `--border: transparent` plus a `*` rule that neutralises any border a
   shadcn component brings in. Keeping that is a choice; so is undoing it, and undoing it
   means undoing the net too.
4. **How round?** One radius, with sm/md/lg derived from it. The scale is three steps and
   `xl` deliberately falls back to `lg`.
5. **How dense?** The control height and the gutter. These are `docs/layout.md`'s and stage
   3 writes them down; ask now because they change how the tokens are judged.

## Rules that are not negotiable

- **OKLCH, always.** A neutral written in hex or hsl lands with chroma nobody asked for —
  shadcn's own `zinc` leans blue at hue 285, which is why the kernel replaced it.
- **APCA, not WCAG 2.** WCAG 2 systematically overestimates contrast on dark backgrounds,
  which is precisely the trap of a dark-first theme. Target Lc 60 for short text. Where a
  value lands below it, write the measurement and the reason beside it — the kernel does
  exactly that for `--danger`.
- **The palette fills, it does not write.** An icon, a bar, a ring, a background. Never a
  label. Meaning travels through the word and colour only doubles it. State the exception
  if you make one, and measure it.
- **Two font weights, 400 and 500.** `font-bold` is a bug rather than a taste question: it
  asks for a face the page does not have and the engine answers by smearing the 500.
- **No font file.** The kernel ships a system stack. If a licensed face is wanted, say
  where it goes and what has to be added to `.gitignore`, and do not download anything.
- **Every value that had a reason keeps it, in a comment beside it.** A token with no
  argument is a token the next person changes to taste.

## Then stop

```
bun run dev
```

Say plainly:

> Open `/design?c=colors` and `/design?c=typography`, **and switch themes on both**. The
> switch is in the sidebar footer.
>
> The page renders the product's real tokens, not a catalogue palette of its own — that is
> the point of it. What you see there is what ships.
>
> Nothing else runs until the direction is right. Tell me what to change, or run
> `/kernel-docs`.

Do not run stage 3. Do not offer to. If asked to "just continue", say that this is the one
stage whose output cannot be judged from a diff.
