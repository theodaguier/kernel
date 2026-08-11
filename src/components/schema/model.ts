import type { GenericValidator } from "convex/values";

import { DECLARED_EDGES, PURPOSE } from "#/config/schema-board.ts";
import schema from "../../../convex/schema";

/**
 * The data model, read off the schema rather than drawn beside it.
 *
 * `convex/schema.ts` is a runtime object: every table carries its validator, and
 * every validator names its own kind. So the board is DERIVED — rename a field
 * and the node renames itself, add a table and it appears. A diagram maintained
 * by hand next to a schema is a second copy, and a second copy is a lie at the
 * first divergence.
 *
 * What is not derivable is not written here either: it is declared in
 * `src/config/schema-board.ts`, because it is the product's and this file is
 * not. What a table is for, what lives outside the schema, and the links no
 * `v.id()` holds up — all four tables of that config feed this module and the
 * board reading it.
 */

/**
 * Something the board must draw that this schema cannot contain — a Convex
 * component owning its own tables, most often. Declared in the config; the type
 * is here because the board consumes it.
 */
export type External = {
	id: string;
	name: string;
	purpose: string;
	/** The second line, for what the reader has to be told rather than shown. */
	detail: string;
};

export type Field = {
	name: string;
	/** Rendered from the validator: `id<tracks>`, `\"training\" | \"daily\"`, `number`. */
	type: string;
	optional: boolean;
	/** Convex's own `_id` and `_creationTime`, which no schema declares. */
	system: boolean;
	/** The table a `v.id()` points at. */
	references: string | null;
};

export type Table = {
	id: string;
	name: string;
	purpose: string;
	fields: Field[];
	indexes: { name: string; fields: string[] }[];
};

/**
 * A validator as one line of type.
 *
 * `float64` is printed `number` and `int64` `bigint`, which is what the
 * TypeScript side of the same field says: the storage name is Convex's business,
 * and a reader comparing this board to `Doc<\"games\">` should find the same word.
 */
function describe(validator: GenericValidator): string {
	switch (validator.kind) {
		case "id":
			return `id<${validator.tableName}>`;
		case "string":
			return "string";
		case "float64":
			return "number";
		case "int64":
			return "bigint";
		case "commitTs":
			return "commitTs";
		case "boolean":
			return "boolean";
		case "null":
			return "null";
		case "bytes":
			return "bytes";
		case "any":
			return "any";
		case "literal":
			return typeof validator.value === "string"
				? `"${validator.value}"`
				: String(validator.value);
		case "array":
			return `${describe(validator.element)}[]`;
		// One level deep and no further. `guesses` is an array of objects with two
		// fields; printing their types too would put a paragraph in a cell, and the
		// question a board answers is what the shape IS, not what it validates.
		case "object":
			return `{ ${Object.keys(validator.fields).join(", ")} }`;
		case "record":
			return `record<${describe(validator.key)}, ${describe(validator.value)}>`;
		case "union":
			return validator.members.map(describe).join(" | ");
	}
}

/**
 * The two fields Convex writes itself.
 *
 * They are absent from every `defineTable`, and a board that omitted them would
 * show a primary key nobody has. `_creationTime` is not decoration either: it is
 * what `dailyPuzzles` and `games` are read in order by, since neither declares a
 * timestamp of its own for it.
 */
function systemFields(table: string): Field[] {
	return [
		{
			name: "_id",
			type: `id<${table}>`,
			optional: false,
			system: true,
			references: null,
		},
		{
			name: "_creationTime",
			type: "number",
			optional: false,
			system: true,
			references: null,
		},
	];
}

/**
 * The shape of a table definition, as much of it as this file touches.
 *
 * Declared rather than inferred, and that is not laziness about typing. An empty
 * `defineSchema({})` gives `schema.tables` the type `{}`, so `Object.entries`
 * hands back `unknown` and every line below it stops compiling — a kernel whose
 * board only typechecks once somebody has written a table is a kernel that fails
 * on the first `bun run typecheck` of a fresh clone.
 *
 * The `" indexes"` accessor is named with a leading space, which is deliberate on
 * Convex's side: it marks an API you are not meant to reach for, and it is
 * documented as experimental. A board is the one caller with a claim on it — the
 * alternative is retyping the index list beside the file that defines it.
 */
type TableDefinition = {
	validator: { fields: Record<string, GenericValidator> };
	" indexes": () => { indexDescriptor: string; fields: string[] }[];
};

export const TABLES: Table[] = Object.entries(
	schema.tables as Record<string, TableDefinition>,
).map(([name, definition]) => {
	const fields = Object.entries(definition.validator.fields).map(
		([field, validator]) => ({
			name: field,
			type: describe(validator),
			optional: validator.isOptional === "optional",
			system: false,
			references: validator.kind === "id" ? validator.tableName : null,
		}),
	);

	return {
		id: name,
		name,
		purpose: PURPOSE[name] ?? "Not described yet.",
		fields: [...systemFields(name), ...fields],
		indexes: definition[" indexes"]().map((index) => ({
			name: index.indexDescriptor,
			fields: index.fields,
		})),
	};
});

export type Edge = {
	from: { table: string; field: string };
	to: { node: string; field?: string };
	label: string;
	/**
	 * A `v.id()` the database itself checks, or a pairing only the code holds up.
	 * The board draws the second kind dashed, because the difference is the whole
	 * question when something goes wrong.
	 */
	enforced: boolean;
};

/** Every `v.id()` in the schema, plus whatever the config declares by hand. */
export const EDGES: Edge[] = [
	...TABLES.flatMap((table) =>
		table.fields
			.filter((field) => field.references !== null)
			.map((field) => ({
				from: { table: table.id, field: field.name },
				to: { node: field.references as string },
				label: "reference",
				enforced: true,
			})),
	),
	...DECLARED_EDGES,
];
