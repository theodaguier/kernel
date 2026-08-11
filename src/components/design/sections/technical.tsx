import { Link } from "@tanstack/react-router";
import type * as React from "react";

import {
	Demo,
	Doc,
	Mono,
	SpecRow,
	SpecTable,
} from "#/components/design/demo.tsx";
import {
	DELIVERY,
	type Group,
	LAYERS,
	MODULES,
	ROLES,
	TREE,
} from "#/config/stack.ts";
import pkg from "../../../../package.json";

/**
 * The technical pages.
 *
 * The rest of this catalog judges what a screen looks like. These four answer the
 * question a reader arrives with before any of that: what is this thing made of,
 * where does each piece run, and what may call what.
 *
 * They are MAPS, and deliberately not documents. Every argument they touch is
 * already written down and argued at length somewhere in `docs/` or beside the
 * code it concerns, so a page here names the decision and says where it lives. A
 * second copy of `docs/deploying.md` rendered in a browser would be wrong within
 * the week, and nobody would know which of the two was.
 *
 * One exception, and it is the point of the Libraries page: the dependency list
 * is read from `package.json` rather than retyped, so a package added without a
 * line of explanation shows up as undocumented instead of not showing up at all.
 */

/*
 * Three templates rather than one, because the column that needs the room is not
 * the same one twice. The layers table gives it to what runs, the module table to
 * what a module answers, and both keep their short column short: a template
 * shared between two tables that disagree about which cell is long wraps one of
 * them on every row.
 */
const COLS_TWO = "14rem 1fr";
const COLS_LAYERS = "8.5rem 1fr 11rem";
const COLS_MODULES = "9rem 5.5rem 1fr";

/**
 * A name that has to be typed back exactly: a package, a path, a command.
 *
 * `Mono` is the annotation register and it uppercases, which is right for a
 * label and wrong for anything a reader will copy — `@TANSTACK/REACT-ROUTER`
 * installs nothing. Same family, same size, without the transform and without the
 * tracking that only earns its keep on capitals.
 */
function Ident({ children }: { children: React.ReactNode }) {
	return (
		<span className="font-mono text-[0.8125rem] text-foreground">
			{children}
		</span>
	);
}

/* -------------------------------------------------------------------------- */

export function StackDoc() {
	return (
		<Doc
			id="stack"
			name="Stack"
			usage={
				<>
					Five layers, one language. What runs <b>where</b> is the only thing
					this page settles; how any of it is deployed is{" "}
					<code>docs/deploying.md</code>, and what the domain means is{" "}
					<code>CONTEXT.md</code>.
				</>
			}
		>
			<Demo
				title="The layers"
				plain
				footer={
					<>
						<span className="block">
							The audio row is the one that is a product decision rather than an
							infrastructure one. A Deezer preview URL is signed and expires
							within about fifteen minutes, so nothing durable can hold it — and
							the client never receives one at all. It asks <code>/audio</code>{" "}
							for the tier it is entitled to and gets exactly that many bytes
							back, which is what makes the six-attempt rule structural instead
							of declarative.
						</span>
						<span className="block">
							Convex is a database and a server at once, and every function is a
							transaction. That is what lets the day's puzzle be materialised by
							whichever player arrives first without a scheduled job and without
							a race: two simultaneous players cannot create two puzzles for the
							same date.
						</span>
					</>
				}
			>
				<SpecTable cols={COLS_LAYERS} headers={["layer", "what", "where"]}>
					{LAYERS.map(([layer, what, where]) => (
						<SpecRow key={layer} cols={COLS_LAYERS}>
							<Mono className="text-foreground">{layer}</Mono>
							<span className="text-[0.8125rem] text-foreground">{what}</span>
							<span className="text-[0.8125rem] text-muted-foreground">
								{where}
							</span>
						</SpecRow>
					))}
				</SpecTable>
			</Demo>

			<Demo
				title="One language, two projects"
				footer={
					<>
						<code>bun run typecheck</code> runs TypeScript twice, over{" "}
						<code>tsconfig.json</code> and <code>convex/tsconfig.json</code>.
						The second is not a duplicate: Convex functions run in their own
						runtime and read <code>process.env</code>, so they are typechecked
						against a different set of globals. A change that compiles in one
						and not the other is exactly the kind the split exists to catch.
					</>
				}
			/>

			<Demo
				title="What is deliberately absent"
				footer={
					<>
						<span className="block">
							<b>No ORM and no migration tool.</b> The schema is a TypeScript
							file, and a field is added by editing it.
						</span>
						<span className="block">
							<b>No state manager.</b> A Convex query is a live subscription;
							the server is the state, and there is nothing to mirror on the
							client.
						</span>
						<span className="block">
							<b>No test runner.</b> The three checks are scripts run by hand or
							by CI: <code>test:catalog</code> audits the track list against
							Deezer, <code>test:rules</code> asserts the game rules,{" "}
							<code>test:engine</code> plays a real deployment through a game in
							Python. A runner would add a configuration surface for three
							files.
						</span>
						<span className="block">
							<b>No canvas library</b> behind the two boards. One CSS transform
							and two listeners, argued in <code>canvas.tsx</code>.
						</span>
					</>
				}
			/>
		</Doc>
	);
}

/* -------------------------------------------------------------------------- */

export function RepositoryDoc() {
	return (
		<Doc
			id="repository"
			name="Repository"
			usage={
				<>
					Where things live. The split that matters is not <code>src/</code>{" "}
					against <code>convex/</code> — it is <b>a screen against its data</b>:
					every screen is a view with no session and no query, which is what
					lets the flow board render all twenty-odd of its states.
				</>
			}
		>
			<Demo
				title="The map"
				plain
				footer={
					<>
						<span className="block">
							<code>convex/rules/</code> is the load-bearing directory. Nothing
							in it touches the database or the network: it takes values and
							returns decisions, so a mutation, an HTTP handler, the flow
							board's fixtures and <code>test:rules</code> can all read the same
							function. A rule that reached for a document would immediately
							stop being usable by three of those four.
						</span>
						<span className="block">
							Two aliases point at <code>src/</code>, <code>#/</code> and{" "}
							<code>@/</code>. They are the same directory; <code>#/</code> is
							the one to write, and the handful of <code>@/</code> imports left
							are older files nobody has had a reason to touch.
						</span>
					</>
				}
			>
				<SpecTable cols={COLS_TWO} headers={["path", "what it holds"]}>
					{TREE.map(([path, what]) => (
						<SpecRow key={path} cols={COLS_TWO}>
							<Ident>{path}</Ident>
							<span className="text-[0.8125rem] text-muted-foreground">
								{what}
							</span>
						</SpecRow>
					))}
				</SpecTable>
			</Demo>

			<Demo
				title="The three documentation pages"
				footer={
					<>
						<code>/design</code> judges a component, <code>/prototype</code>{" "}
						judges the path between screens, and{" "}
						<Link to="/schema" className="underline underline-offset-2">
							<code>/schema</code>
						</Link>{" "}
						is read rather than judged. All three carry the same guard —{" "}
						<code>if (import.meta.env.PROD) throw notFound()</code> — because a
						page reachable from the web always ends up indexed, and a player has
						no business on any of them.
					</>
				}
			/>
		</Doc>
	);
}

/* -------------------------------------------------------------------------- */

export function BackendDoc() {
	return (
		<Doc
			id="backend"
			name="Backend"
			usage={
				<>
					Ten modules and one rule between them: <b>the answer never leaves</b>.
					A game in progress reaches the client through{" "}
					<code>rules/publicView.ts</code> and nowhere else, stripped of the
					title, the artist and the cover art.
				</>
			}
		>
			<Demo
				title="The modules"
				plain
				footer={
					<>
						<span className="block">
							<b>Public</b> means callable from a browser, so every one of those
							functions has to assume it will be. <b>Internal</b> means callable
							only from another Convex function or from the dashboard: the
							catalogue is edited from there, never from the product.
						</span>
						<span className="block">
							The split is not a convention to keep to. An exported{" "}
							<code>query</code> is on the public API of the deployment the
							moment it is pushed, and <code>internalQuery</code> is the only
							thing that keeps it off.
						</span>
					</>
				}
			>
				<SpecTable
					cols={COLS_MODULES}
					headers={["module", "reach", "what it answers"]}
				>
					{MODULES.map(([module, reach, what]) => (
						<SpecRow key={module} cols={COLS_MODULES}>
							<Ident>{module}</Ident>
							<Mono>{reach}</Mono>
							<span className="text-[0.8125rem] text-muted-foreground">
								{what}
							</span>
						</SpecRow>
					))}
				</SpecTable>
			</Demo>

			<Demo
				title="The two endpoints that are not functions"
				footer={
					<>
						<span className="block">
							<code>GET /audio</code> serves exactly the bytes the current tier
							is worth, resolving the Deezer URL on every call because it
							expires. It is the whole anti-cheat: there is no preloading, and
							there cannot be.
						</span>
						<span className="block">
							<code>GET /version</code> answers which build is deployed, without
							a session and without a client, so a check run against a live
							deployment can record which one it was talking to. Both live on{" "}
							<code>*.convex.site</code> and are therefore cross-origin, which
							is why <code>SITE_URL</code> is the one environment variable worth
							getting right.
						</span>
					</>
				}
			/>

			<Demo
				title="The data model"
				footer={
					<>
						Four tables, and the shape of them is a board rather than a page:{" "}
						<Link to="/schema" className="underline underline-offset-2">
							open the data model
						</Link>
						. It is derived from <code>convex/schema.ts</code> at runtime, so it
						cannot describe a schema that is no longer there.
					</>
				}
			/>
		</Doc>
	);
}

/* -------------------------------------------------------------------------- */

export function DeliveryDoc() {
	return (
		<Doc
			id="delivery"
			name="Delivery"
			usage={
				<>
					Two halves are deployed, in one workflow, and they are allowed to
					disagree for about a minute at each push. The order below is what
					makes that minute safe. The full argument, the environment split and
					the setup are <code>docs/deploying.md</code>.
				</>
			}
		>
			<Demo
				title="What a push to main runs"
				plain
				footer={
					<>
						<span className="block">
							<b>Convex first</b>, because its schema validation is the cheapest
							rejection in the pipeline and because the skew it produces is an
							old client against a new backend — the direction every backend
							deploy already assumes. App-first would mean a new client calling
							functions that are not there yet.
						</span>
						<span className="block">
							The version is resolved <b>before</b> the deploy and stamped{" "}
							<b>after</b> it. <code>convex deploy</code> regenerates{" "}
							<code>convex/_generated</code>, and a byte moving there makes the
							tree dirty at exactly the moment the stamp would refuse it.
						</span>
					</>
				}
			>
				<SpecTable cols={COLS_TWO} headers={["step", "what it ships"]}>
					{DELIVERY.map(([step, what]) => (
						<SpecRow key={step} cols={COLS_TWO}>
							<Ident>{step}</Ident>
							<span className="text-[0.8125rem] text-muted-foreground">
								{what}
							</span>
						</SpecRow>
					))}
				</SpecTable>
			</Demo>

			<Demo
				title="Where the environment lives"
				footer={
					<>
						<span className="block">
							<b>In the bundle</b>, at build time: <code>VITE_CONVEX_URL</code>{" "}
							and <code>VITE_CONVEX_SITE_URL</code>. A running Worker reads
							neither — they are string literals by the time it starts.
						</span>
						<span className="block">
							<b>On the Convex deployment</b>, set with{" "}
							<code>convex env set --prod</code>: <code>SITE_URL</code>, the
							Better Auth secret and the Google credentials, plus the two the
							stamp writes.
						</span>
						<span className="block">
							<b>
								In <code>wrangler.jsonc</code>
							</b>
							, which is committed: the runtime's own configuration and nothing
							else. A secret there would be a secret in the repository.
						</span>
					</>
				}
			/>

			<Demo
				title="The version, baked in three places at once"
				footer={
					<>
						<code>vite.config.ts</code> substitutes three literals at build
						time, so the server-rendered page and the script that hydrates it
						can never disagree about which build they are. An environment
						variable read at runtime would not have that property. The backend
						carries its own copy, written by the stamp, which is why the two can
						be compared at all.
					</>
				}
			/>
		</Doc>
	);
}

/* -------------------------------------------------------------------------- */

const DECLARED = [
	...Object.keys(pkg.dependencies),
	...Object.keys(pkg.devDependencies),
].sort();

const UNDOCUMENTED = DECLARED.filter((name) => !(name in ROLES));
const STALE = Object.keys(ROLES).filter((name) => !DECLARED.includes(name));

function Libraries({ group }: { group: Group }) {
	const rows = DECLARED.filter((name) => ROLES[name]?.group === group);

	// The header is `package` rather than the group's name: the block is already
	// titled by its `Demo`, and repeating that title three rows lower would print
	// the same word twice.
	return (
		<SpecTable cols={COLS_TWO} headers={["package", "what it is for"]}>
			{rows.map((name) => (
				<SpecRow key={name} cols={COLS_TWO}>
					<Ident>{name}</Ident>
					<span className="text-[0.8125rem] text-muted-foreground">
						{ROLES[name].role}
					</span>
				</SpecRow>
			))}
		</SpecTable>
	);
}

export function LibrariesDoc() {
	return (
		<Doc
			id="libraries"
			name="Libraries"
			usage={
				<>
					Read from <code>package.json</code>, not retyped beside it. The names
					and the count come from the manifest; the only thing written on this
					page is the <b>reason</b>, which is the one thing a manifest cannot
					hold.
				</>
			}
		>
			<Demo
				title="Interface"
				plain
				note="the kit, and what it is built on"
				footer={
					<>
						No version numbers, deliberately. They live in the manifest and the
						lockfile, which are two places that already agree; a third would
						date the moment somebody runs an upgrade.
					</>
				}
			>
				<Libraries group="interface" />
			</Demo>

			<Demo title="Data and identity" plain>
				<Libraries group="data" />
			</Demo>

			<Demo title="Build and tooling" plain>
				<Libraries group="build" />
			</Demo>

			{/*
			 * The reconciliation, and the reason the page reads the manifest at all.
			 *
			 * Both directions are checked. A package installed without a line here
			 * appears in the first list rather than not appearing at all, and a line
			 * left behind after a package is removed appears in the second. Neither
			 * block renders when there is nothing to say, so an empty page is the
			 * page saying the two agree.
			 */}
			{UNDOCUMENTED.length ? (
				<Demo
					title="Not documented yet"
					plain
					note="declared in package.json, unexplained here"
					footer="Write the line. A dependency nobody can name the reason for is a dependency nobody dares remove."
				>
					<SpecTable cols={COLS_TWO} headers={["package", ""]}>
						{UNDOCUMENTED.map((name) => (
							<SpecRow key={name} cols={COLS_TWO}>
								<Ident>{name}</Ident>
								<span />
							</SpecRow>
						))}
					</SpecTable>
				</Demo>
			) : null}

			{STALE.length ? (
				<Demo
					title="Gone from the manifest"
					plain
					note="explained here, no longer installed"
					footer="Delete the line."
				>
					<SpecTable cols={COLS_TWO} headers={["package", ""]}>
						{STALE.map((name) => (
							<SpecRow key={name} cols={COLS_TWO}>
								<Ident>{name}</Ident>
								<span />
							</SpecRow>
						))}
					</SpecTable>
				</Demo>
			) : null}

			<Demo
				title="Three of them are imported by nothing"
				footer={
					<>
						<code>zod</code>, <code>@hookform/resolvers</code> and{" "}
						<code>date-fns</code> are in the manifest and in no import in this
						repository. They came in with the shadcn form and calendar recipes.
						They are listed above with that said plainly rather than removed
						here — dropping a dependency is a change to the manifest, and it
						gets made there.
					</>
				}
			/>
		</Doc>
	);
}
