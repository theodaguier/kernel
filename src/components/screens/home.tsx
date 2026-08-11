import { Card, CardContent } from "#/components/ui/card.tsx";

/**
 * The home screen's appearance, and nothing else.
 *
 * Pure and props-driven, which is the rule every screen in this project follows.
 * The data and the gestures stay in the route; this takes what it needs as props
 * and returns markup. `/prototype` renders it with frozen data to put every state
 * `docs/ux.md` names on one board, and it can only do that because this component
 * asks for nothing.
 *
 * What is here is a placeholder and reads like one on purpose. A kernel that
 * shipped a designed home screen would ship a direction no app chose, and the
 * first thing anybody does with a scaffolded page is delete it — which is a
 * worse start than an empty one, because it takes a decision to notice.
 *
 * `/kernel-screens` replaces it, once `docs/ux.md` says what this screen is.
 */
export function HomeView({ name }: { name: string }) {
	return (
		<>
			<header className="flex flex-col gap-2">
				<h1 className="font-medium text-[2.5rem] leading-none tracking-tight">
					{name}
				</h1>
				<p className="text-muted-foreground">Nothing has been built yet.</p>
			</header>

			<Card>
				<CardContent className="flex flex-col gap-3 font-mono text-[0.75rem] text-muted-foreground">
					{/* The monospace register, which is how this project marks anything
					    that is scaffolding rather than product. It is the same register
					    `/design` uses, and it is what makes a placeholder unmistakable. */}
					<p>/design — the documentation, in both themes</p>
					<p>/prototype — the flow board</p>
					<p>/schema — the data model</p>
				</CardContent>
			</Card>
		</>
	);
}
