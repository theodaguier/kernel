import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";

import { cn } from "#/lib/utils.ts";

/**
 * Where the message sits, which is the only decision this primitive asks for.
 *
 * **An empty state stands in for content, so it takes the alignment of the
 * content it stands in for.** A list runs down the left edge; the sentence
 * saying there is nothing in it runs down the same edge, and the eye does not
 * move to read it. That is `start`, and it is the common case.
 *
 * `center` is the exception, and the condition is narrow: the empty state is the
 * whole screen. There is nothing above it to line up with, so lining up with the
 * left edge aligns it to nothing and it reads as a fragment stranded at the top
 * of a blank page. Then, and only then, it sits in the middle of the room.
 */
const emptyVariants = cva("group/empty flex min-w-0 flex-col text-balance", {
	variants: {
		align: {
			start: "items-start gap-4",
			center:
				"flex-1 items-center justify-center gap-6 p-6 text-center md:p-12",
		},
	},
	defaultVariants: {
		align: "start",
	},
});

function Empty({
	className,
	align = "start",
	asChild,
	...props
}: React.ComponentProps<"div"> &
	VariantProps<typeof emptyVariants> & { asChild?: boolean }) {
	const Comp = asChild ? Slot.Root : "div";
	return (
		<Comp
			data-slot="empty"
			data-align={align}
			className={cn(emptyVariants({ align, className }))}
			{...props}
		/>
	);
}

function EmptyHeader({ className, ...props }: React.ComponentProps<"div">) {
	return (
		<div
			data-slot="empty-header"
			className={cn(
				"flex max-w-sm flex-col items-start gap-2 group-data-[align=center]/empty:items-center",
				className,
			)}
			{...props}
		/>
	);
}

const emptyMediaVariants = cva(
	"flex shrink-0 items-center justify-center [&_svg]:pointer-events-none [&_svg]:shrink-0",
	{
		variants: {
			variant: {
				default: "bg-transparent",
				icon: "mb-2 flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted text-foreground [&_svg:not([class*='size-'])]:size-6",
			},
		},
		defaultVariants: {
			variant: "default",
		},
	},
);

function EmptyMedia({
	className,
	variant = "default",
	...props
}: React.ComponentProps<"div"> & VariantProps<typeof emptyMediaVariants>) {
	return (
		<div
			data-slot="empty-icon"
			data-variant={variant}
			className={cn(emptyMediaVariants({ variant, className }))}
			{...props}
		/>
	);
}

/**
 * What is not there, as a statement of fact.
 *
 * A `div` by default and a heading through `asChild`, which is a decision about
 * the document outline rather than about the look. An empty state inside a
 * screen that already has a heading is not a second section of the page, and
 * announcing it as one gives a screen reader an outline the page does not have.
 * An empty state that *is* the screen is the page's heading, and passes its own:
 *
 *     <EmptyTitle asChild><h1>Page not found</h1></EmptyTitle>
 */
function EmptyTitle({
	className,
	asChild,
	...props
}: React.ComponentProps<"div"> & { asChild?: boolean }) {
	const Comp = asChild ? Slot.Root : "div";
	return (
		<Comp
			data-slot="empty-title"
			className={cn("font-medium text-lg tracking-tight", className)}
			{...props}
		/>
	);
}

function EmptyDescription({ className, ...props }: React.ComponentProps<"p">) {
	return (
		<div
			data-slot="empty-description"
			className={cn(
				"text-muted-foreground text-sm/relaxed [&>a]:underline [&>a]:underline-offset-4 [&>a:hover]:text-primary",
				className,
			)}
			{...props}
		/>
	);
}

function EmptyContent({ className, ...props }: React.ComponentProps<"div">) {
	return (
		<div
			data-slot="empty-content"
			className={cn(
				"flex min-w-0 max-w-sm flex-col items-start gap-4 text-balance text-sm group-data-[align=center]/empty:w-full group-data-[align=center]/empty:items-center",
				className,
			)}
			{...props}
		/>
	);
}

export {
	Empty,
	EmptyHeader,
	EmptyTitle,
	EmptyDescription,
	EmptyContent,
	EmptyMedia,
};
