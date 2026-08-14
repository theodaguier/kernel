import { ArrowLeft, CaretDown, Export, Gear } from "@phosphor-icons/react/ssr";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import * as React from "react";

import { APP } from "#/app.config.ts";
import {
	DEFAULT_VERSION,
	DEFAULT_VIEWPORT,
	Flows,
	FRAME_IDS,
	Frames,
	frameRect,
	layoutFor,
	orderReport,
	VERSION_IDS,
	VERSIONS,
	VIEWPORTS,
	type ViewportName,
} from "#/components/prototype/board.tsx";
import { Canvas } from "#/components/prototype/canvas.tsx";
import { exportSvg } from "#/components/prototype/export-svg.ts";
import { Button } from "#/components/ui/button.tsx";
import {
	DropdownMenu,
	DropdownMenuCheckboxItem,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuRadioGroup,
	DropdownMenuRadioItem,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "#/components/ui/dropdown-menu.tsx";
import { Spinner } from "#/components/ui/spinner.tsx";
import { type ThemeSetting, useTheme } from "#/lib/use-theme.ts";

/**
 * The board.
 *
 * `/design` answers whether a component holds the direction. This one answers
 * the question it cannot: whether the screens hold together, and whether the
 * path from one to the next is the one `docs/userflow.md` describes. Both are
 * instruments, and neither ships — a demo page reachable from the web always
 * ends up indexed.
 *
 * The screens are the product's own components, fed fixed data. A parallel set
 * of mockups would have been quicker to lay out and would have started lying at
 * the first commit.
 */
export const Route = createFileRoute("/prototype")({
	// `?f=` opens the board framed on one screen, so a state can be linked to.
	// A search param rather than a route per screen, like everywhere else here.
	// The key is absent rather than `undefined` when it does not apply: that is
	// what makes it optional at the call site, so a plain `<Link to="/prototype">`
	// stays legal.
	validateSearch: (
		search: Record<string, unknown>,
	): { f?: string; v?: ViewportName; m?: string; flows?: false } => {
		const f = search.f === undefined ? undefined : String(search.f);
		// Validated against the declared viewports rather than against a literal.
		// It was `search.v === "desktop"`, which meant a third case added to
		// `VIEWPORTS` appeared in the settings menu and could not be arrived at:
		// the key was stripped on the way in and the board reopened on the first.
		// The default's name never reaches the URL, under the same rule as `m`.
		const name = search.v === undefined ? undefined : String(search.v);
		const v =
			name !== undefined && name !== DEFAULT_VIEWPORT && name in VIEWPORTS
				? (name as ViewportName)
				: undefined;
		// The version, under the same rule as `v`: the first registered board is
		// the default, so its id never reaches the URL and a bare
		// `<Link to="/prototype">` keeps opening it.
		const m = search.m === undefined ? undefined : String(search.m);
		// Only the OFF value is carried, like `v` above: connectors on is the
		// default, so the key is absent in the ordinary case and a bare
		// `<Link to="/prototype">` stays legal.
		const flows = search.flows === false || search.flows === "false";
		return {
			...(f !== undefined && FRAME_IDS.has(f) ? { f } : {}),
			...(v ? { v } : {}),
			...(m !== undefined && m !== DEFAULT_VERSION && VERSION_IDS.has(m)
				? { m }
				: {}),
			...(flows ? { flows: false as const } : {}),
		};
	},
	beforeLoad: () => {
		if (import.meta.env.PROD) throw notFound();
	},
	component: Board,
});

function Board() {
	const { f, v, m, flows } = Route.useSearch();
	const navigate = Route.useNavigate();

	/**
	 * The viewport lives in the URL, like the framed screen does.
	 *
	 * Both answer "what am I looking at", and both are worth sending to someone
	 * else. The connectors toggle below stays local because it is a preference
	 * about the drawing, not about the subject.
	 */
	const viewport: ViewportName = v ?? DEFAULT_VIEWPORT;
	const version = m ?? DEFAULT_VERSION;
	const layout = layoutFor(version, viewport);

	/**
	 * The board is client-only, and not out of convenience.
	 *
	 * It frames itself by measuring the viewport, which does not exist while
	 * rendering to a string — so the server has nothing useful to produce. And the
	 * screens carry a live `Countdown`: rendered a second apart on two machines it
	 * says two different things, which React reads as a hydration failure and
	 * throws away the whole tree over.
	 */
	const [mounted, setMounted] = React.useState(false);
	React.useEffect(() => setMounted(true), []);

	// Memoised, and not for speed: the canvas reframes whenever this changes, so a
	// fresh object every render would fight every pan the moment it landed.
	const focus = React.useMemo(() => {
		const target = layout.frames.find((frame) => frame.id === f);
		return target ? frameRect(target) : null;
	}, [layout, f]);

	/**
	 * Exporting, out of a menu rather than off a button in the toolbar.
	 *
	 * A menu can name both destinations plainly. The single button it replaces had
	 * to guess which one you meant from the URL and rename itself accordingly —
	 * defensible, but it asked you to notice a label change to know what a click
	 * would do.
	 */
	const layerRef = React.useRef<HTMLDivElement>(null);
	const [exporting, setExporting] = React.useState(false);

	/**
	 * The board's own settings.
	 *
	 * The theme is the reason this menu exists — judging a screen means seeing it
	 * in both — and it writes to the same key the catalog's toggle does, so the
	 * two pages never disagree. Three radio items rather than a pair of switches
	 * that disable each other: `system` is not a modifier bolted on beside the
	 * light/dark choice, it is a peer of the other two — the absence of a choice,
	 * delegating to `prefers-color-scheme` — and a radio group says that in one
	 * control.
	 *
	 * The connectors join it because they are the only other thing about the board
	 * that is a matter of taste: they carry the flow, and they also cross the
	 * screens they connect.
	 *
	 * They live in the URL, like the framed screen and the viewport. They were
	 * local state, which made the board's state asymmetric: two thirds of what you
	 * are looking at survived a copied link and the third did not, with nothing
	 * saying which was which.
	 */
	const { setting, setSetting } = useTheme();
	const showFlows = flows !== false;

	async function run(frameId: string | null) {
		const layer = layerRef.current;
		if (!layer) return;
		const frame = frameId
			? layer.querySelector<HTMLElement>(`[data-frame="${frameId}"]`)
			: null;
		setExporting(true);
		try {
			await exportSvg({
				layer,
				target: frame ?? layer,
				filename: frame ? `${frameId}.svg` : APP.exportFilename("flows"),
			});
		} finally {
			setExporting(false);
		}
	}

	/*
	 * The column order, checked and printed once in development.
	 *
	 * **A console line and not a badge on the plane.** It is a note to whoever
	 * writes the board, not information about the product, and a board carrying a
	 * warning about itself is a board somebody screenshots with the warning in it.
	 *
	 * It fires only when there is something to say, so a board in journey order is
	 * silent — which is what makes the line worth reading when it appears.
	 */
	React.useEffect(() => {
		if (!import.meta.env.DEV) return;
		const { backwards, skips, total } = orderReport(layout);
		if (backwards.length === 0 && skips.length === 0) return;
		console.info(
			`Flow board: ${backwards.length} of ${total} transitions run backwards and ` +
				`${skips.length} skip a group. Both are sometimes right — a screen that ` +
				`returns to the library goes backwards on purpose — but a long diagonal ` +
				`is usually a group in the wrong place. Order the columns the way the ` +
				`journey is walked.\n` +
				[...backwards, ...skips]
					.slice(0, 12)
					.map((f) => `  ${f.from} → ${f.to}  (${f.label})`)
					.join("\n"),
		);
	}, [layout]);

	if (!mounted) return null;

	return (
		<>
			<Canvas bounds={layout.bounds} focus={focus} layerRef={layerRef}>
				{showFlows && <Flows layout={layout} />}
				<Frames layout={layout} />
			</Canvas>

			{/* Top right, facing the way out on the left: what you do TO the board, at
			    the opposite end of the same edge from what takes you off it. */}
			<div className="fixed top-6 right-6 flex items-center gap-2">
				<DropdownMenu>
					<DropdownMenuTrigger asChild>
						<Button
							variant="glass"
							size="icon"
							disabled={exporting}
							aria-label="Export"
							className="shadow-overlay"
						>
							{exporting ? <Spinner /> : <Export weight="bold" />}
						</Button>
					</DropdownMenuTrigger>
					<DropdownMenuContent align="end">
						<DropdownMenuItem onSelect={() => run(null)}>
							Export the board as SVG
						</DropdownMenuItem>
						{/* Only offered when there is a framed screen to mean. */}
						{f !== undefined && (
							<DropdownMenuItem onSelect={() => run(f)}>
								Export this screen as SVG
							</DropdownMenuItem>
						)}
					</DropdownMenuContent>
				</DropdownMenu>

				<DropdownMenu>
					<DropdownMenuTrigger asChild>
						<Button
							variant="glass"
							size="icon"
							aria-label="Settings"
							className="shadow-overlay"
						>
							<Gear weight="bold" />
						</Button>
					</DropdownMenuTrigger>
					<DropdownMenuContent align="end" className="w-52">
						<DropdownMenuLabel>Theme</DropdownMenuLabel>
						<DropdownMenuRadioGroup
							value={setting}
							onValueChange={(next) => setSetting(next as ThemeSetting)}
						>
							<DropdownMenuRadioItem value="light">Light</DropdownMenuRadioItem>
							<DropdownMenuRadioItem value="dark">Dark</DropdownMenuRadioItem>
							{/* Not a third theme: the absence of a choice. */}
							<DropdownMenuRadioItem value="system">
								System
							</DropdownMenuRadioItem>
						</DropdownMenuRadioGroup>
						<DropdownMenuSeparator />
						<DropdownMenuLabel>Viewport</DropdownMenuLabel>
						{/* One entry per case the layout actually has, and not one per
						    device somebody owns: below 448 px the column is full width,
						    above it the column centres and the rest stays empty, and a
						    native app is given 93 px less than it is shown. Every other
						    width renders as one of these. The list is the config's — see
						    `src/config/flow-board.tsx`. */}
						<DropdownMenuRadioGroup
							value={viewport}
							onValueChange={(next) =>
								navigate({
									search: (old) => ({
										...old,
										v:
											next === DEFAULT_VIEWPORT
												? undefined
												: (next as ViewportName),
									}),
								})
							}
						>
							{Object.entries(VIEWPORTS).map(([name, { label, width }]) => (
								<DropdownMenuRadioItem key={name} value={name}>
									{label}
									<span className="ml-auto text-muted-foreground" data-numeric>
										{width}
									</span>
								</DropdownMenuRadioItem>
							))}
						</DropdownMenuRadioGroup>
						<DropdownMenuSeparator />
						<DropdownMenuLabel>Board</DropdownMenuLabel>
						<DropdownMenuCheckboxItem
							checked={showFlows}
							onCheckedChange={(on) =>
								navigate({
									search: (old) => ({
										...old,
										flows: on ? undefined : (false as const),
									}),
								})
							}
						>
							Transitions
						</DropdownMenuCheckboxItem>
					</DropdownMenuContent>
				</DropdownMenu>
			</div>

			{/*
			 * Top left: where you are, and how to leave.
			 *
			 * A sibling of the canvas rather than a child, so it sits above the plane
			 * without the drag handler ever seeing it.
			 */}
			<div className="fixed top-6 left-6 flex items-center gap-2">
				{/*
				 * The way out, and the board had none: it is reached from the catalog's
				 * sidebar, and the canvas covers the whole viewport — no product chrome
				 * survives underneath to click on.
				 *
				 * Icon alone: the arrow says "back" without a label, and the
				 * tooltip-less title carries the destination for anyone who needs it.
				 */}
				<Button asChild variant="glass" size="icon" className="shadow-overlay">
					<Link
						to="/design"
						search={{ c: "all" }}
						aria-label="Back to the catalog"
					>
						<ArrowLeft weight="bold" />
					</Link>
				</Button>

				{/*
				 * Which board you are looking at, and how to look at another.
				 *
				 * It is written out rather than hidden behind an icon, and it sits here
				 * rather than in the settings menu on the right: the version is not a
				 * preference about the drawing, it is the subject. The right edge holds
				 * what you do TO the board — export it, theme it, resize it — and all of
				 * that applies to whichever version this names.
				 *
				 * Switching keeps `?f=`: two versions of the same board hold the same
				 * screen ids, so comparing one screen across versions is the switch and
				 * nothing else. A version that lacks the framed screen simply opens on
				 * the whole board.
				 */}
				<DropdownMenu>
					<DropdownMenuTrigger asChild>
						{/* Capped and truncated, because the label is documented as made to
						    be rewritten and the button cannot wrap: a long name would push
						    the group toward the export and settings buttons, which are
						    `fixed` too and would be overlapped rather than moved.
						    `min-w-0` is what lets the span shrink inside the flex row. */}
						<Button variant="glass" className="max-w-56 shadow-overlay">
							<span className="min-w-0 truncate">
								{VERSIONS.find((entry) => entry.id === version)?.label}
							</span>
							<CaretDown weight="bold" />
						</Button>
					</DropdownMenuTrigger>
					<DropdownMenuContent align="start" className="w-52">
						<DropdownMenuLabel>Version</DropdownMenuLabel>
						<DropdownMenuRadioGroup
							value={version}
							onValueChange={(next) =>
								navigate({
									search: (old) => ({
										...old,
										m: next === DEFAULT_VERSION ? undefined : next,
									}),
								})
							}
						>
							{VERSIONS.map((entry) => (
								<DropdownMenuRadioItem key={entry.id} value={entry.id}>
									{entry.label}
								</DropdownMenuRadioItem>
							))}
						</DropdownMenuRadioGroup>
					</DropdownMenuContent>
				</DropdownMenu>
			</div>
		</>
	);
}
