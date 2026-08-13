import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";
import type * as React from "react";

import { cn } from "#/lib/utils.ts";

const buttonVariants = cva(
	"inline-flex shrink-0 items-center justify-center gap-2 rounded-md text-sm font-medium whitespace-nowrap transition-all outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
	{
		variants: {
			variant: {
				default: "bg-primary text-primary-foreground hover:bg-primary/90",
				destructive:
					"bg-destructive text-white hover:bg-destructive/90 focus-visible:ring-destructive/20 dark:bg-destructive/60 dark:focus-visible:ring-destructive/40",
				outline:
					"border bg-background shadow-xs hover:bg-accent hover:text-accent-foreground dark:border-input dark:bg-input/30 dark:hover:bg-input/50",
				secondary:
					"bg-secondary text-secondary-foreground hover:bg-secondary/80",
				/*
				 * Two glass variants, and the difference is not decoration: it is
				 * whether the button IS the floating layer or merely sits on one.
				 *
				 * `glass` takes the surface tone, for a control alone on the canvas —
				 * the flow board's back and settings buttons. The first version gave
				 * them the control tone, and in light theme that is 0.885 against a
				 * plane at about 0.90: the icon still read, the button had vanished.
				 * A control needs a surface under it, and when there is none it has to
				 * become one.
				 *
				 * `glass-control` takes the control tone, for a control inside a
				 * floating group where a glass surface already establishes the layer.
				 * It steps away from that surface in both themes at once — darker in
				 * light, lighter in dark — which is the same rule as `control` on
				 * `surface` everywhere else.
				 *
				 * On a still background prefer `secondary`: the blur has nothing to
				 * average and costs a compositing layer. See the glass note in
				 * `styles.css`.
				 */
				glass:
					"bg-glass text-foreground backdrop-blur-overlay hover:bg-glass-control",
				"glass-control":
					"bg-glass-control text-foreground backdrop-blur-overlay hover:bg-control-hover",
				ghost:
					"hover:bg-accent hover:text-accent-foreground dark:hover:bg-accent/50",
				/*
				 * The discrete destructive, as opposed to the committed one above.
				 *
				 * `destructive` is a filled red pill — the final confirmation, where the
				 * action is one tap from happening and the colour is the last warning. A
				 * screen carries one of these at most.
				 *
				 * `ghost-destructive` is a red label on a transparent ground — the
				 * *trigger* that leads to that confirmation. It is what a destructive
				 * verb looks like in a list row, a trailing control, or anywhere a filled
				 * pill would ask to be pressed rather than warn. iOS puts the text in red
				 * and leaves the row neutral; this is the same, and it exists because
				 * `destructive` used in its place reads as a call to action rather than a
				 * hazard.
				 *
				 * A destructive verb that goes straight through with no confirmation takes
				 * `destructive`; one that opens one takes `ghost-destructive`. See the
				 * Destructive actions note in `docs/guidelines.md`.
				 */
				"ghost-destructive":
					"text-destructive hover:bg-destructive/10 hover:text-destructive dark:hover:bg-destructive/20",
				link: "text-primary underline-offset-4 hover:underline",
			},
			size: {
				default: "h-9 px-4 py-2 has-[>svg]:px-3",
				xs: "h-6 gap-1 rounded-md px-2 text-xs has-[>svg]:px-1.5 [&_svg:not([class*='size-'])]:size-3",
				sm: "h-8 gap-1.5 rounded-md px-3 has-[>svg]:px-2.5",
				lg: "h-10 rounded-md px-6 has-[>svg]:px-4",
				icon: "size-9",
				"icon-xs": "size-6 rounded-md [&_svg:not([class*='size-'])]:size-3",
				"icon-sm": "size-8",
				"icon-lg": "size-10",
			},
		},
		defaultVariants: {
			variant: "default",
			size: "default",
		},
	},
);

function Button({
	className,
	variant = "default",
	size = "default",
	asChild = false,
	...props
}: React.ComponentProps<"button"> &
	VariantProps<typeof buttonVariants> & {
		asChild?: boolean;
	}) {
	const Comp = asChild ? Slot.Root : "button";

	return (
		<Comp
			data-slot="button"
			data-variant={variant}
			data-size={size}
			className={cn(buttonVariants({ variant, size, className }))}
			{...props}
		/>
	);
}

export { Button, buttonVariants };
