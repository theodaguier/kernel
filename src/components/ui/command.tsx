"use client";

import { MagnifyingGlass } from "@phosphor-icons/react/ssr";
import { Command as CommandPrimitive } from "cmdk";
import type * as React from "react";

import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
} from "#/components/ui/dialog.tsx";
import { cn } from "#/lib/utils.ts";

/**
 * The suggestion list.
 *
 * This is the piece the game screen expects: `docs/ux.md` asks for a two-character
 * trigger, a 250 ms debounce, eight suggestions at most, title and artist, no
 * cover art — the proposed track's cover would pull the eye to the wrong place —
 * and an explicit message when nothing comes back. This file holds the
 * presentation, the caller holds the threshold and the debounce.
 *
 * Rows follow the spec table's template: 11 px on 16, title at 14.5/500, subtitle
 * at 12.5 muted. The row under the pointer or under keyboard travel rises to
 * `--accent`, never to a border.
 */
function Command({
	className,
	...props
}: React.ComponentProps<typeof CommandPrimitive>) {
	return (
		<CommandPrimitive
			data-slot="command"
			className={cn(
				"flex h-full w-full flex-col overflow-hidden rounded-lg bg-popover shadow-overlay text-popover-foreground",
				className,
			)}
			{...props}
		/>
	);
}

function CommandDialog({
	title,
	description,
	children,
	className,
	showCloseButton = true,
	...props
}: React.ComponentProps<typeof Dialog> & {
	/** Required: this primitive carries no product wording of its own. */
	title: string;
	description: string;
	className?: string;
	showCloseButton?: boolean;
}) {
	return (
		<Dialog {...props}>
			<DialogHeader className="sr-only">
				<DialogTitle>{title}</DialogTitle>
				<DialogDescription>{description}</DialogDescription>
			</DialogHeader>
			<DialogContent
				className={cn("overflow-hidden p-0", className)}
				showCloseButton={showCloseButton}
			>
				<Command>{children}</Command>
			</DialogContent>
		</Dialog>
	);
}

function CommandInput({
	className,
	...props
}: React.ComponentProps<typeof CommandPrimitive.Input>) {
	return (
		<div
			data-slot="command-input-wrapper"
			className="flex items-center gap-2.5 bg-surface-raised px-4"
		>
			{/* Phosphor at `fill` weight: a solid icon has no stroke to match against
			    the text weight, so the setting becomes the size. */}
			<MagnifyingGlass
				weight="fill"
				className="size-[15px] shrink-0 text-muted-foreground"
			/>
			<CommandPrimitive.Input
				data-slot="command-input"
				className={cn(
					"flex h-12 w-full bg-transparent text-base md:text-[0.9375rem] outline-hidden",
					"placeholder:text-muted-foreground",
					"disabled:cursor-not-allowed disabled:text-disabled-fg",
					className,
				)}
				{...props}
			/>
		</div>
	);
}

function CommandList({
	className,
	...props
}: React.ComponentProps<typeof CommandPrimitive.List>) {
	return (
		<CommandPrimitive.List
			data-slot="command-list"
			className={cn(
				"max-h-[19rem] overflow-y-auto overflow-x-hidden",
				className,
			)}
			{...props}
		/>
	);
}

/**
 * No result is a message, not a void.
 * `docs/ux.md`: an explicit message when there is no result.
 */
function CommandEmpty({
	className,
	...props
}: React.ComponentProps<typeof CommandPrimitive.Empty>) {
	return (
		<CommandPrimitive.Empty
			data-slot="command-empty"
			className={cn(
				"px-4 py-6 text-center text-[0.84375rem] text-muted-foreground",
				className,
			)}
			{...props}
		/>
	);
}

function CommandGroup({
	className,
	...props
}: React.ComponentProps<typeof CommandPrimitive.Group>) {
	return (
		<CommandPrimitive.Group
			data-slot="command-group"
			className={cn(
				"overflow-hidden text-foreground",
				"[&_[cmdk-group-heading]]:px-4 [&_[cmdk-group-heading]]:pt-3 [&_[cmdk-group-heading]]:pb-1.5",
				"[&_[cmdk-group-heading]]:text-[0.8125rem] [&_[cmdk-group-heading]]:text-muted-foreground",
				className,
			)}
			{...props}
		/>
	);
}

function CommandSeparator({
	className,
	...props
}: React.ComponentProps<typeof CommandPrimitive.Separator>) {
	return (
		<CommandPrimitive.Separator
			data-slot="command-separator"
			className={cn("h-px bg-separator", className)}
			{...props}
		/>
	);
}

/**
 * A suggestion. Rows separate through an inset shadow and not through a border:
 * one DOM node per row, no element in between.
 */
function CommandItem({
	className,
	...props
}: React.ComponentProps<typeof CommandPrimitive.Item>) {
	return (
		<CommandPrimitive.Item
			data-slot="command-item"
			className={cn(
				"relative flex cursor-pointer select-none items-center gap-3 px-4 py-[11px]",
				"text-[0.90625rem] outline-hidden",
				"[&+&]:shadow-[inset_0_1px_0_var(--separator)]",
				"data-[selected=true]:bg-accent data-[selected=true]:text-accent-foreground",
				"data-[disabled=true]:pointer-events-none data-[disabled=true]:text-disabled-fg",
				"[&_svg]:pointer-events-none [&_svg]:shrink-0",
				className,
			)}
			{...props}
		/>
	);
}

function CommandShortcut({
	className,
	...props
}: React.ComponentProps<"span">) {
	return (
		<span
			data-slot="command-shortcut"
			className={cn("ml-auto text-muted-foreground text-xs", className)}
			{...props}
		/>
	);
}

export {
	Command,
	CommandDialog,
	CommandInput,
	CommandList,
	CommandEmpty,
	CommandGroup,
	CommandItem,
	CommandShortcut,
	CommandSeparator,
};
