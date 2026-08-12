import { cn } from "#/lib/utils.ts";

/**
 * The checkerboard that stands in for an image that is not there.
 *
 * **Black and white, and the same in both themes.** That is the whole point of
 * it, and the mistake worth naming: a placeholder drawn from the palette follows
 * the theme, which makes it look like a surface somebody chose. This one belongs
 * to no theme and cannot be read as a decision, which is what a placeholder has
 * to achieve.
 *
 * It matters most in a product whose screens are meant to carry photographs. A
 * grid of tasteful grey rectangles where the pictures go reads as a product that
 * decided to be grey, and the decision it hides is that there is no content yet.
 * Apple's own design kits use this mark for the same reason.
 *
 * **The square is sized in pixels and not in percent**, which looks like the
 * lesser choice and is the only correct one. A percentage tile on a 4:3 box is
 * wider than it is tall, and a gradient across a non-square tile draws diamonds.
 * So the count varies with the element and the squares never do, which is the
 * right way round: a checker is recognised by its squares.
 *
 * **One conic gradient, not two linear ones.** The usual recipe stacks two 45°
 * gradients, each drawing a pair of triangles, and the two triangles of a square
 * meet on a diagonal that antialiasing does not close — every dark square comes
 * out with a pale hairline across it, at any size and on any background. A conic
 * gradient draws the 2 × 2 tile in one pass, so there is no seam to fail to
 * close.
 *
 * Drawn rather than shipped as an asset: no request, nothing to go missing, and
 * it scales to any box.
 */
export function ImagePlaceholder({
	className,
	/** One square's side. 20 gives about eight across a card's thumbnail. */
	square = 20,
	...props
}: { square?: number } & React.ComponentProps<"div">) {
	// One conic tile is a 2 × 2 checker, so the tile is twice a square.
	const tile = square * 2;

	return (
		<div
			aria-hidden
			className={cn("bg-white", className)}
			style={{
				backgroundImage:
					"conic-gradient(#000 0 25%, #fff 0 50%, #000 0 75%, #fff 0)",
				backgroundSize: `${tile}px ${tile}px`,
			}}
			{...props}
		/>
	);
}
