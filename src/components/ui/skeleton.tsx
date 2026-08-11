import type * as React from "react";

import { cn } from "#/lib/utils.ts";

/**
 * The loading skeleton — and it does not pulse.
 *
 * The upstream version sets `animate-pulse`. The direction goes without it for a
 * reason that is not taste: what bothers during a load is not the absence of
 * movement, it is the content shifting on arrival. A skeleton placed at the final
 * height of what it replaces removes the shift; a pulse only pulls the eye toward
 * what is not there yet.
 *
 * Corollary for callers: give an explicit height, the real content's. A skeleton
 * with no height is worth nothing.
 */
function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
	return (
		<div
			data-slot="skeleton"
			className={cn("rounded-sm bg-surface-raised", className)}
			{...props}
		/>
	);
}

export { Skeleton };
