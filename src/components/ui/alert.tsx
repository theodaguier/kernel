import { cva, type VariantProps } from "class-variance-authority";
import type * as React from "react";

import { cn } from "#/lib/utils.ts";

/**
 * The information or error callout.
 *
 * No border, and on `--surface-raised` rather than `--surface`: it is a block
 * nested inside a card, so it has to recess against it.
 *
 * `docs/ux.md` sets the tone of the content, not this file: an error message says
 * what to do, not what failed. On the game screen, the audio error has to spell
 * out that no attempt was consumed — it must be said, not left to be guessed.
 *
 * The `destructive` variant only colours the title. Meaning never rests on colour
 * alone: the icon and the text carry it too.
 */
const alertVariants = cva(
	[
		"relative grid w-full grid-cols-[0_1fr] items-start gap-y-1 rounded-md px-4 py-3.5",
		"text-[0.84375rem] leading-relaxed",
		"has-[>svg]:grid-cols-[1.125rem_1fr] has-[>svg]:gap-x-2.5",
		"[&>svg]:size-[15px] [&>svg]:translate-y-0.5",
	],
	{
		variants: {
			variant: {
				default:
					"bg-surface-raised text-foreground [&>svg]:text-muted-foreground",
				destructive: "bg-surface-raised text-danger [&>svg]:text-danger",
			},
		},
		defaultVariants: {
			variant: "default",
		},
	},
);

function Alert({
	className,
	variant,
	...props
}: React.ComponentProps<"div"> & VariantProps<typeof alertVariants>) {
	return (
		<div
			data-slot="alert"
			role="alert"
			className={cn(alertVariants({ variant }), className)}
			{...props}
		/>
	);
}

function AlertTitle({ className, ...props }: React.ComponentProps<"div">) {
	return (
		<div
			data-slot="alert-title"
			className={cn(
				"col-start-2 min-h-4 font-medium tracking-tight",
				className,
			)}
			{...props}
		/>
	);
}

function AlertDescription({
	className,
	...props
}: React.ComponentProps<"div">) {
	return (
		<div
			data-slot="alert-description"
			className={cn(
				"col-start-2 grid justify-items-start gap-1 text-muted-foreground [&_p]:leading-relaxed",
				className,
			)}
			{...props}
		/>
	);
}

export { Alert, AlertTitle, AlertDescription };
