/**
 * Whether this build has a backend to point at, answered once.
 *
 * Three files used to ask this question and two of them answered it by
 * throwing: `auth-server.ts` at module scope, `root-provider.tsx` inside
 * `getContext()`. The module-scope one is the reason this file exists.
 *
 * **A throw at module scope runs when the server entry loads, not when the
 * thing it guards is used.** `loadEntries` imports the route tree, the route
 * tree imports `__root.tsx`, and that imports `auth-server.ts` — so a missing
 * environment variable took down every route in the application before routing
 * had begun. Including `/design`, `/prototype` and `/schema`, which are the
 * kernel's own instruments, talk to nothing, and are exactly what somebody is
 * using on the day the backend does not exist yet.
 *
 * That was not a trade-off anybody chose. It was an import graph.
 *
 * So the rule here: **the absence of a backend is a value, not an exception.**
 * It is read once, exported as a boolean, and the modules that need a backend
 * degrade rather than refuse. The loud failure stays — see `requireBackend`
 * below and `scripts/predev.ts` — it just happens where it can be understood.
 *
 * `import.meta.env` and not `process.env`: both values are substituted into the
 * bundle while Vite builds it, so there is nothing to read at runtime and
 * nothing for a Worker to be missing. `src/lib/auth-server.ts` carries the long
 * version of that argument, and it is worth reading before changing this line.
 */

export const CONVEX_URL = import.meta.env.VITE_CONVEX_URL;
export const CONVEX_SITE_URL = import.meta.env.VITE_CONVEX_SITE_URL;

/**
 * True when the bundle was built with both URLs.
 *
 * Both, and never one: a build with the query URL and not the site URL reaches
 * Convex and fails every authentication, which is a worse state to be in than
 * having neither because it looks like it works.
 */
export const HAS_BACKEND = Boolean(CONVEX_URL && CONVEX_SITE_URL);

const MESSAGE =
	"This build has no backend. VITE_CONVEX_URL and VITE_CONVEX_SITE_URL are substituted when the bundle is built, so setting them at runtime is too late. Run `bunx convex dev` and then `bun run setup`.";

/**
 * The URLs, or a throw naming what to do about it.
 *
 * For the code paths that genuinely cannot proceed — signing in, reading a
 * query, anything that has to reach Convex. Not for module scope, which is the
 * mistake this file was written to undo.
 */
export function requireBackend(): {
	convexUrl: string;
	convexSiteUrl: string;
} {
	if (!CONVEX_URL || !CONVEX_SITE_URL) throw new Error(MESSAGE);
	return { convexUrl: CONVEX_URL, convexSiteUrl: CONVEX_SITE_URL };
}

/** The same sentence, for a caller that reports rather than throws. */
export const NO_BACKEND_MESSAGE = MESSAGE;
