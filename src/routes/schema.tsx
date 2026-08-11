import { ArrowLeft, Export } from "@phosphor-icons/react/ssr";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import * as React from "react";

import { APP } from "#/app.config.ts";
import { Canvas } from "#/components/prototype/canvas.tsx";
import { exportSvg } from "#/components/prototype/export-svg.ts";
import { bounds, SchemaBoard } from "#/components/schema/board.tsx";
import { Button } from "#/components/ui/button.tsx";
import { Spinner } from "#/components/ui/spinner.tsx";

/**
 * The data model, on the same plane as the flow board.
 *
 * The third instrument, and it answers what neither of the other two can: what
 * the product STORES, what points at what, and which of those links the database
 * actually enforces. `/design` judges a component, `/prototype` judges the path
 * between screens, and this one is read rather than judged — it is the map you
 * open before touching a query.
 *
 * Named after the file it is derived from. Nothing here is written by hand:
 * `convex/schema.ts` is a runtime object, so the cards are built from the
 * validators themselves and cannot drift from them.
 *
 * Same guard as the other two: a page reachable from the web ends up indexed,
 * and this one prints the shape of the database.
 */
export const Route = createFileRoute("/schema")({
	beforeLoad: () => {
		if (import.meta.env.PROD) throw notFound();
	},
	component: SchemaRoute,
});

function SchemaRoute() {
	const layerRef = React.useRef<HTMLDivElement>(null);
	const [exporting, setExporting] = React.useState(false);

	async function run() {
		const layer = layerRef.current;
		if (!layer) return;
		setExporting(true);
		try {
			await exportSvg({
				layer,
				target: layer,
				filename: APP.exportFilename("schema"),
			});
		} finally {
			setExporting(false);
		}
	}

	return (
		<>
			<Canvas bounds={bounds} layerRef={layerRef}>
				<SchemaBoard />
			</Canvas>

			{/* The way out, in the corner the flow board puts it in. The canvas covers
			    the viewport, so without this there is nothing left to click. */}
			<div className="fixed top-6 left-6">
				<Button asChild variant="glass" size="icon" className="shadow-overlay">
					<Link
						to="/design"
						search={{ c: "all" }}
						aria-label="Back to the documentation"
					>
						<ArrowLeft weight="bold" />
					</Link>
				</Button>
			</div>

			{/* One button rather than the flow board's menu: there is one board and no
			    single card worth exporting on its own. */}
			<div className="fixed top-6 right-6">
				<Button
					variant="glass"
					size="icon"
					disabled={exporting}
					aria-label="Export the board as SVG"
					className="shadow-overlay"
					onClick={run}
				>
					{exporting ? <Spinner /> : <Export weight="bold" />}
				</Button>
			</div>
		</>
	);
}
