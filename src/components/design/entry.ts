import type * as React from "react";

/**
 * One row of the documentation's sidebar.
 *
 * It sits in its own module rather than in `design.tsx` for one reason: the
 * product's own entries are declared in `src/config/design-catalog.tsx`, which
 * the route imports. Declaring the type in the route and the values in the
 * config would make the two files import each other.
 *
 * `id` is the machine's — it is the `?c=` value, so a link sent last week points
 * at it and renaming it breaks that link silently. `name` is what the sidebar
 * prints, and it is free to be rewritten.
 */
export type Entry = {
	id: string;
	name: string;
	render: () => React.ReactNode;
};
