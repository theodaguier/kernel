import { Caption } from "#/components/design/demo.tsx";
import { COLUMNS, EXTERNALS } from "#/config/schema-board.ts";
import { cn } from "#/lib/utils.ts";
import type { Rect } from "../prototype/canvas.tsx";
import { type Cubic, interrupt, labelBox } from "../prototype/curve.ts";
import { EDGES, type Edge, TABLES, type Table } from "./model.ts";

/**
 * The data model, laid out.
 *
 * `model.ts` reads the schema; this file decides where the tables sit and how
 * the links between them are drawn. The split is the same one the flow board
 * makes: nothing here knows what a validator is, and nothing there knows what a
 * pixel is.
 *
 * Geometry is computed once, at module load, for the reason the flow board's is
 * — the canvas reframes whenever its bounds change identity, so a layout rebuilt
 * on every render would fight every pan the moment it landed.
 */

/**
 * Wide enough for the longest row on the board, which is `games.status`: four
 * literals in a union, printed rather than summarised. A narrower card would
 * have cost the end of that type, and the four values ARE the state machine.
 */
const NODE_WIDTH = 560;
/** Name, then two lines of purpose. Fixed, so a row's y is arithmetic. */
const HEAD_HEIGHT = 112;
const ROW_HEIGHT = 34;
/** The band of indexes at the foot of a table: its own padding, then its rows. */
const INDEX_HEAD = 52;
const INDEX_ROW = 26;
/** Below the last field, before the band. */
const BODY_TAIL = 16;
/** An external's body: what the reader has to be told rather than shown. */
const EXTERNAL_BODY = 96;

/** Wide enough to hold a link and its label without either touching a card. */
const COLUMN_GAP = 260;
const ROW_GAP = 96;

/** A link's label, and the air left around it where the line stops. */
const LABEL_SIZE = 17;
const LABEL_ROOM = 28;

/** The stroke both halves of a link share. The dash is added per link. */
const STROKE = {
	fill: "none",
	stroke: "var(--muted-foreground)",
	strokeWidth: 2,
} as const;

type Node = {
	id: string;
	x: number;
	y: number;
	width: number;
	height: number;
} & (
	| { kind: "table"; table: Table }
	| { kind: "external"; name: string; purpose: string; detail: string }
);

function tableHeight(table: Table) {
	const band = table.indexes.length
		? INDEX_HEAD + table.indexes.length * INDEX_ROW
		: 0;
	return HEAD_HEIGHT + table.fields.length * ROW_HEIGHT + BODY_TAIL + band;
}

function build() {
	const byId = new Map<string, Node>();

	for (const external of EXTERNALS) {
		byId.set(external.id, {
			id: external.id,
			kind: "external",
			name: external.name,
			purpose: external.purpose,
			detail: external.detail,
			x: 0,
			y: 0,
			width: NODE_WIDTH,
			height: HEAD_HEIGHT + EXTERNAL_BODY,
		});
	}

	for (const table of TABLES) {
		byId.set(table.id, {
			id: table.id,
			kind: "table",
			table,
			x: 0,
			y: 0,
			width: NODE_WIDTH,
			height: tableHeight(table),
		});
	}

	const placed = new Set(COLUMNS.flat());
	const columns = [
		...COLUMNS,
		// Whatever the layout above has not heard of.
		[...byId.keys()].filter((id) => !placed.has(id)),
	].filter((column) => column.some((id) => byId.has(id)));

	// Two passes: the columns are measured, then centred against the tallest one.
	// A column of one card hanging from the top edge reads as a card that was
	// forgotten rather than one that is alone.
	const heights = columns.map((column) =>
		column
			.map((id) => byId.get(id))
			.filter((node) => node !== undefined)
			.reduce((total, node, i) => total + node.height + (i ? ROW_GAP : 0), 0),
	);
	const tallest = Math.max(...heights);

	const nodes: Node[] = [];
	for (const [c, column] of columns.entries()) {
		let y = (tallest - heights[c]) / 2;
		for (const id of column) {
			const node = byId.get(id);
			if (!node) continue;
			const placedNode = { ...node, x: c * (NODE_WIDTH + COLUMN_GAP), y };
			byId.set(id, placedNode);
			nodes.push(placedNode);
			y += node.height + ROW_GAP;
		}
	}

	// The cards and nothing else: with no heading above the first row, the board
	// starts where the board starts, and "fit" frames what there is to look at.
	const bounds: Rect = {
		x: 0,
		y: 0,
		width: (columns.length - 1) * (NODE_WIDTH + COLUMN_GAP) + NODE_WIDTH,
		height: tallest,
	};

	return { nodes, byId, bounds };
}

const BOARD = build();

export const bounds = BOARD.bounds;

/**
 * Where a link attaches, in canvas coordinates.
 *
 * A field, when the link comes from one: that is the whole difference between a
 * diagram and a picture of one. `games` points at `tracks` through `trackId` and
 * at nothing else, and the line has to leave the row that says so. A link with no
 * field named lands on the card's head, which is where a table is named.
 */
function anchor(nodeId: string, field?: string) {
	const node = BOARD.byId.get(nodeId);
	if (!node) return null;
	if (node.kind !== "table" || field === undefined) {
		return { node, y: node.y + HEAD_HEIGHT / 2 };
	}
	const index = node.table.fields.findIndex((f) => f.name === field);
	if (index < 0) return { node, y: node.y + HEAD_HEIGHT / 2 };
	return {
		node,
		y: node.y + HEAD_HEIGHT + index * ROW_HEIGHT + ROW_HEIGHT / 2,
	};
}

/**
 * A cubic between two cards, routed by which side of the source the target is
 * on. Three cases, like the flow board's, and for the same reason: a line that
 * enters through the edge nearest where it came from is a line you can follow.
 */
function link(
	from: { node: Node; y: number },
	to: { node: Node; y: number },
): Cubic {
	if (to.node.x > from.node.x) {
		const p0 = { x: from.node.x + from.node.width, y: from.y };
		const p3 = { x: to.node.x, y: to.y };
		const reach = Math.max(90, (p3.x - p0.x) / 2);
		return [p0, { x: p0.x + reach, y: p0.y }, { x: p3.x - reach, y: p3.y }, p3];
	}

	if (to.node.x < from.node.x) {
		const p0 = { x: from.node.x, y: from.y };
		const p3 = { x: to.node.x + to.node.width, y: to.y };
		const reach = Math.max(90, (p0.x - p3.x) / 2);
		return [p0, { x: p0.x - reach, y: p0.y }, { x: p3.x + reach, y: p3.y }, p3];
	}

	// The same column: out of the left edge and back into it, swinging clear of
	// whatever is stacked between the two ends. The gutter is 260 wide and the
	// swing is 140, so the loop stays inside it and never crosses a card.
	const p0 = { x: from.node.x, y: from.y };
	const p3 = { x: to.node.x, y: to.y };
	return [p0, { x: p0.x - 140, y: p0.y }, { x: p3.x - 140, y: p3.y }, p3];
}

/**
 * The links.
 *
 * They are the only strokes on the plane, which is the flow board's rule and the
 * same exception to the no-line rule: here the line IS the information.
 *
 * Solid where the database checks the link, dashed where nothing does. That
 * distinction is the one thing an ERD of this schema has to carry: `trackId` is a
 * reference Convex refuses to break, `userId` is a string from a component and
 * `date` is a day written twice, and no amount of typing makes the last two safe.
 */
function Links() {
	/*
	 * The geometry, resolved once for both passes below.
	 *
	 * The label sits at the middle of the link, the line stops on either side of
	 * it, and the same box is painted behind the word for whatever else crosses
	 * it. `LABEL_ROOM` on top of the text's own width is the air between a word
	 * and the stroke it interrupts.
	 */
	const drawn = EDGES.flatMap((edge: Edge) => {
		const from = anchor(edge.from.table, edge.from.field);
		const to = anchor(edge.to.node, edge.to.field);
		if (!from || !to) return [];
		const box = labelBox(edge.label, LABEL_SIZE, LABEL_ROOM);
		return [
			{
				key: `${edge.from.table}.${edge.from.field}-${edge.to.node}`,
				label: edge.label,
				enforced: edge.enforced,
				box,
				...interrupt(link(from, to), 0.5, box.width),
			},
		];
	});

	return (
		<svg
			aria-hidden
			className="pointer-events-none absolute top-0 left-0 overflow-visible"
			width={BOARD.bounds.width}
			height={BOARD.bounds.height}
		>
			<title>Links between tables</title>
			<defs>
				<marker
					id="link-arrow"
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

			{/* Every line, then every label. A label's box only covers what was
			    painted before it, and SVG has no z-index — grouped per link, a box
			    would protect its word from the links declared above it and from
			    nothing else. */}
			<g opacity={0.75}>
				{drawn.map(({ key, before, after, enforced }) => {
					const stroke = {
						...STROKE,
						strokeDasharray: enforced ? undefined : "8 8",
					};
					return (
						<g key={key}>
							{before ? <path d={before} {...stroke} /> : null}
							{/* The arrow rides the second piece, so a link short enough for
							    its label to eat the first still arrives somewhere. */}
							{after ? (
								<path d={after} {...stroke} markerEnd="url(#link-arrow)" />
							) : null}
						</g>
					);
				})}
			</g>

			{/* No group opacity on this half: it would apply to the box as much as to
			    the word, and a line under a 75 % box comes through at a quarter
			    strength. The lines are faded, the labels are not. */}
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

/** A field, on the template every table repeats. */
function Field({
	name,
	type,
	optional,
	system,
}: {
	name: string;
	type: string;
	optional: boolean;
	system: boolean;
}) {
	return (
		<div
			className="flex items-center justify-between gap-6 px-6"
			style={{ height: ROW_HEIGHT }}
		>
			{/*
			 * The two fields Convex writes itself keep the muted tone: they are on
			 * every table, so making them read as loudly as a declared field would
			 * make every card start with two lines nobody chose.
			 */}
			<span
				className={cn(
					"shrink-0 font-mono text-[0.9375rem]",
					system ? "text-muted-foreground" : "text-foreground",
				)}
			>
				{name}
			</span>
			{/* The type is the one that gives way when the row is too narrow. A union
			    of four literals is long, and the card is sized to hold the longest of
			    them — but if a longer one ever lands here, losing the end of a type
			    beats losing the name of the field it belongs to. */}
			<span className="truncate font-mono text-[0.9375rem] text-muted-foreground">
				{type}
				{optional ? "?" : ""}
			</span>
		</div>
	);
}

function TableCard({ node, table }: { node: Node; table: Table }) {
	return (
		<div
			className="flex flex-col overflow-hidden rounded-lg bg-background shadow-overlay"
			style={{ height: node.height }}
		>
			{/* The head is the one surface on the card, and it is what a link lands
			    on when it means the table rather than one of its fields. */}
			{/* Fixed height and clipped, because every field row's y is arithmetic from
			    it and a link attaches to that number. The purposes are written to two
			    lines for that reason; a third would be cut here rather than pushed
			    over the first field. */}
			<header
				className="flex shrink-0 flex-col overflow-hidden bg-surface px-6 pt-5"
				style={{ height: HEAD_HEIGHT }}
			>
				<span className="font-mono text-[1.375rem] text-foreground leading-none">
					{table.name}
				</span>
				<p className="mt-3 text-[0.9375rem] text-muted-foreground leading-[1.4]">
					{table.purpose}
				</p>
			</header>

			{table.fields.map((field) => (
				<Field key={field.name} {...field} />
			))}

			{table.indexes.length ? (
				/* At the foot and on a raised surface, because an index is not a field:
				   it is what the table can be READ by, and the two lists answer
				   different questions. `mt-auto` pins the band to the bottom so a card
				   whose measured height differs from the computed one by a pixel does
				   not show it as a gap in the middle. */
				<div className="mt-auto bg-surface-raised px-6 pt-4 pb-4">
					<Caption>Indexes</Caption>
					{table.indexes.map((index) => (
						<div
							key={index.name}
							className="flex items-center justify-between gap-6"
							style={{ height: INDEX_ROW }}
						>
							<span className="shrink-0 font-mono text-[0.875rem] text-foreground">
								{index.name}
							</span>
							<span className="truncate font-mono text-[0.875rem] text-muted-foreground">
								{index.fields.join(", ")}
							</span>
						</div>
					))}
				</div>
			) : null}
		</div>
	);
}

/**
 * Something this schema depends on and does not contain.
 *
 * It carries no field list, and that absence is the point: a card with rows
 * would claim the tables are readable from here, and they are not.
 */
function ExternalCard({
	node,
	name,
	purpose,
	detail,
}: {
	node: Node;
	name: string;
	purpose: string;
	detail: string;
}) {
	return (
		<div
			className="flex flex-col overflow-hidden rounded-lg bg-surface shadow-overlay"
			style={{ height: node.height }}
		>
			<header
				className="flex flex-col px-6 pt-5"
				style={{ height: HEAD_HEIGHT }}
			>
				<div className="flex items-baseline justify-between gap-4">
					<span className="font-mono text-[1.375rem] text-foreground leading-none">
						{name}
					</span>
					<Caption>Convex component</Caption>
				</div>
				<p className="mt-3 text-[0.9375rem] text-muted-foreground leading-[1.4]">
					{purpose}
				</p>
			</header>
			<p className="px-6 text-[0.9375rem] text-muted-foreground leading-[1.4]">
				{detail}
			</p>
		</div>
	);
}

export function SchemaBoard() {
	return (
		<>
			<Links />

			{/*
			 * No heading and no legend, and both were here.
			 *
			 * The heading printed "Data model" to someone who had just clicked Data
			 * model. The legend explained that a solid line is a checked reference and
			 * a dashed one is not — to a board whose four links are already labelled
			 * `reference`, `subject` and `same day`. The dash reinforces the word it
			 * sits next to; it is not a code that needs a key, and a key for it is a
			 * manual printed on the product.
			 *
			 * The flow board keeps ITS headings because they carry something the
			 * frames do not say: which group a column belongs to.
			 */}
			{BOARD.nodes.map((node) => (
				<div
					key={node.id}
					className="absolute"
					style={{ left: node.x, top: node.y, width: node.width }}
					data-frame={node.id}
				>
					{node.kind === "table" ? (
						<TableCard node={node} table={node.table} />
					) : (
						<ExternalCard
							node={node}
							name={node.name}
							purpose={node.purpose}
							detail={node.detail}
						/>
					)}
				</div>
			))}
		</>
	);
}
