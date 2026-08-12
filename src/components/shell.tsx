import type * as React from "react";

import { cn } from "#/lib/utils.ts";
import { BUILD } from "#/lib/version.ts";

/**
 * The product's column.
 *
 * Every screen has exactly the same envelope, and in the product this was
 * extracted from it had been copied into all four of them. A layout duplicated
 * four times does not drift all at once: it drifts one screen at a time, the day
 * someone adjusts a gutter where they happen to be working without knowing three
 * other files say the same thing.
 *
 * Three levels, each with one job, because the third one was doing all three and
 * could not take a background without the background filling the viewport:
 *
 * 1. the **plane** — viewport height, and the `@container` the width is read from
 * 2. the **column** — the max width, and the vertical centring
 * 3. the **card** — the gap between blocks, and the surface at desktop
 *
 * `min-h-svh` and not `min-h-screen`: on mobile, `vh` is measured with the address
 * bar retracted, which makes the column overflow by a hundred-odd pixels for as
 * long as the bar is deployed — that is, on arrival at the page, exactly when the
 * listen button has to be visible without scrolling.
 *
 * `justify-center` only centres if room is left. As soon as the content exceeds
 * the available height, the column starts from the top and scrolls normally:
 * nothing is ever cut off out of reach. It stays on the column and not on the
 * card, which is what keeps that guarantee.
 *
 * **Whether it centres at all is the `align` prop**, and a product made of lists
 * wants `top` on every screen. The argument is beside the prop.
 *
 * The root gap is set through `className` — a screen with two blocks and a screen
 * with six do not want the same one — and lands on the card, the element that
 * actually holds the blocks.
 */
export function Shell({
	wide = false,
	fill = false,
	bare = false,
	align = "center",
	className,
	children,
	...props
}: {
	/**
	 * Where the content sits when there is room left over.
	 *
	 * **`center` is the default because it is what the kernel has always done**,
	 * and changing a default re-lays out every app already built on this at their
	 * next sync. It is right for the product this was extracted from: a short
	 * screen with one action, where the action wants to be under the thumb rather
	 * than at the top of a tall empty page.
	 *
	 * It is wrong for a product made of lists. A library, a feed, a settings page
	 * — anything that scrolls — reads from the top, and centring it puts a heading
	 * halfway down the viewport with emptiness above it that says nothing. That is
	 * not a taste question: with `center`, a screen's position on the page depends
	 * on how much content it happens to have, so the same heading lands somewhere
	 * different on every screen and nothing lines up between them.
	 *
	 * So: **`top` for a screen that scrolls, `center` for a screen that does
	 * not.** A product where every screen scrolls should pass `top` everywhere and
	 * say so once in its `docs/layout.md`, rather than deciding it per screen.
	 */
	align?: "center" | "top";
	/**
	 * The screen has a second thing to show, and takes a second column past
	 * 896 px. **Which screens, and there should be very few, is a decision
	 * `docs/layout.md` owns.**
	 *
	 * It owns it because the question keeps coming back and the failure mode is
	 * always the same: a screen looks like it wants a second column long before it
	 * has enough to fill one, and what you get is one full column and one empty,
	 * with the two primary actions landing at different heights.
	 *
	 * Keep that document and this prop in step. A comment here that contradicts it
	 * is worse than no comment: it gets read as permission.
	 *
	 * A prop and not a class, because it is a product decision about the screen
	 * and not a detail of its styling — a `md:max-w-…` slipped in at a call site
	 * would answer that question somewhere the document cannot see.
	 */
	wide?: boolean;
	/**
	 * Fills its parent instead of the viewport.
	 *
	 * The one thing the flow board asks of the product. `min-h-svh` measures the
	 * BROWSER viewport, which inside a 812 px frame means whatever the window
	 * happens to be — and the frame would overflow on a tall screen.
	 */
	fill?: boolean;
	/**
	 * The screen brings its own surfaces, so the shell must not draw one around
	 * them.
	 *
	 * A home screen whose heading sits on the plane and whose sections are each a
	 * card of its own is the usual case. Wrapped in the shell's card as well, it
	 * reads as cards inside a card — the shell's surface and the section's become
	 * two boxes a gutter apart saying the same thing.
	 *
	 * Everything above this level is unchanged and that is the point of the prop:
	 * the plane, the column, the cap and the centring are the shell's business on
	 * every screen. Only the surface is in dispute.
	 */
	bare?: boolean;
} & React.ComponentProps<"main">) {
	return (
		/**
		 * The container the second layout is measured against.
		 *
		 * A CONTAINER query, not a media query, and the difference is not academic.
		 * `docs/layout.md` makes an `md:` in product code a signal, and it stays
		 * one: a media query asks how wide the DEVICE is, which is the wrong
		 * question here and the wrong answer on the flow board — a 375 px frame
		 * sitting in a 1440 px window would render the desktop layout, and the
		 * board would show a product that does not exist.
		 *
		 * A container query asks how much room this column actually has. The board
		 * gets the right answer for free, and so does anyone with a narrow window
		 * on a wide screen.
		 */
		<div
			className={cn(
				"@container flex w-full flex-col",
				fill ? "h-full min-h-0" : "min-h-svh",
				/**
				 * What the platform keeps, and the column never gets.
				 *
				 * Three sources, one rule. On the flow board's native frame,
				 * `--safe-top` and `--safe-bottom` are set by `device.tsx` to what
				 * `useSafeAreaInsets()` returns on the device being framed. In a
				 * standalone PWA, the variables are unset and `env()` answers with the
				 * real thing. In ordinary Safari both are zero, which is also correct:
				 * the browser's own chrome already sits outside the page.
				 *
				 * On the plane rather than on the card, because it is the viewport that
				 * is short and not the content. The footer below is inside it too — a
				 * build string under the home indicator is a build string nobody reads.
				 */
				"pt-[var(--safe-top,env(safe-area-inset-top,0px))]",
				"pb-[var(--safe-bottom,env(safe-area-inset-bottom,0px))]",
			)}
		>
			<main
				className={cn(
					"mx-auto flex w-full flex-1 flex-col p-gutter",
					// `justify-center` only centres if room is left; past that the column
					// starts from the top and scrolls either way. `top` is the same
					// behaviour with the "if room is left" case decided the other way.
					align === "center" ? "justify-center" : "justify-start",
					// `@wide` and `max-w-wide` are the SAME token read twice: Tailwind
					// derives both the container-query breakpoint and the width utility
					// from `--container-wide`, so the layout can never switch at a width
					// it does not then take.
					wide ? "max-w-column @wide:max-w-wide" : "max-w-column",
					// Past the breakpoint the gutter moves INSIDE, onto the card, so the
					// content keeps its 400 px either way: 896 − 48 of gutter − 32 of gap,
					// halved, is 408. The two-columns-of-448 claim only holds if the
					// padding is counted once.
					//
					// With no card there is nothing to move it onto, so a bare screen
					// keeps its gutter at every width.
					!bare && "@wide:p-0",
				)}
				{...props}
			>
				{/**
				 * The card, and only past the breakpoint.
				 *
				 * On a phone the screen IS the card: it runs edge to edge, and drawing a
				 * second edge 24 px inside the first says nothing. At 1440 px the same
				 * column has no edge at all, and that was the whole complaint — text
				 * adrift in the middle of a plane, with a quarter of the width empty on
				 * either side and nothing saying the emptiness was meant.
				 *
				 * A surface is what the direction has for this. `--surface` is declared
				 * in `styles.css` as "the card" and had no consumer in the product; the
				 * separation is a step of lightness, which is how this system separates
				 * everything — never a line, and never the one shadow, which belongs to
				 * layers that float above content rather than sit in it.
				 *
				 * Absent on a `bare` screen, which draws its own — see the prop.
				 */}
				<div
					className={cn(
						"flex flex-col gap-6",
						!bare && "@wide:rounded-lg @wide:bg-surface @wide:p-gutter",
						className,
					)}
				>
					{children}
				</div>
			</main>

			{/**
			 * The build, at the foot of the page and of every page.
			 *
			 * A sibling of `main` and not a child of it, which is the only arrangement
			 * that puts it where it claims to be. Inside the column it rode the
			 * vertical centring and came to rest in the MIDDLE of the plane on a tall
			 * window: written as a footer, rendered as a last paragraph. Out here it is
			 * the final flex child of a `min-h-svh` plane, so it sits on the fold when
			 * the screen is short of content and at the true bottom of the document
			 * when the content overflows. `main` keeps `flex-1`, so the centring above
			 * is measured on what is left rather than fighting this.
			 *
			 * Absent from a `fill` shell, which is a frame on the prototype board:
			 * twenty-odd frames each stamping the same version turns a fact about the
			 * page into wallpaper.
			 *
			 * The wordmark is NOT repeated. Wherever the home screen already sets the
			 * app's name at a size you cannot miss, repeating it in a footer is
			 * furniture; a bare version is the convention and the smaller thing to read.
			 */}
			{!fill && (
				<footer
					className={cn(
						"mx-auto w-full p-gutter pt-0",
						wide ? "max-w-column @wide:max-w-wide" : "max-w-column",
						// Aligned on the card past the breakpoint, exactly as `main` is —
						// the gutter moves inside, and the footer follows it.
						!bare && "@wide:px-0",
					)}
				>
					<p data-numeric className="text-[0.75rem] text-muted-foreground/60">
						{BUILD.version}
					</p>
				</footer>
			)}
		</div>
	);
}
