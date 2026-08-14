/**
 * Refuses a destructive verb that does not wear its mark.
 *
 * A destructive action is one a reader cannot walk back: removing a member,
 * leaving a household, withdrawing an invitation, discarding a draft. The
 * product marks these — a red pill for the final confirmation, a red label for
 * the trigger that leads to it — and which mark is `docs/guidelines.md`'s case.
 * What is generic, and what this file is for, is that the mark has to be there
 * at all.
 *
 * It has to, because **a forgotten mark is invisible.** A `<Button>Remove</Button>`
 * with no variant renders a perfectly deliberate-looking neutral control:
 * nothing overlaps, nothing overflows, nothing errors. A destructive verb simply
 * loses its red, which is the class of defect nobody reports and everybody feels
 * — the same shape as a forgotten icon weight, which is why this script mirrors
 * `check-icons.ts`.
 *
 * So it is a command:
 *
 *   bun run check:destructive
 *
 * It works on the label rather than the handler, because the handler is a
 * variable and the label is usually a literal. That is also its honest limit: a
 * label passed in as a variable cannot be read, and a variant set conditionally
 * reads as unmarked and is left alone. The vocabulary below is an allowlist of
 * verbs the kernel considers destructive by default; a label that matches one
 * but is not — say "withdraw" in a banking sense that moves money rather than
 * cancels it — is silenced with a `check-destructive:ignore` comment on the line
 * or the one above it.
 */

import { readFileSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";

const ROOT = resolve(import.meta.dirname, "..");

/**
 * The scaffolding keeps its own register, and the primitives arrive from the
 * shadcn CLI and are replaced by it. Both are exempt for the same reasons
 * `check-icons.ts` exempts them: a mark added inside a primitive is lost at the
 * next `add`, and the non-shipping routes are not the product.
 */
const EXEMPT = [
	"src/components/ui/",
	"src/components/design/",
	"src/routes/design.tsx",
	"src/routes/prototype.tsx",
	"src/routes/schema.tsx",
];

/**
 * The verbs. Matched against the label on a word boundary, case-insensitive, so
 * "Remove", "Remove them", and "LEAVE THIS HOUSEHOLD" all trip the same wire.
 *
 * This list is deliberately narrow. Verbs that are destructive *sometimes* —
 * reset, clear, close — are left out, because flagging them would cry wolf more
 * often than it would catch a real omission. Adding a verb here is a kernel
 * decision, not an app's.
 */
const VOCAB = [
	"remove",
	"delete",
	"leave",
	"withdraw",
	"discard",
	"abandon",
	"forget",
	"sign out",
	"signout",
	"log out",
	"logout",
	"erase",
	"revoke",
	"unlink",
	"drop",
	"purge",
	"trash",
];

/**
 * The components that carry an action, and the marks each accepts.
 *
 * `Button` takes a `variant` — `destructive` (the filled confirmation) or
 * `ghost-destructive` (the discrete trigger). The overlay items
 * (`DropdownMenuItem`, `ContextMenuItem`, `MenubarItem`) and the native
 * primitives (`ListRow`, `NativeButton`, `MenuItem`) carry a boolean
 * `destructive`; an alert action carries `role="destructive"`. A component new
 * to the product joins here, or it is not checked.
 *
 * The native primitives are listed even though they are not on the kernel's
 * `main`: they arrive with the mobile branch, and the check is written once for
 * both futures.
 */
const ACTIONS = {
	Button: /variant="(destructive|ghost-destructive)"/,
	DropdownMenuItem: /variant="destructive"/,
	ContextMenuItem: /variant="destructive"/,
	MenubarItem: /variant="destructive"/,
	ListRow: /(?:^|\s)destructive(?:\s*=|\s|\/?>)/,
	/* A boolean, or the register a native button names its three grounds with —
	   `register="destructive"` is the standalone destructive action drawn as the
	   platform draws it, alone in its section. */
	NativeButton:
		/(?:^|\s)destructive(?:\s*=|\s|\/?>)|register="destructive"/,
	MenuItem: /(?:^|\s)destructive(?:\s*=|\s|\/?>)/,
	AlertAction: /role="destructive"/,
} satisfies Record<string, RegExp>;

const IGNORE = /check-destructive:ignore/;

/** A label match is case-insensitive and whole-word, per vocabulary entry. */
const vocabRe = new RegExp(`\\b(${VOCAB.map((v) => v.replace(/ /g, "\\s")).join("|")})\\b`, "i");

function isDestructive(label: string): boolean {
	return vocabRe.test(label);
}

const offences: string[] = [];

/** Every `.tsx` under `src/`, as a path relative to the repository root. */
function sources(dir: string): string[] {
	return readdirSync(join(ROOT, dir), { withFileTypes: true }).flatMap((entry) => {
		const path = `${dir}/${entry.name}`;
		if (entry.isDirectory()) return sources(path);
		return entry.name.endsWith(".tsx") ? [path] : [];
	});
}

/** Line number of a character offset in a source string. */
function lineAt(source: string, offset: number): number {
	return source.slice(0, offset).split("\n").length;
}

/** The text a JSX node leaves on the page, with child elements stripped out. */
function textOf(children: string): string {
	return children
		.replace(/<[^>]*>/g, " ")
		.replace(/\s+/g, " ")
		.trim();
}

/** The literal value of a `label` or `value` prop, when it is a plain string. */
function literalProp(attrs: string, name: string): string | null {
	const m = attrs.match(new RegExp(`\\b${name}\\s*=\\s*"([^"]*)"`));
	return m ? m[1] : null;
}

/** Index past the closing quote of the string that starts at `i`. */
function skipString(source: string, i: number, quote: string): number {
	let j = i + 1;
	while (j < source.length) {
		if (source[j] === "\\") {
			j += 2;
			continue;
		}
		if (source[j] === quote) return j + 1;
		j++;
	}
	return j;
}

/**
 * The index of the `>` that closes an opening tag, counting from just after
 * `<Name`.
 *
 * A regex `[^>]*` cannot do this job: an attribute can hold a `>` inside braces
 * (an arrow handler `onClick={() => …}`) or inside a string, and both would
 * truncate the tag early. This scanner walks the attribute string with a brace
 * depth counter and skips quoted spans, so only a `>` at the top level closes
 * the tag.
 */
function openTagEnd(source: string, from: number): number {
	let depth = 0;
	let i = from;
	while (i < source.length) {
		const c = source[i];
		if (c === "{") depth++;
		else if (c === "}") depth = Math.max(0, depth - 1);
		else if (c === '"' || c === "'" || c === "`") {
			i = skipString(source, i, c);
			continue;
		} else if (c === ">" && depth === 0) return i;
		i++;
	}
	return -1;
}

/** Matches `<Name` for any action component; the longest names win the alternation. */
const opener = new RegExp(
	`<(${Object.keys(ACTIONS)
		.sort((a, b) => b.length - a.length)
		.join("|")})\\b`,
	"g",
);

for (const file of sources("src")) {
	if (EXEMPT.some((prefix) => file.startsWith(prefix))) continue;

	const source = readFileSync(join(ROOT, file), "utf8");
	const lines = source.split("\n");

	for (const m of source.matchAll(opener)) {
		const name = m[1] as keyof typeof ACTIONS;
		const mark = ACTIONS[name];
		const start = m.index ?? 0;
		const gt = openTagEnd(source, start + m[0].length);
		if (gt === -1) continue;

		const attrs = source.slice(start + m[0].length, gt);
		const selfClosing = attrs.endsWith("/");
		const line = lineAt(source, start);

		// The escape hatch. `check-destructive:ignore` on the line or the one
		// above it silences the match, for the label that matches the
		// vocabulary but is not destructive in context.
		if (IGNORE.test(lines[line - 1] ?? "") || IGNORE.test(lines[line - 2] ?? ""))
			continue;

		// Already marked — the variant, the boolean, or the role is present.
		if (mark.test(attrs)) continue;

		// The label: the children text when the tag is open, the `label` or
		// `value` prop when it is self-closing. A dynamic label ({variable}) or
		// prop is left alone — the check reads only what is written.
		let label = "";
		if (selfClosing) {
			label = literalProp(attrs, "label") ?? literalProp(attrs, "value") ?? "";
		} else {
			const close = source.indexOf(`</${name}>`, gt + 1);
			if (close !== -1) {
				label = textOf(source.slice(gt + 1, close));
			}
		}
		if (!label) continue;

		if (isDestructive(label)) {
			offences.push(`${file}:${line}  <${name}>  "${label}"`);
		}
	}
}

if (offences.length === 0) {
	console.log("  Every destructive verb wears its mark.");
	process.exit(0);
}

console.error(
	`\n  ${offences.length} destructive verb${offences.length > 1 ? "s" : ""} without their mark.\n\n` +
		offences.map((offence) => `      ${offence}`).join("\n") +
		"\n\n  A destructive action is invisible when it is not marked — a red\n" +
		"  label that renders neutral, which nobody reports and everybody feels.\n" +
		"  Wear the variant (Button: destructive or ghost-destructive) or the\n" +
		"  boolean (native: destructive), or silence a false positive with a\n" +
		"  `check-destructive:ignore` comment. docs/guidelines.md states the rule.\n",
);
process.exit(1);
