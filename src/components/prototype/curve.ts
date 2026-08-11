/**
 * The connectors' geometry, shared by both boards.
 *
 * One thing lives here and it is the reason the file exists: a labelled
 * connector is drawn as TWO curves with a gap between them, and the label sits
 * in that gap.
 *
 * What it replaces was a single curve with the label painted over it, and the
 * label given an 8 px stroke of the plane's colour to punch a hole in what it
 * crossed. That hole was the shape of the letters plus a stroke join at every
 * corner of every glyph — a lumpy dark blob around the word, plainly visible the
 * moment you zoomed in on one. A halo is a way of pretending the line is not
 * there. Cutting it means it is not.
 */

export type Point = { x: number; y: number };

/** The four points of a cubic, in order. */
export type Cubic = [Point, Point, Point, Point];

function lerp(a: Point, b: Point, t: number): Point {
	return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
}

function d(cubic: Cubic): string {
	const [p0, c1, c2, p3] = cubic;
	return `M ${p0.x} ${p0.y} C ${c1.x} ${c1.y}, ${c2.x} ${c2.y}, ${p3.x} ${p3.y}`;
}

/**
 * De Casteljau: a cubic cut at `t`, as the two cubics that draw the same shape.
 *
 * Six interpolations and no approximation — the halves are exact, which is what
 * lets a curve be interrupted without the two remaining pieces drifting off the
 * line they came from.
 */
function split(cubic: Cubic, t: number): [Cubic, Cubic] {
	const [p0, p1, p2, p3] = cubic;
	const a = lerp(p0, p1, t);
	const b = lerp(p1, p2, t);
	const c = lerp(p2, p3, t);
	const ab = lerp(a, b, t);
	const bc = lerp(b, c, t);
	const on = lerp(ab, bc, t);
	return [
		[p0, a, ab, on],
		[on, bc, c, p3],
	];
}

export function pointAt(cubic: Cubic, t: number): Point {
	return split(cubic, t)[0][3];
}

/**
 * How long the curve is, near enough.
 *
 * The chord under-estimates it and the control polygon over-estimates it; their
 * mean is within a percent of the truth for the shallow curves both boards draw.
 * The exact length has no closed form, and this number is only ever used to turn
 * a gap in pixels into a gap in `t` — an error of a percent moves the ends of
 * that gap by a pixel.
 */
function length([p0, p1, p2, p3]: Cubic): number {
	const dist = (a: Point, b: Point) => Math.hypot(b.x - a.x, b.y - a.y);
	const chord = dist(p0, p3);
	const polygon = dist(p0, p1) + dist(p1, p2) + dist(p2, p3);
	return (chord + polygon) / 2;
}

/**
 * A monospace label's width, computed rather than measured.
 *
 * Every mono face in the stack advances 0.6 em per character, which is what
 * makes this exact enough to size a gap with — and a measurement would mean a
 * ref, a layout pass and a second render, for a number that does not move.
 */
export function labelWidth(label: string, fontSize: number): number {
	return label.length * fontSize * 0.6;
}

/**
 * The box a label sits in: the hole it leaves in its own line, and the surface
 * that keeps ANOTHER line from crossing the word.
 *
 * One rectangle for both, which is the whole point of returning it from here.
 * Cutting the line only settles the line the label belongs to; on a board with
 * two dozen connectors, something else eventually passes through the word, and
 * on the flow board something already did — a transition ran straight through
 * "snippet loaded".
 *
 * So the plane's own colour goes behind the text. Not a stroke around the
 * glyphs, which is what this replaced: a rectangle has four corners, a halo has
 * one at every corner of every letter.
 */
export function labelBox(
	label: string,
	fontSize: number,
	room: number,
): { width: number; height: number } {
	return {
		width: labelWidth(label, fontSize) + room,
		height: fontSize * 1.4,
	};
}

/**
 * The connector, interrupted around its label.
 *
 * Returns the piece before the gap and the piece after it. The arrow head goes
 * on the second, so a connector short enough that the label eats its start still
 * arrives somewhere.
 *
 * `null` for a piece means there is nothing left of it to draw: the gap reached
 * an end of the curve, which happens when a long label sits on a short link.
 */
export function interrupt(
	cubic: Cubic,
	/** Where the label sits along the curve, 0 to 1. */
	t: number,
	/** The width of the hole to leave, in canvas pixels. */
	gap: number,
): { before: string | null; after: string | null; at: Point } {
	const at = pointAt(cubic, t);
	const half = gap / 2 / Math.max(length(cubic), 1);
	const t1 = t - half;
	const t2 = t + half;

	// A hair of curve left over reads as a speck of dust beside the word, so the
	// two ends are dropped rather than drawn short.
	const EPSILON = 0.02;

	return {
		before: t1 > EPSILON ? d(split(cubic, t1)[0]) : null,
		after: t2 < 1 - EPSILON ? d(split(cubic, t2)[1]) : null,
		at,
	};
}
