import { WarningCircle } from "@phosphor-icons/react/ssr";
import type * as React from "react";

import { cn } from "#/lib/utils.ts";

/**
 * The one-line error, under the control that failed.
 *
 * It existed three times — home, game and sign-in each carried the same
 * `<p role="alert" className="text-destructive text-sm">` — and three copies of a
 * treatment drift one screen at a time, the day someone adjusts the one they
 * happen to be looking at.
 *
 * **The icon is not decoration.** `docs/ux.md` rules that no state is carried by
 * colour alone, and the catalog's `Alert` already obeys it; these three lines did
 * not. Red text on its own says nothing in greyscale, nothing to a reader who
 * cannot separate red from grey, and nothing at all once the line is read aloud.
 *
 * It stays ONE LINE rather than becoming the kit's `Alert`. What lands here is a
 * sentence saying what to do after a failed action — "Try again" — and a titled
 * block on its own surface would give a recoverable hiccup the weight of a wall.
 * `Alert` is for the audio error, which has more to say and says it inside the
 * game.
 */
export function ErrorNote({
	children,
	className,
	...props
}: React.ComponentProps<"p">) {
	return (
		// `role="alert"` announces it the moment it appears, which is the entire
		// point: it arrives after the player pressed something.
		<p
			role="alert"
			className={cn(
				"flex items-start gap-2 text-destructive text-sm",
				className,
			)}
			{...props}
		>
			{/* `mt-0.5` optically centres a 16 px glyph on a 20 px first line. Without
			    it the icon rides high and the pair reads as two things. */}
			<WarningCircle weight="fill" className="mt-0.5 size-4 shrink-0" />
			<span>{children}</span>
		</p>
	);
}
