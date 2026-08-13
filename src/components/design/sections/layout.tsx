import { Caption, Demo, Doc } from "#/components/design/demo.tsx";
import { Button } from "#/components/ui/button.tsx";
import { Input } from "#/components/ui/input.tsx";
import { Progress } from "#/components/ui/progress.tsx";

/**
 * The one foundation that cannot be shown on a swatch.
 *
 * A colour is judged on a chip, a radius on a square. A gutter is not judged: it
 * is measured, and a measurement needs to be named where it is taken.
 *
 * Hence the colour key, which is the convention of browser inspectors and of any
 * serious interface documentation: one hue per concept, the same from one diagram
 * to the next. The first version tinted everything a single grey — the same for
 * the gutter and for the gaps — and the result read like a corrupted screenshot.
 * One grey cannot carry three meanings; three colours can, provided they are
 * declared once and never reused elsewhere.
 *
 * These colours come from the product palette but take no role in it: `--blue` is
 * explicitly held in reserve in `styles.css`, and green and amber serve here only
 * to annotate a page absent from production. The colour is what marks this as
 * scaffolding: a dimension a reader is asked to measure, not a screen they use.
 *
 * They only ever FILL, never write — the palette rule, which holds here as
 * elsewhere. Dimensions and labels stay in `foreground`: in hue, red would drop
 * to APCA -39.7 and blue to -41.3 on a dark background. The chip carries the
 * colour, the word only has to be legible.
 */

type Role = "content" | "gutter" | "gap" | "forbidden";

type Tint = {
	word: string;
	says: string;
	fill: string;
	stroke: string;
};

/**
 * The key, written once.
 *
 * There is deliberately no hue for margin, although the box model has one
 * everywhere else. That is the repository's rule made visible through an absence:
 * gaps are set with `gap` on the parent, never with a margin on the child.
 */
const LEGEND: Record<Role, Tint> = {
	content: {
		word: "content",
		says: "the width actually usable",
		fill: "bg-blue/15",
		stroke: "outline outline-blue/60 -outline-offset-1",
	},
	gutter: {
		word: "gutter",
		says: "a container's inner space, its padding",
		fill: "bg-green/25",
		stroke: "outline outline-green/60 -outline-offset-1",
	},
	gap: {
		word: "gap",
		says: "between two sibling blocks, set by gap on the parent",
		fill: "bg-amber/25",
		stroke: "outline outline-amber/60 -outline-offset-1",
	},
	forbidden: {
		word: "forbidden",
		says: "a half step, a margin on the child, a breakpoint",
		fill: "bg-red/25",
		stroke: "outline outline-red/60 -outline-offset-1",
	},
};

const ORDER: Role[] = ["content", "gutter", "gap", "forbidden"];

/** Surplus is not a concept, it is an absence. Dashed stroke and no tint: it
 *  must not look like it is something. */
const SURPLUS =
	"outline outline-dashed outline-muted-foreground/40 -outline-offset-1";

type Zone = {
	/** Both gutters carry the same dimension, so the render key cannot be the
	 *  label. */
	id: string;
	/** Width in pixels. `null` for the variable share, which takes the rest. */
	px: number | null;
	label: string;
	role: Role | "surplus";
};

/**
 * A ruler at 1:1 scale.
 *
 * Two stacked rows of matching widths: the zones above, their dimensions below.
 * That is the convention of a dimensioned drawing — the number is centred on what
 * it measures, it does not float in a legend you would have to cross-reference by
 * hand.
 *
 * Dimensions stay in `foreground` rather than in their zone's hue: position is
 * what ties them to what they measure, and the palette is never written as
 * text.
 */
function Ruler({ zones, width }: { zones: Zone[]; width?: number }) {
	const template = (z: Zone) => (z.px === null ? { flex: 1 } : { width: z.px });

	return (
		<div
			className="flex shrink-0 flex-col gap-2"
			style={width ? { width } : undefined}
		>
			<div className="flex h-16">
				{zones.map((z) => (
					<div
						key={z.id}
						style={template(z)}
						className={`rounded-[var(--radius-tick)] ${
							z.role === "surplus"
								? SURPLUS
								: `${LEGEND[z.role].fill} ${LEGEND[z.role].stroke}`
						}`}
					/>
				))}
			</div>
			<div className="flex">
				{zones.map((z) => (
					<Caption
						key={z.id}
						style={template(z)}
						className="block overflow-hidden text-center text-foreground"
					>
						{z.label}
					</Caption>
				))}
			</div>
		</div>
	);
}

/**
 * 375 px: the column does not reach its ceiling, it takes everything.
 *
 * The 327 px in the middle are not written as a width, they are what remains —
 * the zone is on `flex: 1`. A hardcoded width here would become wrong at the
 * first change to the gutter, with nothing to signal it.
 */
const NARROW: Zone[] = [
	{ id: "g1", px: 24, label: "24", role: "gutter" },
	{ id: "content", px: null, label: "327", role: "content" },
	{ id: "g2", px: 24, label: "24", role: "gutter" },
];

/**
 * Beyond 448: the variable share sits at the edges, the middle column is fixed.
 * The ruler takes the page width rather than an invented desktop width — which is
 * precisely what it demonstrates.
 */
const WIDE: Zone[] = [
	{ id: "surplus-l", px: null, label: "unused", role: "surplus" },
	{ id: "g1", px: 24, label: "24", role: "gutter" },
	{ id: "content", px: 400, label: "400", role: "content" },
	{ id: "g2", px: 24, label: "24", role: "gutter" },
	{ id: "surplus-r", px: null, label: "unused", role: "surplus" },
];

/**
 * The game screen, annotated.
 *
 * The parent carries the tint, the children are opaque: whatever stays coloured
 * IS the space, at the token's exact value. No dimension is drawn on top, because
 * a drawn dimension is a second source that lies the moment the token changes.
 *
 * A node cannot carry two backgrounds. The tint always belongs to the parent, the
 * opacity always to the child.
 */
function AnnotatedScreen() {
	return (
		<div
			style={{ width: 375 }}
			className="shrink-0 overflow-hidden rounded-lg outline outline-separator -outline-offset-1"
		>
			{/* Green only shows as a ring: the column it surrounds is repainted by
			    the content tints. */}
			<div
				className={`mx-auto w-full max-w-column p-gutter ${LEGEND.gutter.fill}`}
			>
				{/* Two distinct channels on one block, so two readable pieces of
				    information: the blue stroke outlines the content, the amber fill
				    covers its gaps. */}
				<div
					className={`flex flex-col gap-6 ${LEGEND.gap.fill} ${LEGEND.content.stroke}`}
				>
					{/* Two stand-ins for whatever this screen's dominant block turns
					    out to be. What is being measured is the channels around them —
					    the gutter, the gaps, the column — and those do not depend on
					    what fills them. */}
					<div className="bg-background">
						<div className="h-40 rounded-lg bg-surface-raised" />
					</div>
					<div className="bg-background">
						<Progress value={35} />
					</div>
					<div className={`flex flex-col gap-3 ${LEGEND.gap.fill}`}>
						<Input placeholder="Title or artist" readOnly />
						{/* The pills are opaque through their own background. Adding
						    `bg-background` would override the disabled state's. */}
						<div className={`flex gap-3 ${LEGEND.gap.fill}`}>
							<Button className="flex-1" disabled>
								Confirm
							</Button>
							<Button variant="secondary">Cancel</Button>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
}

const STEPS: [number, string][] = [
	[4, "what belongs to one object, a label and its field"],
	[8, "two lines of the same block"],
	[12, "two neighbouring controls, the rows of a list"],
	[16, "two blocks in the same section"],
	[24, "the gutter, and two sections of one screen"],
	[32, "two regions nothing connects"],
];

export function LayoutDoc() {
	return (
		<Doc
			id="layout"
			name="Layout"
			usage={
				<>
					A single 448 px column, whose content is <b>400 px at most</b> —
					Tailwind preflight sets <code>box-sizing: border-box</code>, so both
					gutters sit inside it, and 400 is the number to keep in mind when
					sizing anything. Gaps hold to a 4 px grid. There is no breakpoint, and
					that is a decision rather than an unfinished job. The reasons live in{" "}
					<code>docs/layout.md</code>, the measurements live here.
				</>
			}
		>
			<Demo
				title="Key"
				note="the same from one diagram to the next"
				plain
				stack
				footer={
					<>
						There is no tint for margin, although the box model has one
						everywhere else. That absence is deliberate: gaps are set with{" "}
						<code>gap</code> on the parent, never with a margin on the child.
						Only the parent knows what it is assembling; a margin carried by the
						child follows it everywhere else, where it is wrong.
					</>
				}
			>
				<div className="flex w-full flex-col gap-3">
					{ORDER.map((role) => (
						<div key={role} className="flex items-center gap-4">
							<div
								className={`h-6 w-16 shrink-0 rounded-[var(--radius-tick)] ${LEGEND[role].fill} ${LEGEND[role].stroke}`}
							/>
							<Caption className="w-24 shrink-0 text-foreground">
								{LEGEND[role].word}
							</Caption>
							<span className="text-[0.6875rem] text-muted-foreground">
								{LEGEND[role].says}
							</span>
						</div>
					))}
				</div>
			</Demo>

			<Demo
				title="Column, on a phone"
				note="375 px, at 1:1"
				plain
				stack
				className="overflow-x-auto"
				footer={
					<>
						Below 448 px the column takes the full width and its content drops
						to <b>327 px</b>. The gutter does not move: a shrinking gutter needs
						a breakpoint, and the first one calls for a second.
					</>
				}
			>
				<Ruler zones={NARROW} width={375} />
			</Demo>

			<Demo
				title="Column, beyond 448"
				note="this ruler takes the page width"
				plain
				stack
				className="overflow-x-auto"
				footer={
					<>
						<span className="block">
							The column stops growing and centres. What remains on either side
							is used by nothing, and that is intended: a 900 px input is harder
							to aim at than a 400 px one, and six rows of attempts across a
							desktop width become text lost in the middle of emptiness.
						</span>
						<span className="block">
							This ruler has no fixed width, it takes the page's. That is
							exactly what it demonstrates:{" "}
							<b>beyond 448 px, the available width has no effect</b>. Widening
							the window lengthens both ends, never the middle.
						</span>
					</>
				}
			>
				<Ruler zones={WIDE} />
			</Demo>

			<Demo
				title="The annotated screen"
				note="375 px, at 1:1"
				plain
				stack
				className="overflow-x-auto"
				footer={
					<>
						Green only shows as a ring: that is the 24 px gutter, and nothing
						else. Amber survives only between blocks, at 24, 12 and 12 px.
						Nothing is drawn on top of the render — the tints sit on the
						containers and the blocks cover them, so a token change moves the
						annotation with it.
					</>
				}
			>
				<AnnotatedScreen />
			</Demo>

			<Demo
				title="Scale"
				note="six steps, nothing between them"
				plain
				stack
				footer={
					<>
						Half steps are convenient the moment you write them and invisible
						afterwards: nobody tells 10 px from 12 px on a screen, but everybody
						sees that three blocks meant to be identical are not. Hence the last
						row, in red. It is the only use of that colour in the section, and
						it marks what should never make it through review.
					</>
				}
			>
				<div className="flex w-full flex-col gap-3">
					{STEPS.map(([px, use]) => (
						<div
							key={px}
							className="grid grid-cols-[2rem_2rem_1fr] items-center gap-4"
						>
							<Caption className="text-foreground">{px}</Caption>
							<div
								className={`h-3 rounded-[var(--radius-tick)] ${LEGEND.gap.fill} ${LEGEND.gap.stroke}`}
								style={{ width: px }}
							/>
							<span className="text-[0.6875rem] text-muted-foreground">
								{use}
							</span>
						</div>
					))}

					<div className="grid grid-cols-[2rem_2rem_1fr] items-center gap-4">
						<Caption className="text-foreground">10</Caption>
						<div
							className={`h-3 rounded-[var(--radius-tick)] ${LEGEND.forbidden.fill} ${LEGEND.forbidden.stroke}`}
							style={{ width: 10 }}
						/>
						<span className="text-[0.6875rem] text-muted-foreground">
							a half step, forbidden, just like 6, 14 and 28
						</span>
					</div>
				</div>
			</Demo>

			<Demo
				title="Control height"
				note="the button and the field meet"
				plain
				stack
				footer={
					<>
						48 px, set by <code>h-control</code> on both. The height is what
						sits on the grid, never the vertical padding that would produce it:
						shadcn writes <code>px-5 py-3.5</code>, which gave 47 px here and
						stopped landing right at the first adjustment to the text size.
						Horizontal padding stays free — it carries no promise of alignment.
					</>
				}
			>
				<div
					className={`flex w-full max-w-column items-center gap-3 ${LEGEND.gap.fill} ${LEGEND.content.stroke}`}
				>
					<Input placeholder="Title" readOnly />
					<Button>Submit</Button>
				</div>
			</Demo>

			<Demo
				title="No breakpoints"
				footer={
					<>
						<span className="block">
							The repository does not contain a single <code>sm:</code> or{" "}
							<code>md:</code> written for the product. The few that exist sit
							in shadcn primitives taken as-is, and this catalog page is their
							only consumer.
						</span>
						<span className="block">
							A <code>md:</code> appearing in product code is therefore a
							signal: it means a second layout has been introduced. That is a
							product decision and not a CSS one, and it starts with a change to{" "}
							<code>docs/layout.md</code>.
						</span>
					</>
				}
			/>
		</Doc>
	);
}
