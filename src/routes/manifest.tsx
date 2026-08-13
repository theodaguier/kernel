import { createFileRoute, Link, notFound } from "@tanstack/react-router";

import { APP } from "#/app.config.ts";
import { Caption } from "#/components/design/demo.tsx";
import { LAYERS } from "#/config/stack.ts";
import { ANALYTICS_ENABLED } from "#/lib/analytics.ts";
import { BUILD } from "#/lib/version.ts";
import schema from "../../convex/schema";
import pkg from "../../package.json";

/**
 * What this app is, what it is made of, and where to look.
 *
 * The fourth non-shipping page, and the one the other three are reached from. It
 * exists because a fresh clone's home screen said "nothing has been built yet"
 * and listed three routes — which is a placeholder pretending to be a page. This
 * one is not a placeholder: it answers a question that stays worth asking long
 * after the product exists.
 *
 * **Everything on it is derived.** The layers come from `src/config/stack.ts`,
 * the dependency count and the runtime from `package.json`, the tables from
 * `convex/schema.ts` read as an object, the build from the literals Vite bakes
 * in, whether analytics is on from whether a key was configured. Nothing here is
 * a second copy of anything, so nothing here can go stale — which is the same
 * rule `/schema` and the Libraries page follow, applied to the front door.
 *
 * It carries the same production guard as the other three. A page that prints
 * the shape of the system is a page a reader has no business on, and one
 * reachable from the web always ends up indexed.
 */
export const Route = createFileRoute("/manifest")({
	beforeLoad: () => {
		if (import.meta.env.PROD) throw notFound();
	},
	component: Manifest,
});

/** The three instruments, and the question each one settles. */
const INSTRUMENTS: [string, string, string][] = [
	[
		"/design",
		"the documentation",
		"does a component hold the direction, in both themes — and what is this made of",
	],
	[
		"/prototype",
		"the flow board",
		"do the screens hold together, and is the path between them the one the journeys describe",
	],
	[
		"/schema",
		"the data model",
		"what is stored, what points at what, and which links the database enforces",
	],
];

/**
 * The documents, and what each owns.
 *
 * One question each, and none repeats another — that is the property worth
 * stating on a page somebody reads before opening any of them. They are listed
 * rather than linked because they are files in the repository, not routes, and a
 * link that opens nothing is worse than a path you can copy.
 */
const DOCUMENTS: [string, string][] = [
	["CONTEXT.md", "the domain: the glossary, the invariants, what is ignored"],
	["docs/ux.md", "every screen, and every named state"],
	["docs/userflow.md", "the journeys, and the decided edge cases"],
	["docs/layout.md", "the column, the grid, the density"],
	[
		"docs/guidelines.md",
		"the conventions this product needs and no other would",
	],
	["docs/stack.md", "what follows from the tools. Owned by the kernel"],
	[
		"docs/analytics.md",
		"PostHog: errors from the first visit, product data behind consent",
	],
	[
		"docs/design-tooling.md",
		"the three pages above, and the recipes for adding to them",
	],
	["docs/kernel.md", "what the kernel owns, and how an update arrives"],
	[
		"docs/mobile.md",
		"whether this product has a native app, and what it shares",
	],
	["docs/monorepo.md", "the day a second application needs its own workspace"],
	["docs/deploying.md", "how a push to main reaches production"],
	[
		"docs/releasing.md",
		"when a tag is worth posing, and what its message says",
	],
];

/**
 * A path a reader copies back, kept in monospace because it is typed verbatim.
 *
 * `Caption` is for labels and annotates with the sans; a path is the one thing
 * here that has to survive being pasted into a terminal, so it stays monospace
 * and unuppercased — `CONTEXT.MD` opens no file and `/DESIGN` is not an address.
 * `docs/design-tooling.md` names this split and the technical pages keep a local
 * `Ident` for the same reason.
 */
function Path({ children }: { children: React.ReactNode }) {
	return (
		<span className="pt-px font-mono text-[0.8125rem] text-foreground">
			{children}
		</span>
	);
}

function Row({
	label,
	word = false,
	children,
}: {
	label: string;
	/** A word is a category label and renders in the sans register. A path is
	 * copied and stays monospace. */
	word?: boolean;
	children: React.ReactNode;
}) {
	return (
		<div className="grid grid-cols-[var(--manifest-label)_1fr] gap-4 py-2">
			{word ? (
				<Caption className="pt-px text-foreground">{label}</Caption>
			) : (
				<Path>{label}</Path>
			)}
			<div className="max-w-[68ch] text-[0.9375rem] leading-[1.5]">
				{children}
			</div>
		</div>
	);
}

function Section({
	title,
	children,
}: {
	title: string;
	children: React.ReactNode;
}) {
	return (
		<section className="flex flex-col">
			{/* The label register, which is how this project marks everything that
			    is scaffolding rather than product. No rules, no frames: what
			    separates the two is a register and never a line. */}
			<Caption className="pb-3">{title}</Caption>
			{children}
		</section>
	);
}

function Manifest() {
	const tables = Object.keys(schema.tables);
	const dependencies = Object.keys(pkg.dependencies ?? {}).length;

	return (
		<div className="min-h-svh bg-background">
			{/*
			 * One label column for the whole page, sized to the longest thing in it
			 * — `docs/design-tooling.md`, which measures 192 px, with a notch of
			 * slack so a different font rendering cannot make it touch the gap.
			 *
			 * `technical.tsx` argues the opposite and is right about its own case:
			 * three tables that sit apart, where the column needing the room is not
			 * the same one twice. These four sections stack in one reading flow, and
			 * the eye follows the left edge of the right column down the page. Two
			 * edges in one scroll read as a mistake rather than as a distinction.
			 */}
			<div
				style={{ "--manifest-label": "13rem" } as React.CSSProperties}
				className="mx-auto flex w-full max-w-wide flex-col gap-12 p-gutter py-16"
			>
				<header className="flex flex-col gap-3">
					<h1 className="font-medium text-[2.5rem] leading-none tracking-tight">
						{APP.name}
					</h1>
					<p className="max-w-[64ch] text-[0.9375rem] text-muted-foreground leading-[1.6]">
						Everything on this page is read from the thing it describes. Nothing
						is written twice, so nothing here can disagree with the code.
					</p>
				</header>

				<Section title="Look at it">
					{INSTRUMENTS.map(([path, name, question]) => (
						<Link
							key={path}
							to={path}
							className="group grid grid-cols-[var(--manifest-label)_1fr] gap-4 py-2"
						>
							<Path>{path}</Path>
							<div className="max-w-[68ch] text-[0.9375rem] leading-[1.5]">
								{/* The affordance is an underline on the one line that names
								    the thing, not a filled surface behind the whole row. A
								    surface here spanned the grid rather than the text — 400 px
								    of lit background past the last word — and at the card
								    radius it read as a pill somebody had left floating. */}
								<span className="underline decoration-transparent underline-offset-4 transition-colors group-hover:decoration-current">
									{name}
								</span>
								<span className="block text-muted-foreground transition-colors group-hover:text-foreground">
									{question}
								</span>
							</div>
						</Link>
					))}
				</Section>

				<Section title="Made of">
					{LAYERS.map(([layer, what, where]) => (
						<Row key={layer} label={layer} word>
							{what}
							<span className="block text-muted-foreground">{where}</span>
						</Row>
					))}
				</Section>

				<Section title="Right now">
					<Row label="version" word>
						<span data-numeric>{BUILD.version}</span>
						<span className="block text-muted-foreground">
							{BUILD.commit}, built{" "}
							{BUILD.builtAt.replace("T", " ").slice(0, 16)}
						</span>
					</Row>
					<Row label="schema" word>
						{tables.length
							? tables.join(", ")
							: "no tables yet — /kernel-schema writes the first"}
					</Row>
					<Row label="dependencies" word>
						<span data-numeric>{dependencies}</span> in the manifest
						<span className="block text-muted-foreground">
							each one named and argued on /design, entry Libraries
						</span>
					</Row>
					<Row label="analytics" word>
						{ANALYTICS_ENABLED
							? "on — errors from the first visit, product data behind consent"
							: "off — nothing captured, and the SDK is not downloaded"}
					</Row>
				</Section>

				<Section title="Written down">
					{DOCUMENTS.map(([path, owns]) => (
						<Row key={path} label={path}>
							{owns}
						</Row>
					))}
				</Section>

				<footer className="text-muted-foreground">
					<Caption>
						this page does not ship — it 404s in production, like the three
						above
					</Caption>
				</footer>
			</div>
		</div>
	);
}
