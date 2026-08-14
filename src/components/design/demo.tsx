import type * as React from "react";

import { Label } from "#/components/ui/label.tsx";
import { cn } from "#/lib/utils.ts";

/**
 * The catalog page primitives.
 *
 * They obey the same rules as the product — the least a page whose only purpose
 * is to judge those rules can do. In particular: **no lines**. The first version
 * framed every preview with an outline, contradicting the direction at the exact
 * spot where it is meant to be read.
 *
 * What separates scaffolding from product is therefore not a frame but a
 * label: annotations wear the kit's own `text-xs font-medium` register, and
 * block titles are the kit's `Label` with their own typography — they belong to
 * what you look at, not to what comments on it.
 *
 * There is deliberately no code block under the previews. The point of the page
 * is to look, not to copy — and a source listing next to a live component is a
 * second copy to maintain, which turns into a lie at the first divergence.
 */

/**
 * The annotation label.
 *
 * It dresses raw text — a token name, a column heading, a specimen's caption —
 * and never a component from the kit. A component carries its own typography;
 * dressing it in this one would amount to building a `<span>` in disguise.
 *
 * shadcn's own register, not a monospace one: `text-xs font-medium` is what the
 * kit's labels (`SidebarGroupLabel`, table heads) use, so the catalog's
 * annotations read in the same voice as the chrome around them. A monospace
 * scaffolding register was tried and dropped: it spread to nine inline copies
 * across the sidebar at four different sizes, and a register nobody applies
 * consistently documents nothing. Monospace survives only for things a reader
 * copies back verbatim — see `Ident` on the technical pages.
 */
export function Caption({ className, ...props }: React.ComponentProps<"span">) {
	return (
		<span
			className={cn("text-xs font-medium text-muted-foreground", className)}
			{...props}
		/>
	);
}

export function Note({ className, ...props }: React.ComponentProps<"p">) {
	return (
		<p
			className={cn(
				"max-w-[64ch] text-[0.84375rem] text-muted-foreground leading-[1.65]",
				"[&_b]:font-medium [&_b]:text-foreground",
				"[&_code]:rounded-[0.25rem] [&_code]:bg-surface [&_code]:px-[0.3em] [&_code]:py-[0.1em]",
				"[&_code]:font-mono [&_code]:text-[0.8em] [&_code]:text-foreground",
				// Several remarks in one footer stay distinct paragraphs. Run together
				// they read as a single argument.
				"[&>span.block+span.block]:mt-3",
				className,
			)}
			{...props}
		/>
	);
}

/**
 * The header of a documented component.
 *
 * `usage` states what the component is for IN THIS PRODUCT. When nothing calls
 * it yet, say so plainly rather than inventing a use: a catalog that suggests
 * everything is wired is more misleading than useful, and "nothing calls it" is
 * a fact about the product that only a catalog is placed to state.
 */
export function Doc({
	id,
	name,
	usage,
	children,
}: {
	id: string;
	name: string;
	usage: React.ReactNode;
	children: React.ReactNode;
}) {
	return (
		<section id={id} className="scroll-mt-10 pt-24 first:pt-0">
			<header className="flex flex-col gap-3">
				<h2 className="font-medium text-[1.75rem] leading-none tracking-[-0.02em]">
					{name}
				</h2>
				<Note>{usage}</Note>
			</header>
			<div className="mt-9 flex flex-col gap-9">{children}</div>
		</section>
	);
}

/**
 * A demo block.
 *
 * Three shapes of preview area, and the choice is not cosmetic:
 *
 * - by default the area is a **card**. It gives controls the background they
 *   will actually sit on in the product — a secondary pill on the canvas is not
 *   judged under the same conditions as one on a card.
 * - `plain` removes the area when the component IS a surface. A card on a card
 *   disappears; on the canvas it stands out exactly as it does in the product.
 *   The absence of a frame is what makes the contrast legible, not an outline
 *   simulating it.
 * - with no children, only the title and the comment remain: a block can
 *   document a decision rather than a rendering, and an empty area would read as
 *   a component that failed to draw.
 */
export function Demo({
	title,
	note,
	footer,
	stack,
	plain,
	className,
	children,
}: {
	title: string;
	note?: React.ReactNode;
	footer?: React.ReactNode;
	stack?: boolean;
	plain?: boolean;
	className?: string;
	children?: React.ReactNode;
}) {
	const id = `demo-${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;

	return (
		<div className="flex flex-col gap-3">
			{/*
			 * The block title is the kit's `Label`, carrying ITS typography.
			 *
			 * The first version overrode it with an uppercase monospace class: the
			 * component was there, but nothing of it survived on screen, which amounts
			 * to building a `<span>` in disguise. The project rule is plain —
			 * `className` serves layout, never a component's typography or colour. A
			 * documentation that dodges that rule on its own page documents nothing.
			 *
			 * Welcome side effect: titles return to sentence case, which
			 * `docs/ux.md` asks for everywhere.
			 */}
			<div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
				<Label id={id}>{title}</Label>
				{note ? (
					<span className="text-[0.8125rem] text-muted-foreground">{note}</span>
				) : null}
			</div>

			{children ? (
				<div
					className={cn(
						plain ? "py-1" : "rounded-lg bg-surface p-7",
						stack ? "flex flex-col gap-4" : "flex flex-wrap items-center gap-4",
						className,
					)}
				>
					{children}
				</div>
			) : null}

			{footer ? <Note>{footer}</Note> : null}
		</div>
	);
}

/**
 * A table of values, and the shape a documentation page falls back to whenever
 * it has more than three of them.
 *
 * A header grid and rows repeating exactly the same columns. That is what
 * separates a table from a board of loose pairs: values read DOWN a column, so
 * they compare. The card grid this replaced on the colour page forced you to hunt
 * each number beside its swatch, which is precisely what a specification must not
 * ask for.
 *
 * `cols` goes through style rather than a class: the template is specific to each
 * table, and Tailwind cannot generate an arbitrary class built at runtime.
 *
 * No lines, here as everywhere: what separates the header from the rows is the
 * label register and a little room, never a rule.
 */
export function SpecTable({
	cols,
	headers,
	children,
}: {
	cols: string;
	headers: string[];
	children: React.ReactNode;
}) {
	return (
		<div className="flex w-full flex-col gap-2">
			<div
				className="grid items-center gap-3 pb-1"
				style={{ gridTemplateColumns: cols }}
			>
				{headers.map((e) => (
					<Caption key={e}>{e}</Caption>
				))}
			</div>
			{children}
		</div>
	);
}

/** A row, on the same template as its headers. */
export function SpecRow({
	cols,
	children,
}: {
	cols: string;
	children: React.ReactNode;
}) {
	return (
		<div
			className="grid items-center gap-3"
			style={{ gridTemplateColumns: cols }}
		>
			{children}
		</div>
	);
}

/**
 * A narrow column, at the product's real width.
 *
 * Whatever `--container-column` says, which `docs/layout.md` settles and the
 * kernel starts at 448 px. A component shown full width in a 900 px area is
 * judged under conditions it will never meet.
 *
 * The token rather than `max-w-md`: they happen to agree at the default, but
 * only the token follows the column when the column moves.
 * The default used to be `max-w-sm` — 384 — which contradicted this comment and
 * forced every caller to fix it by hand.
 *
 * TRAP, and it has already bitten: passing another width through `className`
 * does not work. `tailwind-merge` does not recognise `column` as a value on its
 * `max-w` scale, so it leaves both classes in place and stylesheet order decides,
 * never the caller. For another width, do not use this component.
 */
export function Narrow({ className, ...props }: React.ComponentProps<"div">) {
	return (
		<div
			className={cn("flex w-full max-w-column flex-col gap-3", className)}
			{...props}
		/>
	);
}
