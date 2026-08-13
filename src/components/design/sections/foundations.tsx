import type * as React from "react";

import {
	Caption,
	Demo,
	Doc,
	SpecRow as Row,
	SpecTable,
} from "#/components/design/demo.tsx";
import { Button } from "#/components/ui/button.tsx";

/**
 * A colour swatch, on the same template across the three tables.
 *
 * `--radius-tick` rather than `rounded-md`. The medium radius of 14 px belongs to
 * fields and insets: a swatch borrowing it takes the shape of a control, and on a
 * short band it reads as a sweet rather than a measurement. The graduation radius
 * is the right one — a swatch is exactly that, a graduation on a scale.
 *
 * The outline stays on the five vivid hues, where it is invisible, rather than
 * being conditional: without it the dark neutrals of the Surfaces table would
 * vanish into the canvas, and a swatch with two shapes depending on its contents
 * is no longer a template.
 */
function Swatch({ token }: { token: string }) {
	return (
		<div
			className="h-7 rounded-[var(--radius-tick)] outline outline-separator -outline-offset-1"
			style={{ background: `var(--${token})` }}
		/>
	);
}

/* The first two columns share one template across the three tables. They follow
   each other in the same section: a name and a swatch shifting from one table to
   the next would read as three unrelated tables. */
const COLS_SURFACES = "7.5rem 8rem 4rem 4rem 1fr";
const COLS_PALETTE = "7.5rem 8rem 7rem 5rem 1fr";
const COLS_ROLES = "7.5rem 8rem 9rem 1fr";

/**
 * The neutrals, and their lightness in both themes.
 *
 * Every one of these surfaces is at chroma 0: lightness describes them ENTIRELY,
 * so it is the only value worth a column. Reading it in both themes makes the
 * inversion verifiable rather than asserted — and surfaces the fact that
 * `surface-raised` and `disabled` share a value in both, which is intended and
 * argued in `styles.css`.
 */
const SURFACES: [string, number, number, string][] = [
	["background", 0.16, 0.95, "the canvas"],
	["surface", 0.22, 1, "the card"],
	["surface-raised", 0.26, 0.915, "field, nested inset"],
	["control", 0.32, 0.885, "secondary pill"],
	["control-hover", 0.4, 0.835, "secondary pill, hover"],
	["track", 0.34, 0.84, "unspent progress"],
	["primary", 0.98, 0.18, "dominant action"],
	["disabled", 0.26, 0.915, "inert control"],
];

/** Decimal comma, and no padding zeros: `1.000` would read as a precision that
 *  does not exist. */
const l = (n: number) =>
	n
		.toFixed(3)
		.replace(/\.?0+$/, "")
		.replace(".", ",");

/**
 * A hue, its measurement as text, its verdict.
 *
 * The APCA values are those of the DARK theme, on `--surface` — the unfavourable
 * case, and the only one where the trade-off plays out. In light, the five hues
 * land between 74 and 75 on the card, so all of them are legible.
 */
const HUES: [string, number, string][] = [
	["red", -39.7, "danger"],
	["amber", -63.2, "playhead"],
	["green", -68.4, "success"],
	["blue", -41.3, "reserve"],
	["violet", -26.2, "reserve"],
];

/** The APCA threshold for non-body text. Below it, a hue can only fill. */
const THRESHOLD = 60;

const ROLES: [string, string, string][] = [
	["success", "--green", "victory, and nothing else"],
	["danger", "--red", "signing out, errors"],
	["playhead", "--amber", "the progress ring"],
];

export function ColorsDoc() {
	return (
		<Doc
			id="colors"
			name="Colors"
			usage={
				<>
					<b>Achromatic</b> neutrals, chroma 0. This is not shadcn's{" "}
					<code>zinc</code>, whose greys carry 0.004 to 0.016 of chroma around
					hue 285 and visibly lean blue. In light theme the scale inverts: the
					canvas becomes grey and the card becomes pure white. Either way, the
					card moves away from the canvas toward the edge of the range.
				</>
			}
		>
			<Demo
				title="Surfaces"
				note="chroma 0, so lightness describes them entirely"
				plain
				footer={
					<>
						The two lightness columns make the inversion verifiable rather than
						asserted: the canvas goes from 0.16 to 0.95, the card from 0.22 to
						1, and in both directions{" "}
						<b>
							the card moves away from the canvas toward the edge of the range
						</b>
						. They also show that <code>surface-raised</code> and{" "}
						<code>disabled</code> share a value in both themes. That is not a
						duplicate to merge: two roles sharing a value remain two roles, and
						the day one moves the other must not follow by accident.
					</>
				}
			>
				<SpecTable
					cols={COLS_SURFACES}
					headers={["surface", "preview", "dark", "light", "role"]}
				>
					{SURFACES.map(([name, sombre, clair, role]) => (
						<Row key={name} cols={COLS_SURFACES}>
							<Caption className="text-foreground">{name}</Caption>
							<Swatch token={name} />
							<Caption className="text-foreground">{l(sombre)}</Caption>
							<Caption className="text-foreground">{l(clair)}</Caption>
							<span className="text-[0.6875rem] text-muted-foreground">
								{role}
							</span>
						</Row>
					))}
				</SpecTable>
			</Demo>

			<Demo
				title="Palette"
				note="one step per hue, and the measurement that decides its use"
				plain
				footer={
					<>
						<span className="block">
							There used to be two steps per hue. This board showed them side by
							side, and it is what settled the matter: measured in APCA on the
							card, amber moved from -64.1 to -63.2 between its two steps, and
							green from -64.1 to -68.4 —{" "}
							<b>
								less than a point for one, and for the other a supposed "mark"
								step that read better than the "text" step
							</b>
							. Two values you cannot tell apart are not two steps, they are two
							chances to get it wrong.
						</span>
						<span className="block">
							What the merge costs sits in the right-hand column. The second
							step existed because red, blue and violet cannot be vivid and
							legible at once on a dark background: sRGB does not allow it.
							Hence the rule that replaces it, easier to hold —{" "}
							<b>the palette fills, it does not write</b>. An icon, a bar, a
							ring, a background, never a label. The one exception is{" "}
							<code>danger</code>, and even there the meaning does not rest on
							colour alone.
						</span>
						<span className="block">
							The measurements above are the dark theme's, the unfavourable
							case. In light theme the five hues hold between 74 and 75, because
							on white a hue can be dark and saturated at the same time.
						</span>
					</>
				}
			>
				{/* The headers name the two columns carrying the trade-off: what the hue
				    is worth when it fills, and what it is worth when it writes. Without
				    them the second sample looks like decoration rather than a
				    counter-proof. */}
				<SpecTable
					cols={COLS_PALETTE}
					headers={["hue", "as fill", "as text", "apca", "role"]}
				>
					{HUES.map(([h, lc, role]) => {
						const passes = Math.abs(lc) >= THRESHOLD;
						return (
							<Row key={h} cols={COLS_PALETTE}>
								<Caption className="text-foreground">{h}</Caption>
								<Swatch token={h} />
								{/* The hue written as text, at its real size of use. The reader
								    does not have to trust the measurement, they see it. */}
								<span
									className="text-[0.8125rem]"
									style={{ color: `var(--${h})` }}
								>
									Sign out
								</span>
								<Caption
									className={
										passes ? "text-foreground" : "text-muted-foreground"
									}
								>
									{lc.toFixed(1)}
								</Caption>
								<span className="text-[0.6875rem] text-muted-foreground">
									{role}
									{passes ? "" : ", fill only"}
								</span>
							</Row>
						);
					})}
				</SpecTable>
			</Demo>

			<Demo
				title="Roles"
				note="one hue, one meaning"
				plain
				footer={
					<>
						<b>Blue and violet have no role.</b> They are defined so that the
						day a feature asks for one, nobody invents a blue outside the
						system. There is no <code>--warning</code> either, and its absence
						is a decision to re-take rather than inherit: a product with no
						warning state should not carry a warning colour waiting to be
						applied.
					</>
				}
			>
				<SpecTable
					cols={COLS_ROLES}
					headers={["role", "preview", "source", "use"]}
				>
					{ROLES.map(([name, src, use]) => (
						<Row key={name} cols={COLS_ROLES}>
							<Caption className="text-foreground">{name}</Caption>
							<Swatch token={name} />
							<span className="font-mono text-[0.6875rem] text-muted-foreground">
								{src}
							</span>
							<span className="text-[0.6875rem] text-muted-foreground">
								{use}
							</span>
						</Row>
					))}
				</SpecTable>
			</Demo>
		</Doc>
	);
}

export function RadiusDoc() {
	const SCALE: [string, string, string][] = [
		["rounded-lg", "20", "cards and panels"],
		["rounded-md", "14", "fields, insets, thumbnails"],
		["rounded-sm", "8", "skeletons"],
		["rounded-[var(--radius-tick)]", "3", "segments and graduations"],
		["rounded-full", "999", "pills"],
	];

	return (
		<Doc
			id="radius"
			name="Radius"
			usage={
				<>
					One scale only, derived from a base radius. Two components of the same
					nature at two different radii read as carelessness. shadcn normally
					derives four steps at ∓4/2/0/+4 px, which here would put{" "}
					<code>rounded-md</code> at 18 px and make the whole interface soft.
					The derivation is replaced, and <code>xl</code> falls back onto{" "}
					<code>lg</code>: there is no fourth step to invent.
				</>
			}
		>
			<Demo title="Scale">
				{SCALE.map(([cls, px, role]) => (
					<div key={px} className="flex flex-col items-center gap-2">
						<div className={`size-16 bg-control ${cls}`} />
						<Caption className="text-foreground">{px}</Caption>
						<span className="max-w-[7rem] text-center text-[0.6875rem] text-muted-foreground">
							{role}
						</span>
					</div>
				))}
			</Demo>
		</Doc>
	);
}

export function FocusAndMotionDoc() {
	return (
		<Doc
			id="focus"
			name="Focus and motion"
			usage={
				<>
					Three rules that cut across every component and are therefore set
					nowhere in particular. They apply everywhere, including to a component
					the CLI adds tomorrow.
				</>
			}
		>
			<Demo
				title="Focus"
				note="tab here rather than click"
				stack
				footer={
					<>
						A crisp 2 px line, set 2 px away from the control. Never shadcn's
						blurred ring — <code>ring-[3px] ring-ring/50</code> plus a border —
						which dissolves on a white pill. The 2 px offset drops the ring onto
						the canvas, where <code>foreground</code> cuts through in both
						themes. The rule is set once on <code>:focus-visible</code> in{" "}
						<code>styles.css</code>, and removed from every component.
					</>
				}
			>
				<div className="flex flex-wrap gap-3">
					<Button>Dominant pill</Button>
					<Button variant="secondary">Secondary pill</Button>
				</div>
			</Demo>

			<Demo
				title="Disabled"
				stack
				footer={
					<>
						Through tokens, never through opacity. Opacity washes out the
						background <b>and</b> the text, dropping contrast below AA. This is
						not a marginal case here:{" "}
						<b>Submit disabled is the resting state</b> of the game screen's
						main action, the one looked at most. In light theme the tightest
						pair is that label on its surface, measured at 4.98.
					</>
				}
			>
				<div className="flex flex-wrap gap-3">
					<Button disabled>Submit</Button>
					<Button variant="secondary" disabled>
						Skip
					</Button>
				</div>
			</Demo>
		</Doc>
	);
}

/**
 * The backdrop the glass is judged against.
 *
 * A blur shown over a flat surface documents nothing: it looks exactly like a
 * translucent fill. It needs an EDGE to cross — so the plane carries the flow
 * board's dot grid on one side and a screen on the other, and the controls sit
 * centred on the boundary. That is the situation the treatment exists for, and
 * the only one in which the two variants look different at all.
 *
 * Exported because the Button page documents the same variant and has to show
 * the same thing. A second backdrop drawn by hand would drift from this one.
 */
export function Plane({ children }: { children: React.ReactNode }) {
	return (
		<div
			// `w-full` is not decoration: every child here is absolutely positioned, so
			// inside the demo's flex row the box would collapse to zero width and paint
			// nothing at all.
			className="relative h-44 w-full overflow-hidden rounded-lg"
			style={{
				background: "color-mix(in oklab, var(--background) 88%, black)",
			}}
		>
			<div
				aria-hidden
				className="absolute inset-0"
				style={{
					backgroundImage:
						"radial-gradient(circle, var(--separator) 1px, transparent 1px)",
					backgroundSize: "12px 12px",
				}}
			/>
			{/* A screen on the board, cut off by the frame: its left edge is what the
			    controls straddle.
			
			    It carries bars rather than staying empty, and that is the whole demo: a
			    blur over a flat fill is indistinguishable from a translucent one. What
			    makes the treatment legible is content with EDGES going soft. */}
			<div
				aria-hidden
				className="absolute inset-y-5 -right-8 left-1/2 flex flex-col justify-center gap-2.5 overflow-hidden rounded-lg bg-background px-6 shadow-overlay"
			>
				{[92, 64, 78, 48, 84].map((w) => (
					<div
						key={w}
						className="h-2 rounded-full bg-control"
						style={{ width: `${w}%` }}
					/>
				))}
			</div>
			<div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
				{children}
			</div>
		</div>
	);
}

export function GlassDoc() {
	return (
		<Doc
			id="glass"
			name="Glass"
			usage={
				<>
					A translucent surface with a backdrop blur, and the only place in the
					project a blur is allowed. It exists for one situation:{" "}
					<b>a layer that content moves underneath</b>. A single column that
					scrolls with the page has no such layer, and then this serves the flow
					board's chrome alone.
				</>
			}
		>
			<Demo
				title="Why not lightness"
				plain
				footer={
					<>
						The direction separates through lightness, and that works because
						what sits underneath holds still. On the flow board the whole plane
						pans under the toolbar, so the lightness behind it changes from one
						second to the next and no fixed value stays legible against it.{" "}
						<b>Blur answers that, and nothing else</b> — it turns a moving
						pattern into a smooth average. Compare: the opaque pill hides what
						it covers, the glass one admits it is floating.
					</>
				}
			>
				<Plane>
					<Button variant="secondary" size="sm">
						Opaque
					</Button>
					<Button variant="glass" size="sm">
						Verre
					</Button>
				</Plane>
			</Demo>

			<Demo
				title="Tokens"
				plain
				footer={
					<>
						<span className="block">
							<b>Two tones, and the choice is not taste.</b> <code>glass</code>{" "}
							takes the surface tone, for a control alone on the canvas with
							nothing under it — it has to BECOME the surface.{" "}
							<code>glass-control</code> takes the control tone, for a control
							inside a floating group where a glass surface already establishes
							the layer. The same rule as <code>control</code> on{" "}
							<code>surface</code>
							everywhere else.
						</span>
						<span className="block">
							<code>--glass</code> and <code>--glass-control</code> are mixed
							from <code>surface</code> and <code>control</code> rather than
							written out, so both themes follow their own scale without a
							second set of values to keep in step.
						</span>
						<span className="block">
							<b>One radius of blur, not a scale.</b> Two strengths would
							immediately raise the question of which one a layer takes, and the
							answer would be taste. <code>--blur-overlay</code> is 16 px, where
							the plane's dots stop reading as dots and the text on top stops
							competing with them.
						</span>
					</>
				}
			>
				<Plane>
					<Button variant="glass" size="sm">
						glass
					</Button>
					<Button variant="glass-control" size="sm">
						glass-control
					</Button>
				</Plane>
			</Demo>

			<Demo
				title="When not to"
				footer={
					<>
						On a still background, <code>glass</code> costs a compositing layer
						and buys nothing: the blur has nothing to average and the
						translucency only lowers contrast. Cards, dialogs and popovers stay
						opaque — a dialog already has a scrim doing the separating, and{" "}
						<b>
							a blurred panel over a dimmed page is two answers to one question
						</b>
						.
					</>
				}
			/>
		</Doc>
	);
}
