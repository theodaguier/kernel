import type * as React from "react";

import { cn } from "#/lib/utils.ts";

/**
 * The text field, and the one component the retouching pass missed.
 *
 * It arrived from the CLI carrying `border border-input` as its only boundary,
 * and `--input` is `transparent` by decision — so the field had no boundary at
 * all. It read as a floating placeholder next to a filled button, which is the
 * exact failure `styles.css` describes for every token neutralised without a
 * surface put back: a component that used the token as a SURFACE and not as a
 * stroke loses its box.
 *
 * `--surface-raised` is where it belonged from the start; the token declares
 * "field, nested inset" on its own line. Nothing here draws a line.
 *
 * Also removed on the way: `disabled:opacity-50`, which washes background and
 * text together and drops the contrast under AA — the roles `--disabled` and
 * `--disabled-fg` exist for it; and shadcn's blurred focus ring, since
 * `:focus-visible` is answered once for the whole interface in `styles.css`.
 *
 * The transparent border stays declared. It paints nothing at rest and gives
 * `aria-invalid` something to mark, which is the one state where this interface
 * accepts a stroke.
 */
function Input({ className, type, ...props }: React.ComponentProps<"input">) {
	return (
		<input
			type={type}
			data-slot="input"
			className={cn(
				"h-9 w-full min-w-0 rounded-md border border-input bg-surface-raised px-3 py-1 text-base outline-none transition-colors",
				"selection:bg-primary selection:text-primary-foreground placeholder:text-muted-foreground",
				"file:inline-flex file:h-7 file:border-0 file:bg-transparent file:font-medium file:text-foreground file:text-sm",
				// 16 px on touch widths, which is what keeps iOS from zooming the page
				// on every focus. The step down happens past `md`, where no phone is.
				"md:text-sm",
				"disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-disabled disabled:text-disabled-fg",
				"aria-invalid:border-destructive",
				className,
			)}
			{...props}
		/>
	);
}

export { Input };
