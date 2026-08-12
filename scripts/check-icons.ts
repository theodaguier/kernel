/**
 * Refuses an icon that did not choose its weight.
 *
 * **This checks that a weight was decided, never which one.** Phosphor ships six
 * weights of the same drawings, and which one an app takes is a direction
 * decision that belongs beside its palette and its type — `docs/guidelines.md`
 * is where each app writes it down. What is generic, and what this file is for,
 * is that the decision has to be written at every call site.
 *
 * It has to, because **the `/ssr` build reads no React context.** The package
 * root's icons resolve their weight and colour from an `IconContext`, which is
 * what makes them client components; the `/ssr` build the kernel uses takes
 * everything from props so it can render on the server like any other element.
 * The cost is that `IconContext.Provider` does nothing — an app that sets one
 * gets a provider that renders, changes nothing, and looks like it worked, while
 * every icon quietly falls back to `regular`.
 *
 * That is a defect review does not catch. A forgotten weight renders a lighter
 * glyph that looks deliberate: nothing overlaps, nothing overflows, nothing
 * errors. One icon on one screen simply has less mass than its neighbours, which
 * is the class of defect nobody reports and everybody feels.
 *
 * So it is a command:
 *
 *   bun run check:icons
 *
 * It resolves which names come from Phosphor **per file** rather than guessing
 * from capitalisation, which is what keeps it quiet enough to be worth running.
 * A check that also flags `<Link>` and `<Button>` is a check people stop reading.
 */

import { readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";

const ROOT = resolve(import.meta.dirname, "..");

/**
 * The scaffolding keeps its own register.
 *
 * `/design`, `/prototype` and `/schema` do not ship, and their chrome is
 * deliberately not the product's — the same argument that gives them 10 px
 * monospace gives them their own icon weight. `docs/design-tooling.md` owns that
 * distinction.
 *
 * `src/components/ui/` is exempt for a different reason: those files arrive from
 * the shadcn CLI and are replaced by it, so a weight added there is a weight
 * lost at the next `add`. An icon an app wants at its own weight belongs in the
 * component that uses the primitive, not in the primitive.
 */
const EXEMPT = [
	"src/components/ui/",
	"src/components/design/",
	"src/routes/design.tsx",
	"src/routes/prototype.tsx",
	"src/routes/schema.tsx",
];

const IMPORT = /import\s*\{([^}]*)\}\s*from\s*"@phosphor-icons\/react\/ssr";/s;

const offences: string[] = [];

/** Every `.tsx` under `src/`, as a path relative to the repository root. */
function sources(dir: string): string[] {
	return readdirSync(join(ROOT, dir), { withFileTypes: true }).flatMap(
		(entry) => {
			const path = `${dir}/${entry.name}`;
			if (entry.isDirectory()) return sources(path);
			return entry.name.endsWith(".tsx") ? [path] : [];
		},
	);
}

for (const file of sources("src")) {
	if (EXEMPT.some((prefix) => file.startsWith(prefix))) continue;

	const source = readFileSync(join(ROOT, file), "utf8");
	const imported = source.match(IMPORT);
	if (!imported) continue;

	// `Link as LinkIcon` is used under its local name, which is what appears in
	// the markup and therefore what has to be searched for.
	const names = imported[1]
		.split(",")
		.map((entry) => entry.trim().split(/\s+as\s+/).pop()?.trim())
		.filter((name): name is string => Boolean(name));

	for (const name of names) {
		for (const use of source.matchAll(new RegExp(`<${name}\\b([^>]*)>`, "g"))) {
			if (use[1].includes("weight=")) continue;
			const line = source.slice(0, use.index).split("\n").length;
			offences.push(`${file}:${line}  <${name}`);
		}
	}
}

if (offences.length === 0) {
	console.log("  Every icon carries a weight.");
	process.exit(0);
}

console.error(
	`\n  ${offences.length} icon${offences.length > 1 ? "s" : ""} without a weight.\n\n` +
		offences.map((offence) => `      ${offence}`).join("\n") +
		"\n\n  Phosphor's /ssr build reads no context, so there is no default to\n" +
		"  inherit and it falls back to `regular` — a lighter glyph that looks\n" +
		"  deliberate. Write the weight this product chose; docs/guidelines.md\n" +
		"  is where that choice is recorded.\n",
);
process.exit(1);
