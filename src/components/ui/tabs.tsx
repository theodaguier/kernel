import { cva, type VariantProps } from "class-variance-authority";
import { Tabs as TabsPrimitive } from "radix-ui";
import type * as React from "react";

import { cn } from "#/lib/utils.ts";

/**
 * The tabs.
 *
 * The upstream file was the one the token bridge damaged most, for an instructive
 * reason: its active tab painted itself on the canvas, then in dark theme on the
 * field token. Both assume shadcn's model, where the canvas is the LIGHTEST
 * surface and the field token is a tint. Here the canvas is the furthest from the
 * foreground, and the field token is `transparent` — so the active tab was darker
 * than its track, then outright invisible.
 *
 * The direction's rule reads back on its own: a selected element moves one step
 * away from its track, and the track moves one step away from the canvas. Hence
 * the `background` → `surface-raised` → `control` scale, valid in both themes
 * since each reads it in its own direction.
 */
function Tabs({
	className,
	orientation = "horizontal",
	...props
}: React.ComponentProps<typeof TabsPrimitive.Root>) {
	return (
		<TabsPrimitive.Root
			data-slot="tabs"
			data-orientation={orientation}
			orientation={orientation}
			className={cn(
				"group/tabs flex gap-3 data-[orientation=horizontal]:flex-col",
				className,
			)}
			{...props}
		/>
	);
}

const tabsListVariants = cva(
	[
		"group/tabs-list inline-flex w-fit items-center justify-center",
		"text-muted-foreground",
		"group-data-[orientation=vertical]/tabs:h-fit group-data-[orientation=vertical]/tabs:flex-col",
	],
	{
		variants: {
			variant: {
				// The track is a pill, like every grouped control in the product.
				default: "gap-0.5 rounded-full bg-surface-raised p-[3px]",
				// No track: the active tab announces itself with a line under it, and
				// this is the one place in the product where a line carries meaning.
				line: "gap-1 rounded-none bg-transparent",
			},
		},
		defaultVariants: {
			variant: "default",
		},
	},
);

function TabsList({
	className,
	variant = "default",
	...props
}: React.ComponentProps<typeof TabsPrimitive.List> &
	VariantProps<typeof tabsListVariants>) {
	return (
		<TabsPrimitive.List
			data-slot="tabs-list"
			data-variant={variant}
			className={cn(tabsListVariants({ variant }), className)}
			{...props}
		/>
	);
}

function TabsTrigger({
	className,
	...props
}: React.ComponentProps<typeof TabsPrimitive.Trigger>) {
	return (
		<TabsPrimitive.Trigger
			data-slot="tabs-trigger"
			className={cn(
				"relative inline-flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap",
				"px-4 py-2 font-medium text-[0.875rem]",
				"transition-all",
				"group-data-[orientation=vertical]/tabs:w-full group-data-[orientation=vertical]/tabs:justify-start",
				"hover:text-foreground",
				"disabled:pointer-events-none disabled:text-disabled-fg",
				"[&_svg]:pointer-events-none [&_svg]:shrink-0",

				// Filled variant: the selected pill moves up one step.
				"group-data-[variant=default]/tabs-list:rounded-full",
				"group-data-[variant=default]/tabs-list:data-[state=active]:bg-control",
				"group-data-[variant=default]/tabs-list:data-[state=active]:text-foreground",

				// Underlined variant. The line is `foreground` and not `separator`: it
				// separates nothing, it points.
				"group-data-[variant=line]/tabs-list:px-1 group-data-[variant=line]/tabs-list:pb-2.5",
				"group-data-[variant=line]/tabs-list:data-[state=active]:text-foreground",
				"after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:rounded-[var(--radius-tick)]",
				"after:bg-foreground after:opacity-0 after:transition-opacity",
				"group-data-[variant=line]/tabs-list:data-[state=active]:after:opacity-100",
				className,
			)}
			{...props}
		/>
	);
}

function TabsContent({
	className,
	...props
}: React.ComponentProps<typeof TabsPrimitive.Content>) {
	return (
		<TabsPrimitive.Content
			data-slot="tabs-content"
			className={cn("flex-1 outline-none", className)}
			{...props}
		/>
	);
}

export { Tabs, TabsList, TabsTrigger, TabsContent, tabsListVariants };
