import { query } from "./_generated/server";

/**
 * Which build of the backend is answering.
 *
 * The front end gets its version baked in at bundle time by Vite. Nothing
 * equivalent exists here: `convex deploy` bundles this directory on its own,
 * with no build step of ours to hook into and no git to ask — a Convex function
 * has no filesystem and no subprocess. So the version arrives the only way it
 * can, as a deployment environment variable, set by `scripts/stamp-version.ts`
 * immediately AFTER the deploy that shipped this code.
 *
 * After, and never before, and the ordering is the whole guarantee. Setting the
 * variable first would leave a window in which the deployment claims a version
 * whose code is not live yet — a claim nobody can check and everybody would
 * believe. Setting it last leaves the opposite window, in which it still reports
 * the previous version for a few seconds. Under-reporting is a stale answer;
 * over-reporting is a lie.
 *
 * `unstamped` is therefore a real state and not an error: a deployment made with
 * a bare `convex deploy`, or the local `convex dev` deployment nobody stamped.
 */
export function buildInfo(): { version: string; builtAt: string | null } {
	return {
		version: process.env.APP_VERSION ?? "unstamped",
		builtAt: process.env.APP_BUILT_AT ?? null,
	};
}

/**
 * Public, and it has to be: the same string is served unauthenticated on
 * `/version`, so requiring a session here would protect nothing and only make
 * the two answers disagree about who may read them.
 *
 * The product does not call it. The page footer prints the bundle's own version,
 * which is baked in and needs nobody's permission; this exists for a dashboard,
 * a script, or a console asking which backend is live.
 */
export const deployed = query({
	args: {},
	handler: async () => buildInfo(),
});
