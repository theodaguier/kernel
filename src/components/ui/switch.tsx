"use client";

import { Switch as SwitchPrimitive } from "radix-ui";
import type * as React from "react";

import { cn } from "#/lib/utils.ts";

/**
 * The switch, 48 × 29, 23 thumb.
 *
 * The movement uses `translate` and not a `left ↔ right` flip: two opposite
 * properties do not interpolate, and the thumb would jump instead of sliding.
 * The upstream version already makes the right choice; only the dimensions and
 * the colours had to be taken over.
 *
 * Off, the track is `--control` — the same value as the secondary pill, because
 * it is the same register: a control at rest.
 */
function Switch({
	className,
	...props
}: React.ComponentProps<typeof SwitchPrimitive.Root>) {
	return (
		<SwitchPrimitive.Root
			data-slot="switch"
			className={cn(
				"peer group/switch inline-flex h-[29px] w-12 shrink-0 items-center rounded-full p-[3px]",
				"bg-control transition-all",
				"data-[state=checked]:bg-primary",
				"disabled:cursor-not-allowed disabled:bg-disabled",
				className,
			)}
			{...props}
		>
			<SwitchPrimitive.Thumb
				data-slot="switch-thumb"
				className={cn(
					"pointer-events-none block size-[23px] rounded-full bg-[var(--switch-knob)]",
					"transition-transform",
					"translate-x-0 data-[state=checked]:translate-x-[19px]",
					"data-[state=checked]:bg-primary-fg",
				)}
			/>
		</SwitchPrimitive.Root>
	);
}

export { Switch };
