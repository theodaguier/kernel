import { Link } from "@tanstack/react-router";

import { Button } from "#/components/ui/button.tsx";

/**
 * The home screen's appearance, and nothing else.
 *
 * Pure and props-driven, which is the rule every screen in this project follows.
 * The data and the gestures stay in the route; this takes what it needs as props
 * and returns markup. `/prototype` renders it with frozen data to put every state
 * `docs/ux.md` names on one board, and it can only do that because this component
 * asks for nothing.
 *
 * What is here is a placeholder and says so. A kernel that shipped a designed
 * home screen would ship a direction no app chose, and the first thing anybody
 * does with a scaffolded page is delete it — which is a worse start than an empty
 * one, because it takes a decision to notice.
 *
 * It does one useful thing while it waits: it points at `/manifest`, which is
 * not a placeholder. That page answers what this app is, what it is made of and
 * where to look, entirely from sources it reads rather than text somebody wrote
 * — so it stays right long after this screen has been replaced.
 *
 * `/kernel-screens` replaces this, once `docs/ux.md` says what the screen is.
 */
export function HomeView({ name }: { name: string }) {
	return (
		<>
			<header className="flex flex-col gap-2">
				<h1 className="font-medium text-[2.5rem] leading-none tracking-tight">
					{name}
				</h1>
				<p className="text-muted-foreground">
					Nothing has been built here yet.
				</p>
			</header>

			<Button asChild size="default">
				<Link to="/manifest">What this is made of</Link>
			</Button>

			{/* The monospace register, which is how this project marks anything that
			    is scaffolding rather than product. It is the register `/design` uses,
			    and it is what makes a placeholder unmistakable. */}
			<p className="font-mono text-[0.75rem] text-muted-foreground">
				none of those pages ship — they 404 in production
			</p>
		</>
	);
}
