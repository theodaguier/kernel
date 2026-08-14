import { Link } from "@tanstack/react-router";
import type * as React from "react";

import { Caption } from "#/components/design/demo.tsx";
import { Shell } from "#/components/shell.tsx";
import { VERSIONS, VIEWPORTS } from "#/config/flow-board.tsx";
import { type Rect, useCanvasScale } from "./canvas.tsx";
import { type Cubic, interrupt, labelBox } from "./curve.ts";
import { type ChromeName, Device } from "./device.tsx";

/**
 * The flow board's engine: what a version means, where its frames land, and how
 * a connector is drawn between two of them.
 *
 * **Nothing here knows what the product is.** The screens, their states and the
 * transitions between them are declared in `src/config/flow-board.tsx`, which
 * this module reads and never writes. The split is the same one the data model
 * board makes between `model.ts` and `src/config/schema-board.ts`: the app
 * decides what is on the plane, the kernel decides where it goes.
 *
 * Positions are derived and never written by hand. A coordinate written down is
 * a coordinate nobody dares change, and the whole point of the page is to keep
 * adding states as `docs/ux.md` names them.
 */

/**
 * A version is a whole board — its columns and its connectors — not a variant of
 * a screen. That is the unit a direction is judged in: a second take on the home
 * screen changes what the game screen has to look like, and comparing them one
 * frame at a time hides exactly that.
 *
 * `id` and `label` are separate because they answer to different people. The id
 * is the machine's: it goes in `?m=`, it is what a link you sent last week still
 * points at, and renaming one silently breaks that link. The label is yours — it
 * is what the selector prints and the only thing on a version worth rewriting
 * once you know what the version turned out to be about. Rewrite it freely; it
 * is read nowhere but the screen.
 *
 * So a version is named twice: the constant holding its columns fixes what it
 * IS, `label` says what it is FOR.
 */
export type BoardVersion = {
	/** Stable, and it appears in the URL. Nothing renames it after a link exists. */
	id: string;
	/** The name printed by the selector. Made to be rewritten. */
	label: string;
	columns: Column[];
	flows: Flow[];
};

/**
 * One frame: an id that URLs carry, a title above it, and whatever it renders.
 *
 * `id` is the machine's — it is the `?f=` value. It is validated against the
 * union of every version, so framing one screen and switching version keeps the
 * frame, which is what makes comparing a screen across takes one click.
 */
export type Screenshot = {
	id: string;
	title: string;
	render: () => React.ReactNode;
};

/**
 * A group of frames, laid out as one column and headed by its name.
 *
 * ── The order of this array is the board's whole legibility ───────────────
 *
 * Groups are placed left to right in the order they are declared, and every
 * connector is drawn between wherever the two frames landed. **So the array is
 * not a list, it is the journey**: put the groups in the order a reader walks
 * them and the transitions become short hops between neighbours; put them in the
 * order they were written and the same transitions become long diagonals across
 * the whole plane, crossing every group in between.
 *
 * That is not a matter of taste and it is easy to lose without noticing, because
 * each group looks fine on its own. The board reports it — `orderReport` below
 * names every transition that runs backwards or skips a group — and the report
 * is the invitation rather than a rule: a backward connector is sometimes
 * correct (a screen that returns to the library) and only the app knows which.
 *
 * ── One group is one step, not one screen ────────────────────────────────
 *
 * A group holding two unrelated things is a group nothing can be ordered
 * against. `Elsewhere`, `Misc` and `Other` are the names this goes wrong under:
 * they collect what nobody placed, they sit at the end, and every flow into them
 * crosses the board. If a frame does not belong to a step, that is usually a
 * step nobody has named yet.
 */
export type Column = { group: string; screens: Screenshot[] };

/**
 * A transition, and only the ones `docs/userflow.md` describes.
 *
 * These are the only strokes on the page, which is deliberate rather than an
 * oversight of the no-line rule: here the line IS the information, and nothing
 * else on the board simulates a separation.
 *
 * An unknown id draws nothing rather than throwing — a board with one connector
 * missing is still a board, and a board that refuses to render is not.
 */
export type Flow = { from: string; to: string; label: string };

/**
 * One case the layout has, framed at the size that case actually occurs at.
 *
 * The frame sizes belong to `docs/layout.md` and are declared in
 * `src/config/flow-board.tsx`, because how many cases a layout has is exactly
 * the kind of thing an app decides. A product with no breakpoint has one; one
 * with a breakpoint has two, on either side of it; a third would document
 * nothing unless the layout genuinely has a third case.
 *
 * The board is where that claim gets checked rather than believed: the emptiness
 * around a narrow column on a wide screen is a design decision, and it is hard
 * to judge a decision you have never seen at scale.
 *
 * `chrome` is what makes a native surface framable, and it is absent for
 * everything on the web. A browser hands the page every pixel of the viewport; a
 * native app is shown more than it is given, and the difference is 93 px on an
 * iPhone. `device.tsx` argues it and owns the numbers — the app names the
 * platform, never the insets. `docs/mobile.md` covers the surface itself.
 */
export type Viewport = {
	label: string;
	width: number;
	height: number;
	chrome?: ChromeName;
};

export type ViewportName = keyof typeof VIEWPORTS;

/**
 * Every declared viewport, in the order the config declares them.
 *
 * The first is the default — the one `?v=` is absent for — under the same rule
 * as the first version, so a bare `<Link to="/prototype">` stays legal and
 * reordering the config changes what that link opens.
 *
 * Read from the object rather than written down. Both of these were literals
 * (`"mobile"`, `"desktop"`) in two places, which made a third viewport declarable
 * and unreachable: it appeared in the settings menu, had no layout built for it,
 * and `?v=` rejected its name on the way in.
 */
export const VIEWPORT_NAMES = Object.keys(VIEWPORTS) as ViewportName[];
export const DEFAULT_VIEWPORT: ViewportName = VIEWPORT_NAMES[0];

const LABEL_HEIGHT = 30;
/** A transition's label, and the air left around it where the line stops. */
const LABEL_SIZE = 17;
const LABEL_ROOM = 28;

/**
 * The one stroke on the plane, shared by both halves of every connector.
 *
 * **Its width is divided by the zoom, and without that the lines are gone.** The
 * canvas is one CSS transform, so 2 px is 2 px at 100 % and a sixth of a pixel at
 * the zoom the board opens on — which is what *the connectors are illegible*
 * turned out to mean. It is invisible while writing this: at 100 %, where a
 * component is judged, it is correct.
 *
 * `useCanvasScale` rather than `vector-effect: non-scaling-stroke`, because that
 * property fixes the line and not the arrowhead: a marker is sized in
 * stroke-width units of user space, so it would keep shrinking and every
 * connector would arrive nowhere.
 */
function stroke(scale: number) {
	return {
		fill: "none",
		stroke: "var(--muted-foreground)",
		/* 1.5 and not 2. At the zoom the whole board fits in, sixty-eight
		   connectors at 2 px is more ink than the frames have — the plane read as a
		   drawing of lines with screens behind it. */
		strokeWidth: 1.5 / scale,
	} as const;
}
/** The gap has to hold a connector and its label, so it is wider than it looks. */
const COLUMN_GAP = 200;
const ROW_GAP = 72;
/** Room above the first row for the group heading. */
const HEADER_ROOM = 104;

/**
 * Room under the last row, where connectors that span more than one column run.
 *
 * **A connector between neighbours can go straight; one across the board cannot
 * go anywhere without passing behind a screen.** Every route between two frames
 * four columns apart crosses the three columns in between at the height the
 * frames are at, and there is nothing to do about that except leave the rows.
 *
 * So a long connector drops into this band, travels it, and climbs back. It
 * costs the board a strip of height and it buys the one thing the plane was
 * missing: a line you can follow from end to end without losing it under a
 * phone.
 *
 * Six lanes, because the band has to hold several at once without them lying on
 * top of each other, and because past six the strip is taller than a row.
 */
const LANE_ROOM = 168;
const LANES = 6;

/**
 * A screen at a fixed size, for a version file to wrap its views in.
 *
 * `fill` is the one thing the board asks of the product: `min-h-svh` measures
 * against the browser viewport, which inside a frame would overflow by whatever
 * the window happens to be. Everything else — the column width, the gutter, the
 * gap, and the second column past the breakpoint — is the screen's own.
 *
 * That last part is what makes the two viewports worth looking at, and it only
 * works because the second layout is a CONTAINER query. `Shell` measures the
 * frame it sits in, not the window: the 375 px frame shows the narrow layout
 * and the 1440 px frame the wide one, side by side in the same browser. A media
 * query would give both frames the layout of whatever screen the board happened
 * to be open on, and the board would show a product that does not exist.
 */
export function Screen({
	gap,
	wide = false,
	bare = false,
	align = "center",
	children,
}: {
	gap: string;
	wide?: boolean;
	bare?: boolean;
	/**
	 * Forwarded, and it has to be: a frame that centred what the product renders
	 * from the top would be showing a layout that does not exist, which is the one
	 * thing this board must never do.
	 */
	align?: "center" | "top";
	children: React.ReactNode;
}) {
	return (
		<Shell fill wide={wide} bare={bare} align={align} className={gap}>
			{children}
		</Shell>
	);
}

/**
 * Re-exported so the route reads one module rather than two.
 *
 * The route needs the registry to draw its selector, and the registry lives in
 * the config. Passing it through here keeps the route's imports pointed at the
 * engine, which is the thing whose interface the kernel controls.
 */
export { VERSIONS, VIEWPORTS };

export const DEFAULT_VERSION = VERSIONS[0].id;
export const VERSION_IDS = new Set(VERSIONS.map((v) => v.id));

export type PlacedFrame = Screenshot & {
	group: string;
	column: number;
	row: number;
	/** Top-left of the LABEL. The frame box itself starts `LABEL_HEIGHT` lower. */
	x: number;
	y: number;
	width: number;
	height: number;
};

export type Layout = {
	version: string;
	viewport: ViewportName;
	frames: PlacedFrame[];
	headings: { group: string; column: number }[];
	/** The top of the band the long connectors run in. See `LANE_ROOM`. */
	laneTop: number;
	/** The version's own connectors, carried here so `Flows` needs nothing else. */
	flows: Flow[];
	bounds: Rect;
};

/**
 * Groups run left to right; a group taller than this wraps into a second
 * sub-column of its own.
 *
 * Without the wrap, one group of seven set the height of the entire board and
 * "fit to screen" opened at 13 % — a shape you cannot read anything from. The
 * cap keeps the board roughly as wide as a screen is, which is the only aspect
 * ratio a full view is legible at.
 */
const ROWS_PER_COLUMN = 4;

/**
 * The placement, computed once per viewport rather than written down.
 *
 * Both layouts are built at module load, so switching between them hands back
 * the SAME object every time. That matters more than it looks: the canvas
 * reframes whenever its bounds change identity, and a layout rebuilt on each
 * render would fight every pan the moment it landed.
 */
function build(version: BoardVersion, viewport: ViewportName): Layout {
	const { width, height } = VIEWPORTS[viewport];
	const columnStride = width + COLUMN_GAP;
	const rowStride = height + LABEL_HEIGHT + ROW_GAP;

	const frames: PlacedFrame[] = [];
	const headings: { group: string; column: number }[] = [];
	let cursor = 0;

	for (const column of version.columns) {
		headings.push({ group: column.group, column: cursor });
		for (const [i, screen] of column.screens.entries()) {
			const c = cursor + Math.floor(i / ROWS_PER_COLUMN);
			const r = i % ROWS_PER_COLUMN;
			frames.push({
				...screen,
				group: column.group,
				column: c,
				row: r,
				x: c * columnStride,
				y: r * rowStride,
				width,
				height,
			});
		}
		cursor += Math.ceil(column.screens.length / ROWS_PER_COLUMN);
	}

	const columns = Math.max(...frames.map((f) => f.column)) + 1;
	const rows = Math.max(...frames.map((f) => f.row)) + 1;

	/* Where the lanes start: under the tallest row, with the band's own margin
	   before the first one. */
	const laneTop = (rows - 1) * rowStride + height + 56;

	return {
		laneTop,
		version: version.id,
		viewport,
		frames,
		headings,
		flows: version.flows,
		bounds: {
			x: 0,
			y: -HEADER_ROOM,
			width: (columns - 1) * columnStride + width,
			height:
				(rows - 1) * rowStride +
				LABEL_HEIGHT +
				height +
				HEADER_ROOM +
				LANE_ROOM,
		},
	};
}

const LAYOUTS = new Map<string, Record<ViewportName, Layout>>(
	VERSIONS.map((version) => [
		version.id,
		Object.fromEntries(
			VIEWPORT_NAMES.map((name) => [name, build(version, name)]),
		) as Record<ViewportName, Layout>,
	]),
);

export function layoutFor(version: string, viewport: ViewportName): Layout {
	const built = LAYOUTS.get(version) ?? LAYOUTS.get(DEFAULT_VERSION);
	// The map is built from `VERSIONS`, which is non-empty by construction — the
	// fallback cannot miss, and the assertion says so rather than inventing a
	// second empty layout nobody would ever see.
	return (built as Record<ViewportName, Layout>)[viewport];
}

/**
 * Every frame id the board can hold, across versions and viewports.
 *
 * One set rather than one per version: `?f=` survives a version switch, so what
 * it validates against has to be the union. A version that does not have the
 * framed screen simply finds nothing and opens on the whole board.
 */
export const FRAME_IDS = new Set(
	VERSIONS.flatMap((version) => version.columns).flatMap((column) =>
		column.screens.map((screen) => screen.id),
	),
);

/** The box a connector attaches to: the screen, never its label. */
export function frameRect(f: PlacedFrame): Rect {
	return {
		x: f.x,
		y: f.y + LABEL_HEIGHT,
		width: f.width,
		height: f.height,
	};
}

export function Frames({ layout }: { layout: Layout }) {
	const viewport: Viewport = VIEWPORTS[layout.viewport];
	const columnStride = viewport.width + COLUMN_GAP;

	return (
		<>
			{layout.headings.map(({ group, column }) => (
				<div
					key={group}
					className="absolute"
					style={{ left: column * columnStride, top: -HEADER_ROOM }}
				>
					{/*
					 * Set large in canvas units rather than in screen ones. Group headings
					 * are what you read at the zoom where the whole board fits, and 10 px
					 * of label text at that scale is three pixels of nothing.
					 */}
					<Caption className="whitespace-nowrap text-[2.5rem] leading-none">
						{group}
					</Caption>
				</div>
			))}

			{layout.frames.map((f) => (
				<div
					key={f.id}
					className="absolute"
					style={{ left: f.x, top: f.y, width: f.width }}
				>
					{/*
					 * The title is how a frame gets framed, and until now nothing was.
					 *
					 * `?f=` was reachable only by typing it, which made "Export this
					 * screen as SVG" — gated on a framed screen — unreachable in practice:
					 * a menu entry that could not be arrived at. The screens themselves
					 * are `inert` and must stay so, so the handle is the label above them.
					 *
					 * `stopPropagation` on pointer down keeps the canvas drag handler off
					 * it; without that, the click that frames a screen also pans the plane
					 * a few pixels under the cursor.
					 */}
					<Link
						to="/prototype"
						search={(old) => ({ ...old, f: f.id })}
						onPointerDown={(e) => e.stopPropagation()}
						className="inline-block rounded-sm transition-colors hover:text-foreground"
					>
						<Caption>{f.title}</Caption>
					</Link>
					{/*
					 * No outline. The screen is lifted off the plane with the system's
					 * single shadow — a frame floating above the work surface is exactly
					 * what that token exists for — and the dot grid stops at its edge,
					 * which is boundary enough.
					 *
					 * `inert` rather than `pointer-events-none`: it also takes the screen
					 * out of the tab order, so twenty-three copies of the same link do not
					 * turn the board into a keyboard trap, and no `Link` can navigate away
					 * from the page.
					 *
					 * Every frame goes through `Device`, including the web ones, and it is
					 * the same reason placement is derived: two places deciding what a
					 * frame's box looks like is one place too many. Without a `chrome` it
					 * is the plain rounded box it has always been; with one it carries the
					 * platform's bars and hands the screen its insets.
					 */}
					{/* `data-frame` names the box for anything reading the board from the
					    outside — an export script, a screenshot run. The id is already the
					    registry's, so the two cannot drift. */}
					<Device
						inert
						data-frame={f.id}
						chrome={viewport.chrome}
						height={f.height}
						className="mt-2"
					>
						{f.render()}
					</Device>
				</div>
			))}
		</>
	);
}

/**
 * Which transitions the column order makes long, named one by one.
 *
 * **An invitation and not a rule**, because a backward connector is often right:
 * saving returns to the library, cancelling returns to where it started, and a
 * board that refused those would be refusing the product. What it can say is
 * which ones they are, so the answer is a decision rather than a default.
 *
 * `skips` counts a transition that jumps more than one group forward. Those are
 * the long diagonals: not wrong either, but each one is a step the order could
 * have made adjacent.
 *
 * It is exported so a route can show it, and it is pure so a test can hold the
 * board to it.
 */
export function orderReport(layout: Layout) {
	const column = new Map(layout.frames.map((f) => [f.id, f.column]));

	const backwards: Flow[] = [];
	const skips: Flow[] = [];

	for (const flow of layout.flows) {
		const from = column.get(flow.from);
		const to = column.get(flow.to);
		if (from === undefined || to === undefined) continue;
		if (to < from) backwards.push(flow);
		else if (to - from > 1) skips.push(flow);
	}

	return { backwards, skips, total: layout.flows.length };
}

/**
 * The connectors.
 *
 * They are the only strokes on the page, and that is deliberate rather than an
 * oversight of the no-line rule: here the line IS the information. Nothing else
 * on the board simulates a separation.
 */
export function Flows({ layout }: { layout: Layout }) {
	const byId = new Map(layout.frames.map((f) => [f.id, f]));
	const STROKE = stroke(useCanvasScale());

	/*
	 * The geometry, resolved once for both passes below.
	 *
	 * The line stops on either side of its label rather than running under it, and
	 * the same box is painted behind the word for whatever else crosses it. What
	 * that replaces was a halo — the label stroked in the plane's colour — which up
	 * close was a lumpy blob around the word, the shape of the letters plus a join
	 * at every corner of every glyph.
	 */
	/*
	 * Which connectors go under the board, and in which lane.
	 *
	 * More than one column apart, either way. A neighbour is a short hop that
	 * crosses nothing; anything further crosses every column in between at the
	 * height its frames are at, and the band under the rows is where it goes
	 * instead.
	 *
	 * Lanes are handed out in declaration order and wrap. Two long connectors in
	 * the same lane can still overlap — but they overlap in an empty strip rather
	 * than behind a screen, which is the difference between crowded and lost.
	 */
	let taken = 0;

	const drawn = layout.flows.flatMap((flow) => {
		const from = byId.get(flow.from);
		const to = byId.get(flow.to);
		if (!from || !to) return [];
		const far = Math.abs(to.column - from.column) > 1;
		const lane = far
			? { y: layout.laneTop + (taken++ % LANES) * (LANE_ROOM / LANES) }
			: undefined;
		const { cubic, t } = connector(frameRect(from), frameRect(to), lane);
		const box = labelBox(flow.label, LABEL_SIZE, LABEL_ROOM);
		return [
			{
				key: `${flow.from}-${flow.to}`,
				label: flow.label,
				box,
				...interrupt(cubic, t, box.width),
			},
		];
	});

	return (
		<svg
			aria-hidden
			className="pointer-events-none absolute top-0 left-0 overflow-visible"
			width={layout.bounds.width}
			height={layout.bounds.height}
		>
			<title>Transitions between screens</title>
			<defs>
				<marker
					id="flow-arrow"
					viewBox="0 0 10 10"
					refX="9"
					refY="5"
					markerWidth="5"
					markerHeight="5"
					orient="auto-start-reverse"
				>
					<path d="M0,0 L10,5 L0,10 z" fill="var(--muted-foreground)" />
				</marker>
			</defs>

			{/*
			 * Every line, then every label, and the order is the whole reason this is
			 * two passes instead of one group per connector.
			 *
			 * A label's box only covers what was painted before it. Grouped per
			 * connector, the box protected the word from the lines drawn earlier in
			 * the list and from nothing else — a transition declared further down went
			 * straight through "snippet loaded". SVG has no z-index, so painting order
			 * is the only lever, and the answer is to finish the strokes before
			 * starting the words.
			 */}
			<g opacity={0.75}>
				{drawn.map(({ key, before, after }) => (
					<g key={key}>
						{before ? <path d={before} {...STROKE} /> : null}
						{/* The arrow rides the second piece, so a connector short enough for
						    its label to eat the first still arrives somewhere. */}
						{after ? (
							<path d={after} {...STROKE} markerEnd="url(#flow-arrow)" />
						) : null}
					</g>
				))}
			</g>

			{/* No group opacity on this half, and that is not a detail: it applied to
			    the box as much as to the word, so a line under a 75 % box came through
			    at a quarter strength and the label still had a stroke drawn across it.
			    The lines are faded, the labels are not — which is also the right way
			    round, since a label is read and a line is followed. */}
			<g>
				{drawn.map(({ key, label, at, box }) => (
					<g key={key}>
						<rect
							x={at.x - box.width / 2}
							y={at.y - box.height / 2}
							width={box.width}
							height={box.height}
							fill="var(--canvas-plane)"
						/>
						<text
							x={at.x}
							y={at.y}
							textAnchor="middle"
							dominantBaseline="middle"
							fontSize={LABEL_SIZE}
							fontFamily="var(--font-mono)"
							fill="var(--muted-foreground)"
						>
							{label}
						</text>
					</g>
				))}
			</g>
		</svg>
	);
}

/**
 * A cubic between two boxes, routed by where they sit relative to each other.
 *
 * Three cases and no more: forward to a column on the right, straight down
 * inside a column, and the loop back up — which is the game's six-attempt cycle
 * and therefore has to be drawable, not avoided.
 */
/**
 * How far a sideways connector's control points push out, and it is capped.
 *
 * **Half the distance was the rule and it is what made a long connector
 * unreadable.** A transition spanning ten columns got control points five
 * thousand units out, so the curve left its frame horizontally, ran flat across
 * the entire board at that height, and turned in at the far end — a shape that
 * crosses every group in between at exactly the height the frames are at.
 * Twenty of those on one plane is the screenshot nobody could read.
 *
 * Capped, the curve leaves horizontally, commits to the diagonal early and holds
 * it. It still crosses the board, but at a slope: it is visibly *going
 * somewhere*, and two of them running to different places separate instead of
 * lying on top of each other.
 *
 * 90 is the floor because a neighbouring column is 200 apart and a curve needs
 * enough push to leave and enter square. 260 is the ceiling because it is a
 * little over one column gap — past that the flat part starts again.
 */
function sideways(distance: number) {
	return Math.min(260, Math.max(90, distance / 2));
}

function connector(
	a: Rect,
	b: Rect,
	/** The band under the rows, and which of its lanes this one gets. */
	lane?: { y: number },
): { cubic: Cubic; t: number } {
	const am = { x: a.x + a.width / 2, y: a.y + a.height / 2 };
	const bm = { x: b.x + b.width / 2, y: b.y + b.height / 2 };

	let p0: { x: number; y: number };
	let p1: { x: number; y: number };
	let p2: { x: number; y: number };
	let p3: { x: number; y: number };

	const sameColumn = Math.abs(am.x - bm.x) < 1;

	/*
	 * A long connector leaves the rows entirely.
	 *
	 * **Anything spanning more than one column has to pass behind a screen, and
	 * there is no route through the frames that does not.** Four columns apart is
	 * three columns of phones in between, at exactly the height the two ends are
	 * at. So it drops out of the bottom edge, runs its lane under the board, and
	 * climbs into the bottom edge of the other — visible the whole way, which is
	 * the only thing that makes a line followable.
	 *
	 * Out of the BOTTOM and not the side: a curve leaving sideways and then diving
	 * has to cross its own column's rows to get down. Straight down is the one
	 * direction with nothing in it.
	 */
	if (lane) {
		/*
		 * Down out of the bottom, along the lane, in through the SIDE.
		 *
		 * **Coming back up through the bottom edge was the last place the lines
		 * still crossed the screens.** The band cleared the rows in between, and
		 * then the ascent climbed the target's own column from underneath — behind
		 * every frame stacked below it, which for a target on the top row is three
		 * of them. The route avoided every column but the one it was going to.
		 *
		 * Entering at the left edge — the right edge going backwards — puts the
		 * climb in the gutter beside the column instead of inside it, which is the
		 * same edge a short connector uses and the reason the direction still reads.
		 */
		const forward = bm.x > am.x;
		p0 = { x: am.x, y: a.y + a.height };
		p3 = forward ? { x: b.x, y: bm.y } : { x: b.x + b.width, y: bm.y };

		/*
		 * Solved rather than guessed, after two versions that missed the band.
		 *
		 * A cubic's midpoint is `(y0 + 3·c₁ + 3·c₂ + y₃) / 8`. Holding both controls
		 * at one height `c` and asking for the middle to land on the lane gives
		 * `c = (lane − (y₀ + y₃) / 8) / 0.75`, which is what this is. Pushing the
		 * controls *to* the lane leaves the curve at three quarters of the way
		 * there, which is how the first two attempts ended up bowing through the
		 * frames instead of under them.
		 */
		const belly = (lane.y - (p0.y + p3.y) / 8) / 0.75;
		p1 = { x: p0.x, y: belly };
		p2 = {
			x: forward ? b.x - COLUMN_GAP / 2 : b.x + b.width + COLUMN_GAP / 2,
			y: belly,
		};

		/* The label rides the first descent rather than the middle of the lane,
		   where every long connector's would land on every other one's. */
		return { cubic: [p0, p1, p2, p3], t: 0.12 };
	}

	if (!sameColumn && bm.x > am.x) {
		// Forward: out of the right edge, into the left one.
		p0 = { x: a.x + a.width, y: am.y };
		p3 = { x: b.x, y: bm.y };
		const reach = sideways(p3.x - p0.x);
		p1 = { x: p0.x + reach, y: p0.y };
		p2 = { x: p3.x - reach, y: p3.y };
	} else if (!sameColumn) {
		// Backward, the same thing mirrored. Entering a frame through the edge
		// nearest the one you came from is what makes the direction readable.
		p0 = { x: a.x, y: am.y };
		p3 = { x: b.x + b.width, y: bm.y };
		const reach = sideways(p0.x - p3.x);
		p1 = { x: p0.x - reach, y: p0.y };
		p2 = { x: p3.x + reach, y: p3.y };
	} else if (bm.y > am.y) {
		// Straight down, inside a column.
		p0 = { x: am.x, y: a.y + a.height };
		p3 = { x: bm.x, y: b.y };
		const reach = Math.max(48, (p3.y - p0.y) / 2);
		p1 = { x: p0.x, y: p0.y + reach };
		p2 = { x: p3.x, y: p3.y - reach };
	} else {
		// Back up the same column — the six-attempt loop, and the one route that has
		// to swing clear of the frames stacked between the two ends.
		p0 = { x: a.x, y: am.y };
		p3 = { x: b.x, y: bm.y };
		const reach = 180;
		p1 = { x: p0.x - reach, y: p0.y };
		p2 = { x: p3.x - reach, y: p3.y };
	}

	/*
	 * Where the label sits, and it is not simply the middle of the curve.
	 *
	 * A sideways connector is labelled near where it LEAVES its screen, in the
	 * first gutter it crosses. That reads the way a board is read — you look at a
	 * frame and want to know what goes out of it — and it also settles a
	 * collision: at the middle, a connector spanning two columns lands on the
	 * column in between, straight on top of a vertical connector's own label.
	 * "Sign in" printed through "snippet loaded" that way.
	 *
	 * A vertical connector keeps the middle: its gap holds nothing else.
	 */
	return { cubic: [p0, p1, p2, p3], t: sameColumn ? 0.5 : 0.25 };
}
