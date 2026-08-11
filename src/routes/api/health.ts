import { createFileRoute } from "@tanstack/react-router";
import { BUILD } from "#/lib/version.ts";

/**
 * Which build of the front end is live, in one request.
 *
 * The page cannot be asked, and that is the whole reason this exists. The
 * footer prints the same string, but the shell is streamed: the first flush is
 * a script harness and the markup carrying the footer arrives once the Convex
 * subscription resolves. A deploy check greping the response body would be
 * measuring how fast the page settles, not which bundle answered.
 *
 * The Convex half already answers the same question at `GET /version` on the
 * deployment. This is its counterpart, and the two are expected to disagree for
 * a minute at each deploy — `docs/deploying.md` says why that is allowed.
 *
 * `no-store`, because a cached answer to "which build is this" is worse than no
 * answer: it would be believed.
 */
export const Route = createFileRoute("/api/health")({
	server: {
		handlers: {
			GET: () =>
				Response.json(BUILD, {
					headers: { "cache-control": "no-store" },
				}),
		},
	},
});
