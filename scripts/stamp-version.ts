/**
 * Tells a Convex deployment which build it is running.
 *
 *   bun run stamp-version           # the dev deployment
 *   bun run stamp-version --prod    # production
 *
 * Run AFTER `convex deploy`, never before — `convex/version.ts` argues the
 * ordering, and it is the only thing that makes the reported version worth
 * reading. `bun run deploy` chains the two in that order so nobody has to
 * remember.
 *
 * Two variables and not one: a version alone cannot distinguish a redeploy of
 * the same commit from the deploy that first shipped it, and telling those apart
 * is most of what one asks a deployed build.
 */
import { execFileSync } from "node:child_process";
import { resolveBuildInfo } from "./version.ts";

const prod = process.argv.includes("--prod");
const build = resolveBuildInfo();

// A dirty tree names a build that exists on one machine and nowhere else.
// Stamping production with it would put a version onto a deployment that no
// commit can be checked out to reproduce.
if (prod && build.version.endsWith("-dirty")) {
	console.error(
		`Refusing to stamp production with ${build.version}: commit or stash first.`,
	);
	process.exit(1);
}

for (const [name, value] of [
	["APP_VERSION", build.version],
	["APP_BUILT_AT", build.builtAt],
] as const) {
	execFileSync(
		"bunx",
		["convex", "env", "set", ...(prod ? ["--prod"] : []), name, value],
		{ stdio: "inherit" },
	);
}

console.log(
	`Stamped ${prod ? "production" : "the dev deployment"} as ${build.version}.`,
);
