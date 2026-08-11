/**
 * The board, as an SVG file Figma can import.
 *
 * SVG rather than anything else because it is the only format that is both
 * generable and natively importable: Figma's own `.fig` is undocumented, and
 * writing a valid `.sketch` — the one other format it opens — means emitting a
 * large fussy schema by hand. What comes out here is real `<text>`, so the copy
 * stays editable on the other side instead of arriving as outlines.
 *
 * Three things have to be undone before the DOM can be serialised, and all
 * three were found the hard way. They are the reason this file exists rather
 * than a one-line call.
 */

/** Room around the board: the group headings sit above y = 0, and a viewBox cannot. */
const MARGIN = 160;

export async function exportSvg({
	layer,
	target,
	filename,
}: {
	/** The transformed plane. Its zoom has to go before anything is measured. */
	layer: HTMLElement;
	/** What to serialise: the plane itself, or one frame inside it. */
	target: HTMLElement;
	filename: string;
}) {
	const { elementToSVG, inlineResources } = await import("dom-to-svg");

	const whole = target === layer;
	const saved = {
		transform: layer.style.transform,
		width: layer.style.width,
		height: layer.style.height,
	};
	/*
	 * PITFALL 1. `inert` is what keeps the screens from being clicked or tabbed
	 * into — and it also disables the range and selection machinery the serialiser
	 * reads text through. Left in place, every screen exports with its geometry
	 * intact and its `<tspan>`s empty: buttons and bars, not one word.
	 */
	const frames = [...layer.querySelectorAll<HTMLElement>("[data-frame]")];
	const wasInert = frames.filter((el) => el.inert);

	try {
		for (const el of wasInert) el.inert = false;
		// Geometry follows the on-screen transform, so a board exported at 23 %
		// would be a board 23 % of its size. The shift puts the headings back into
		// positive coordinates.
		layer.style.transform = whole
			? `translate(${MARGIN}px, ${MARGIN * 2}px)`
			: "none";
		if (whole) sizeToContent(layer);
		await nextFrame();

		const doc = elementToSVG(target);
		await inlineResources(doc.documentElement);
		download(toSrgb(new XMLSerializer().serializeToString(doc)), filename);
	} finally {
		layer.style.transform = saved.transform;
		layer.style.width = saved.width;
		layer.style.height = saved.height;
		for (const el of wasInert) el.inert = true;
	}
}

/**
 * PITFALL 2. The plane has no box of its own — every frame on it is absolutely
 * positioned — so it serialises to `viewBox="0 0 0 0"` and shows nothing. We
 * measure what it actually contains and say so.
 */
function sizeToContent(layer: HTMLElement) {
	const origin = layer.getBoundingClientRect();
	let right = 0;
	let bottom = 0;
	for (const el of layer.querySelectorAll("*")) {
		const r = el.getBoundingClientRect();
		if (!r.width && !r.height) continue;
		right = Math.max(right, r.right - origin.left);
		bottom = Math.max(bottom, r.bottom - origin.top);
	}
	layer.style.width = `${Math.ceil(right + MARGIN)}px`;
	layer.style.height = `${Math.ceil(bottom + MARGIN)}px`;
}

/**
 * PITFALL 3. The theme is written in OKLCH and the browser reports computed
 * colours the same way, which Figma's SVG importer does not parse — a whole
 * board of black rectangles.
 *
 * The conversion goes through a painted pixel rather than through arithmetic:
 * asking the canvas for its `fillStyle` back hands you the OKLCH string
 * unchanged, so the obvious version converts nothing at all. A pixel readback is
 * the sRGB the screen is really showing, clamped the same way.
 */
function toSrgb(svg: string): string {
	const canvas = document.createElement("canvas");
	canvas.width = 1;
	canvas.height = 1;
	const ctx = canvas.getContext("2d", { willReadFrequently: true });
	if (!ctx) return svg;

	const seen = new Map<string, string>();
	return svg.replace(/oklch\([^)]*\)/g, (color) => {
		const cached = seen.get(color);
		if (cached) return cached;
		ctx.clearRect(0, 0, 1, 1);
		ctx.fillStyle = color;
		ctx.fillRect(0, 0, 1, 1);
		const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
		const hex = `#${[r, g, b].map((n) => n.toString(16).padStart(2, "0")).join("")}`;
		const out =
			a === 255 ? hex : `rgba(${r}, ${g}, ${b}, ${(a / 255).toFixed(3)})`;
		seen.set(color, out);
		return out;
	});
}

function nextFrame() {
	return new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
}

function download(svg: string, filename: string) {
	const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
	const link = document.createElement("a");
	link.href = url;
	link.download = filename;
	document.body.append(link);
	link.click();
	link.remove();
	URL.revokeObjectURL(url);
}
