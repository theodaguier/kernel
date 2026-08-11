import type * as React from "react";

import { cn } from "#/lib/utils.ts";

/**
 * The card: a surface that steps away from the canvas, and nothing else.
 *
 * The upstream version sets a border and a shadow. The direction separates
 * through lightness and never through a line — `--surface` already detaches from
 * `--background` in both themes, and a border would only add a second signal for
 * the same information.
 *
 * The padding drops from 24 to 20 px and the gap from 24 to 16: the product is a
 * column whose content is 400 px at most, where upstream's generous spacing eats
 * half the usable width.
 */
function Card({ className, ...props }: React.ComponentProps<"div">) {
	return (
		<div
			data-slot="card"
			className={cn(
				"flex flex-col gap-4 rounded-lg bg-card py-5 text-card-foreground",
				className,
			)}
			{...props}
		/>
	);
}

function CardHeader({ className, ...props }: React.ComponentProps<"div">) {
	return (
		<div
			data-slot="card-header"
			className={cn(
				"@container/card-header grid auto-rows-min grid-rows-[auto_auto] items-start gap-2 px-5 has-data-[slot=card-action]:grid-cols-[1fr_auto]",
				className,
			)}
			{...props}
		/>
	);
}

function CardTitle({ className, ...props }: React.ComponentProps<"div">) {
	return (
		<div
			data-slot="card-title"
			className={cn(
				"font-medium text-base leading-snug tracking-tight",
				className,
			)}
			{...props}
		/>
	);
}

function CardDescription({ className, ...props }: React.ComponentProps<"div">) {
	return (
		<div
			data-slot="card-description"
			className={cn(
				"text-[0.84375rem] text-muted-foreground leading-relaxed",
				className,
			)}
			{...props}
		/>
	);
}

function CardAction({ className, ...props }: React.ComponentProps<"div">) {
	return (
		<div
			data-slot="card-action"
			className={cn(
				"col-start-2 row-span-2 row-start-1 self-start justify-self-end",
				className,
			)}
			{...props}
		/>
	);
}

function CardContent({ className, ...props }: React.ComponentProps<"div">) {
	return (
		<div
			data-slot="card-content"
			className={cn("px-5", className)}
			{...props}
		/>
	);
}

/**
 * A card's actions stack, they do not sit in a row.
 * `flex-col` is the default because the pills are full width: two actions side by
 * side only happen on `Passer` and `Valider`, where the caller sets `flex-row`
 * explicitly.
 */
function CardFooter({ className, ...props }: React.ComponentProps<"div">) {
	return (
		<div
			data-slot="card-footer"
			className={cn("flex flex-col gap-3 px-5", className)}
			{...props}
		/>
	);
}

export {
	Card,
	CardHeader,
	CardFooter,
	CardTitle,
	CardAction,
	CardDescription,
	CardContent,
};
