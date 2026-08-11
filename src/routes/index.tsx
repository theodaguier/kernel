import { createFileRoute } from "@tanstack/react-router";

import { APP } from "#/app.config.ts";
import { HomeView } from "#/components/screens/home.tsx";
import { Shell } from "#/components/shell.tsx";

/**
 * The home screen.
 *
 * A route in this project is a **container**: it reads data, holds the gestures,
 * and hands a pure component everything it needs as props. The appearance lives
 * in `src/components/screens/`, and nothing there knows what a query is.
 *
 * That split is not a style preference — it is what makes `/prototype` possible.
 * The flow board renders these same views with frozen data, so every state
 * `docs/ux.md` names can be looked at side by side. A screen that reads its own
 * data cannot be put on a board, and the board would fill up with a parallel set
 * of mockups that drift from the product on the first change.
 *
 * So: `useQuery` here, never in a view. A view takes props and returns markup.
 */
export const Route = createFileRoute("/")({
	component: Home,
});

function Home() {
	return (
		<Shell bare className="gap-8">
			<HomeView name={APP.name} />
		</Shell>
	);
}
