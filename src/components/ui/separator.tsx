"use client";

import { Separator as SeparatorPrimitive } from "radix-ui";
import type * as React from "react";

import { cn } from "#/lib/utils.ts";

/**
 * The separator.
 *
 * `--separator` and not `--border`. The latter is `transparent` across the whole
 * project, deliberately: the direction never separates through a line, and the
 * transparent token neutralises in advance the borders of any upstream component
 * nobody will have reviewed.
 *
 * This component is the exception proving the rule, and it is only useful between
 * two groups of rows. Inside a panel a row separates from the previous one with
 * an inset shadow — see the spec table's `.row` template — which avoids one DOM
 * node per gap.
 */
function Separator({
	className,
	orientation = "horizontal",
	decorative = true,
	...props
}: React.ComponentProps<typeof SeparatorPrimitive.Root>) {
	return (
		<SeparatorPrimitive.Root
			data-slot="separator"
			decorative={decorative}
			orientation={orientation}
			className={cn(
				"shrink-0 bg-separator",
				"data-[orientation=horizontal]:h-px data-[orientation=horizontal]:w-full",
				"data-[orientation=vertical]:h-full data-[orientation=vertical]:w-px",
				className,
			)}
			{...props}
		/>
	);
}

export { Separator };
