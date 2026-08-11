import { convexBetterAuthReactStart } from "@convex-dev/better-auth/react-start";

/**
 * `import.meta.env` and not `process.env`, and the difference is the whole
 * reason this file has a comment.
 *
 * `process.env` is a runtime read. It works on a Node or Bun host, where
 * something populated the environment before the process started. It does not
 * work on Cloudflare Workers: a Worker has no ambient environment, only the
 * bindings declared for it, so both values arrived here as `undefined` — and
 * the non-null assertions said nothing. The library then fell back to reading
 * `CONVEX_SITE_URL` itself, found nothing, and threw `HTTPError` on the first
 * request. Every page returned 500 while the static assets served perfectly,
 * which is a confusing shape of failure to arrive at from a green build.
 *
 * `import.meta.env` is a build-time substitution. Vite replaces both names with
 * string literals while bundling, so there is nothing left to read at runtime
 * and nothing to forget to configure. It also makes this file agree with
 * `src/integrations/tanstack-query/root-provider.tsx`, which has always read
 * the client half the same way: one value, baked once, in both bundles.
 *
 * The throw is ours rather than the library's, because the library's message
 * names a variable this project does not use and points at `.env.local` when
 * the real cause is a build that was handed nothing.
 */
const convexUrl = import.meta.env.VITE_CONVEX_URL;
const convexSiteUrl = import.meta.env.VITE_CONVEX_SITE_URL;

if (!convexUrl || !convexSiteUrl) {
	throw new Error(
		"VITE_CONVEX_URL and VITE_CONVEX_SITE_URL must be set when the bundle is built. They are baked in, so setting them at runtime is too late.",
	);
}

export const {
	handler,
	getToken,
	fetchAuthQuery,
	fetchAuthMutation,
	fetchAuthAction,
} = convexBetterAuthReactStart({
	convexUrl,
	convexSiteUrl,
	basePath: "/api/auth",
});
