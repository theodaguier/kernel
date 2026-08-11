import type { Edge, External } from "#/components/schema/model.ts";

/**
 * The four things the data model board cannot derive.
 *
 * `src/components/schema/model.ts` reads `convex/schema.ts` as a runtime object
 * and produces the cards: rename a field and the node renames itself, add a
 * table and it appears. That is the whole point of the board, and it is the
 * kernel's.
 *
 * What no schema can state is written here — what a table is FOR, what lives
 * outside the schema entirely, which links exist without a `v.id()` to hold
 * them, and the left-to-right order that turns a set of cards into a direction.
 * Every one of them is the product's, so this file is the product's too.
 *
 * Only `EXTERNALS` starts filled, because Better Auth is true of every app built
 * on this kernel.
 */

/**
 * A table's purpose, in one sentence.
 *
 * Two lines when rendered, which the card's fixed head depends on. A table with
 * no entry here says "Not described yet" on the board rather than nothing, so a
 * missing sentence is visible instead of silent.
 *
 * The full argument stays in `convex/schema.ts`, beside the fields it is about.
 * This is the one-line version somebody reads before opening that file.
 */
export const PURPOSE: Record<string, string> = {};

/**
 * What the schema knows nothing about, and what the board would be wrong
 * without.
 *
 * Better Auth is a Convex component: it owns its tables inside its own space,
 * they are absent from this schema by construction, and no query here can reach
 * them. Drawing it says that the user identity a table holds comes from
 * somewhere, which an ERD without it implies it does not.
 */
export const EXTERNALS: External[] = [
	{
		id: "better-auth",
		name: "Better Auth",
		purpose: "Identity, held by the component and not by this schema.",
		detail:
			"Its tables live inside the component and are unreachable from a query here, which is why any link to it is a string and not a reference.",
	},
];

/**
 * The links the schema cannot state.
 *
 * A `v.id()` needs no entry — it is read off the validator. This list is for the
 * links that are real and that nothing but this list says exist: a user id held
 * as a plain string because it comes from a component, a date written into two
 * tables and checked nowhere.
 *
 * `enforced: false` is what draws them dashed. **Solid means the database checks
 * the link, dashed means nothing does**, and that distinction is the one thing an
 * ERD has to carry: it is the difference between a constraint and a rule
 * somebody has to keep holding up in code.
 */
export const DECLARED_EDGES: Edge[] = [];

/**
 * Where the cards go, and why in this order.
 *
 * Left to right should be what points at what: the tables that own nothing on
 * the left, the tables everything points at on the right. Get that order right
 * and every reference is a line running one way, which makes the links that run
 * back the only ones a reader has to think about.
 *
 * A table absent from this list is appended to a column of its own rather than
 * dropped, so adding one to the schema puts it on the board before anybody
 * remembers this file exists. An empty list therefore still draws a board.
 */
export const COLUMNS: string[][] = [];
