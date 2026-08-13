import * as React from "react";

import { Button } from "#/components/ui/button.tsx";
import { ButtonGroup, ButtonGroupText } from "#/components/ui/button-group.tsx";
import { Kbd } from "#/components/ui/kbd.tsx";
import {
	Tooltip,
	TooltipContent,
	TooltipProvider,
	TooltipTrigger,
} from "#/components/ui/tooltip.tsx";

/**
 * An infinite plane you move around, and nothing else.
 *
 * No dependency: the whole thing is one CSS transform and two listeners, and a
 * canvas library would have brought a node model, a selection model and an
 * editing model for a board where nothing is editable.
 *
 * Wheel pans, wheel with ctrl or ⌘ zooms at the pointer — a trackpad pinch
 * arrives as a `wheel` event with `ctrlKey` set, which is why the two are the
 * same handler. Dragging pans from anywhere, because nothing on the plane is
 * clickable.
 */

export type Rect = { x: number; y: number; width: number; height: number };

/**
 * The plane's current zoom, for anything drawn on it that must not scale.
 *
 * **A stroke on this canvas is not a stroke on the screen.** The whole layer is
 * one CSS transform, so a 2 px line is 2 px only at 100 % — at the zoom the board
 * opens on it is a sixth of a pixel and the connectors between the frames were
 * simply not there. Nothing about that is visible while writing the component:
 * it looks correct at every zoom a developer happens to be at.
 *
 * `vector-effect: non-scaling-stroke` fixes a stroke and not a marker: an
 * arrowhead is sized in stroke-width units of USER space, so it keeps shrinking
 * and a connector arrives nowhere. Dividing the width by the scale keeps the
 * line and its arrow the same apparent size together, which is why this is a
 * number a consumer reads rather than a CSS property it sets.
 *
 * Defaults to 1, so anything rendered outside a `Canvas` — the SVG export, a
 * test — measures in plain user space.
 */
const ScaleContext = React.createContext(1);

export const useCanvasScale = () => React.useContext(ScaleContext);

const MIN_SCALE = 0.08;
const MAX_SCALE = 2;
/** Breathing room around the framed content, in screen pixels. */
const PADDING = 72;

type Viewport = { x: number; y: number; scale: number };

function clamp(n: number, min: number, max: number) {
	return Math.min(max, Math.max(min, n));
}

/** `useLayoutEffect` warns when there is no layout — that is, on the server. */
const useIsomorphicLayoutEffect =
	typeof window === "undefined" ? React.useEffect : React.useLayoutEffect;

export function Canvas({
	bounds,
	focus,
	layerRef,
	children,
}: {
	/** The union of everything laid on the plane, in canvas coordinates. */
	bounds: Rect;
	/** What to frame on arrival. Defaults to the whole board. */
	focus?: Rect | null;
	/**
	 * The transformed plane, handed out for anything that has to read the board's
	 * real geometry — the SVG export, which must undo the zoom before measuring.
	 */
	layerRef?: React.RefObject<HTMLDivElement | null>;
	children: React.ReactNode;
}) {
	const hostRef = React.useRef<HTMLDivElement>(null);
	const [view, setView] = React.useState<Viewport>({ x: 0, y: 0, scale: 1 });

	/**
	 * Centre a rectangle in the viewport.
	 *
	 * One function for arrival, for the `0` shortcut and for `?f=`: three ways of
	 * asking the same question, and three implementations would have drifted.
	 */
	const frame = React.useCallback((rect: Rect, ceiling = 1) => {
		const host = hostRef.current;
		if (!host) return;
		const { width, height } = host.getBoundingClientRect();
		const scale = clamp(
			Math.min(
				(width - 2 * PADDING) / rect.width,
				(height - 2 * PADDING) / rect.height,
			),
			MIN_SCALE,
			Math.min(MAX_SCALE, ceiling),
		);
		setView({
			scale,
			x: width / 2 - (rect.x + rect.width / 2) * scale,
			y: height / 2 - (rect.y + rect.height / 2) * scale,
		});
	}, []);

	/**
	 * Set the zoom without moving what you are looking at.
	 *
	 * Distinct from `frame`, and the difference is the whole point of "real size":
	 * framing a single screen would have picked whatever scale made it fit, which
	 * on a tall window is not 100 % and on a short one is not 100 % either. Here
	 * the viewport centre stays put and only the scale changes.
	 */
	const zoomTo = React.useCallback((next: number) => {
		const host = hostRef.current;
		if (!host) return;
		const { width, height } = host.getBoundingClientRect();
		const scale = clamp(next, MIN_SCALE, MAX_SCALE);
		setView((v) => {
			const k = scale / v.scale;
			return {
				scale,
				x: width / 2 - (width / 2 - v.x) * k,
				y: height / 2 - (height / 2 - v.y) * k,
			};
		});
	}, []);

	// The host has to be measured before it can be framed, so this runs after
	// layout rather than in an event — and on the client only, since there is
	// nothing to measure while rendering to a string.
	useIsomorphicLayoutEffect(() => {
		frame(focus ?? bounds);
	}, [frame, focus, bounds]);

	// Registered by hand rather than through `onWheel`: React attaches its wheel
	// listener passively, and a passive listener cannot call `preventDefault` —
	// the page would scroll underneath the board.
	React.useEffect(() => {
		const host = hostRef.current;
		if (!host) return;

		const onWheel = (e: WheelEvent) => {
			e.preventDefault();
			if (!e.ctrlKey && !e.metaKey) {
				setView((v) => ({ ...v, x: v.x - e.deltaX, y: v.y - e.deltaY }));
				return;
			}
			const box = host.getBoundingClientRect();
			const px = e.clientX - box.left;
			const py = e.clientY - box.top;
			setView((v) => {
				const scale = clamp(
					v.scale * Math.exp(-e.deltaY / 180),
					MIN_SCALE,
					MAX_SCALE,
				);
				// Keep the point under the cursor fixed: without this the board slides
				// away from whatever you were trying to look at.
				const k = scale / v.scale;
				return { scale, x: px - (px - v.x) * k, y: py - (py - v.y) * k };
			});
		};

		host.addEventListener("wheel", onWheel, { passive: false });
		return () => host.removeEventListener("wheel", onWheel);
	}, []);

	React.useEffect(() => {
		function onKeyDown(e: KeyboardEvent) {
			if (e.ctrlKey || e.metaKey || e.altKey) return;
			if (e.key === "0") frame(bounds);
			else if (e.key === "1") zoomTo(1);
		}
		window.addEventListener("keydown", onKeyDown);
		return () => window.removeEventListener("keydown", onKeyDown);
	}, [frame, zoomTo, bounds]);

	const drag = React.useRef<{ id: number; x: number; y: number } | null>(null);

	function onPointerDown(e: React.PointerEvent<HTMLDivElement>) {
		if (e.button !== 0 && e.button !== 1) return;
		e.currentTarget.setPointerCapture(e.pointerId);
		drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY };
	}

	function onPointerMove(e: React.PointerEvent<HTMLDivElement>) {
		const d = drag.current;
		if (!d || d.id !== e.pointerId) return;
		const dx = e.clientX - d.x;
		const dy = e.clientY - d.y;
		d.x = e.clientX;
		d.y = e.clientY;
		setView((v) => ({ ...v, x: v.x + dx, y: v.y + dy }));
	}

	function onPointerUp(e: React.PointerEvent<HTMLDivElement>) {
		if (drag.current?.id !== e.pointerId) return;
		e.currentTarget.releasePointerCapture(e.pointerId);
		drag.current = null;
	}

	return (
		<div
			ref={hostRef}
			// `touch-none` so a finger drag moves the board instead of scrolling the
			// document out from under it.
			className="fixed inset-0 cursor-grab touch-none overflow-hidden active:cursor-grabbing"
			/*
			 * The work surface, and it cannot be `--background`: the screens ARE
			 * `--background`, so laying them on it made twenty-three frames vanish into
			 * the page.
			 *
			 * It is mixed toward BLACK, and the direction is the whole point. The first
			 * version mixed toward the foreground, which in dark theme means lighter —
			 * dropping the plane between `background` and `surface`, where no floating
			 * control could contrast with it. A control given the surface tone vanished
			 * in dark, one given the control tone vanished in light, and there is no
			 * third tone.
			 *
			 * Downward, the plane sits BELOW every surface in the scale in both themes
			 * at once. Everything laid on it — a screen at `background`, a button at
			 * `surface` — then reads against it for the same reason, which is the rule
			 * the direction already uses everywhere else.
			 */
			style={
				{
					"--canvas-plane": "color-mix(in oklab, var(--background) 88%, black)",
					background: "var(--canvas-plane)",
				} as React.CSSProperties
			}
			onPointerDown={onPointerDown}
			onPointerMove={onPointerMove}
			onPointerUp={onPointerUp}
			onPointerCancel={onPointerUp}
		>
			<div
				ref={layerRef}
				className="absolute top-0 left-0 origin-top-left"
				style={{
					transform: `translate3d(${view.x}px, ${view.y}px, 0) scale(${view.scale})`,
				}}
			>
				<Grid bounds={bounds} />
				<ScaleContext.Provider value={view.scale}>
					{children}
				</ScaleContext.Provider>
			</div>

			<Toolbar
				scale={view.scale}
				onFit={() => frame(bounds)}
				onActualSize={() => zoomTo(1)}
			/>
		</div>
	);
}

/**
 * The plane itself.
 *
 * Dots and not a grid of lines: the direction separates through lightness and
 * never through a stroke, and this is the one surface with nothing on it to be
 * lighter than. It sits INSIDE the transform, so it moves and scales with the
 * frames — a backdrop that stayed still would make panning over empty space feel
 * like nothing was happening.
 */
function Grid({ bounds }: { bounds: Rect }) {
	const margin = 2400;
	return (
		<div
			aria-hidden
			className="-z-10 absolute"
			style={{
				left: bounds.x - margin,
				top: bounds.y - margin,
				width: bounds.width + margin * 2,
				height: bounds.height + margin * 2,
				backgroundImage:
					"radial-gradient(circle, var(--separator) 1px, transparent 1px)",
				backgroundSize: "32px 32px",
			}}
		/>
	);
}

function Toolbar({
	scale,
	onFit,
	onActualSize,
}: {
	scale: number;
	onFit: () => void;
	onActualSize: () => void;
}) {
	return (
		<TooltipProvider>
			{/*
			 * A `ButtonGroup`, and not three controls loose in a padded card.
			 *
			 * The first version was a pill holding two pills and a sentence, which is
			 * two surfaces to explain and one instruction the interface was reading
			 * out to itself. The group IS the surface: the readout and the two actions
			 * share one outline because they are one cluster, which is what the kit's
			 * component exists to express.
			 *
			 * The wheel instruction is gone from the page. Shortcuts belong in
			 * tooltips, where `Kbd` already knows how to sit — a line of uppercase
			 * monospace explaining the mouse is a manual printed on the product.
			 */}
			<ButtonGroup
				className="absolute bottom-6 left-6 shadow-overlay"
				// The toolbar is the one thing on the plane you can actually click, so
				// it must not double as a drag handle.
				onPointerDown={(e) => e.stopPropagation()}
			>
				<Tooltip>
					<TooltipTrigger asChild>
						<ButtonGroupText
							data-numeric
							className="bg-glass px-3 text-muted-foreground backdrop-blur-overlay"
						>
							{Math.round(scale * 100)}%
						</ButtonGroupText>
					</TooltipTrigger>
					{/* The one place the pointer behaviour is stated, and you have to
					    reach for it. */}
					<TooltipContent side="top" sideOffset={8}>
						Scroll to pan, ⌘ scroll to zoom
					</TooltipContent>
				</Tooltip>

				<Tooltip>
					<TooltipTrigger asChild>
						<Button variant="glass-control" size="sm" onClick={onFit}>
							Fit board
						</Button>
					</TooltipTrigger>
					<TooltipContent side="top" sideOffset={8}>
						<Kbd>0</Kbd>
					</TooltipContent>
				</Tooltip>

				<Tooltip>
					<TooltipTrigger asChild>
						<Button variant="glass-control" size="sm" onClick={onActualSize}>
							Actual size
						</Button>
					</TooltipTrigger>
					<TooltipContent side="top" sideOffset={8}>
						<Kbd>1</Kbd>
					</TooltipContent>
				</Tooltip>
			</ButtonGroup>
		</TooltipProvider>
	);
}
