/**
 * Where the version number comes from, for everything that needs one.
 *
 * Git is the source of truth and `package.json` deliberately carries NO
 * `version` field. The package is private and never published, so a number
 * written there would be a second truth to keep in step with the tags — and it
 * would be stale on every commit that forgot it. `git describe` cannot forget.
 *
 * What it returns, in the three shapes it can take:
 *
 *   v0.3.1                  HEAD is exactly the tag
 *   v0.3.1-4-g9f2c1ab       four commits past it, at 9f2c1ab
 *   v0.3.1-4-g9f2c1ab-dirty the working tree has uncommitted changes
 *
 * The third one is the reason `--dirty` is on: a build made from an edited tree
 * is not the tagged build, and a screenshot of a version that names a commit it
 * does not contain is worse than no version at all.
 *
 * A release is therefore a tag and nothing else:
 *
 *   git tag -a v0.3.1 -m "…" && git push --tags
 *
 * Annotated (`-a`) and not lightweight, because `git describe` without
 * `--tags` only sees annotated ones, and the day someone runs it without the
 * flag the two kinds must not disagree.
 */
import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";

export type BuildInfo = {
	/** `git describe`, or the fallbacks below. Never empty. */
	version: string;
	/** The short SHA on its own, because `version` hides it on an exact tag. */
	commit: string;
	/** ISO 8601, UTC. The moment the bundle was built, not the commit's date. */
	builtAt: string;
};

/**
 * Runs git and swallows every reason it might not answer: no git binary, not a
 * repository, a shallow clone with no tags. None of them is a build failure —
 * they are all "this build cannot know", which is what the fallbacks are for.
 */
function git(...args: string[]): string | null {
	try {
		const out = execFileSync("git", args, {
			encoding: "utf8",
			// stderr silenced: `git describe` on a repository without tags writes a
			// perfectly normal complaint there, and it would print on every build.
			stdio: ["ignore", "pipe", "ignore"],
		});
		return out.trim() || null;
	} catch {
		return null;
	}
}

export function resolveBuildInfo(): BuildInfo {
	// The escape hatch, and it comes first on purpose. A builder that has the
	// answer but not the history — a Docker stage copying only `src`, a CI
	// checkout fetched without tags — must be able to state it rather than be
	// overruled by a `git describe` that would return a bare SHA.
	//
	// The deploy workflow sets it, and no longer because it has to: the bundle
	// is built in CI from a checkout with `fetch-depth: 0`, so `git describe`
	// would answer correctly on its own. It is set as a statement of what the
	// workflow already resolved, which also keeps the stamp step immune to the
	// dirty tree `convex deploy` can leave behind.
	const forced = process.env.APP_VERSION?.trim();

	const described = git(
		"describe",
		"--tags",
		"--always",
		"--dirty",
		// Only OUR tags. Without this filter any tag anyone ever pushed to the
		// repository becomes a version number.
		"--match",
		"v[0-9]*",
	);

	// The same hatch, for the same reason, on the other field. A container built
	// from a checkout with no `.git` — which is every Docker build here, since
	// `.dockerignore` excludes it — can answer `version` through the override
	// above and would still report `unknown` for the commit, which is the one
	// field a bare version string cannot reconstruct when HEAD sits on a tag.
	const forcedCommit = process.env.APP_COMMIT?.trim();
	const commit = forcedCommit || git("rev-parse", "--short=8", "HEAD");

	return {
		// "unversioned" and not "0.0.0": a number, however small, reads as a
		// release that happened. This one has to read as an answer nobody gave.
		version: forced || described || "unversioned",
		commit: commit ?? "unknown",
		builtAt: new Date().toISOString(),
	};
}

// Run directly, it prints the version and nothing else — one line, no trailing
// decoration — so a shell can interpolate it: `convex env set APP_VERSION
// "$(bun run version:print)"`. `--json` prints the whole record instead.
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
	const build = resolveBuildInfo();
	console.log(
		process.argv.includes("--json") ? JSON.stringify(build) : build.version,
	);
}
