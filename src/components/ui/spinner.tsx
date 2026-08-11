import { CircleNotch } from "@phosphor-icons/react/ssr";
import type * as React from "react";

import { cn } from "#/lib/utils.ts";

/**
 * The activity indicator.
 *
 * To be used sparingly. `docs/ux.md` is explicit about the listen button: while
 * loading it stays disabled, with no spinner that moves anything, and
 * keeps its size and its position. An indicator appearing inside a control shifts
 * its content, which is exactly what we are trying to avoid.
 *
 * Its place is elsewhere: in a notification, or next to a label whose width does
 * not move.
 *
 * `bold` and not `fill`, and this is the nuance in the "Phosphor at fill weight"
 * rule: that rule holds for PICTOGRAMS, where filling removes the question of
 * stroke weight. A glyph that is only a mark has no solid version — Phosphor
 * manufactures one by enclosing it in a shape. `CircleNotch` at `fill` becomes a
 * hollowed disc, that is a ring 12.5% of the diameter thick; `X` and `Check`
 * become rounded squares. For those three, `bold` gives the expected path.
 */
function Spinner({ className, ...props }: React.ComponentProps<"svg">) {
	return (
		<CircleNotch
			weight="bold"
			role="status"
			aria-label="Loading"
			className={cn("size-[15px] animate-spin", className)}
			{...props}
		/>
	);
}

export { Spinner };
