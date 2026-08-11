import { httpRouter } from "convex/server";
// The app is named on both sides of the wire and must not be named twice. The
// relative path is how the two halves already reach each other: `src/` imports
// `convex/rules/` the same way, in the other direction.
import { APP } from "../src/app.config";
import { httpAction } from "./_generated/server";
import { authComponent, createAuth } from "./auth";
import { buildInfo } from "./version";

/**
 * The HTTP surface, and it hosts two things at once.
 *
 * `authComponent.registerRoutes()` puts Better Auth's own routes on this router,
 * and the app's endpoints go on the same one. That is not a conflict, but it is
 * worth knowing before opening this file expecting to find only one or only the
 * other.
 *
 * An `httpAction` is the right shape for exactly two needs: returning something
 * that is not JSON, and being callable by something that is not the Convex
 * client. `/version` below is the second kind — `curl` has to be able to ask.
 * See `docs/stack.md`.
 */
const http = httpRouter();

authComponent.registerRoutes(http, createAuth);

/**
 * The client lives on SITE_URL, an endpoint here on `*.convex.site`: requests
 * are cross-origin, and a `fetch` carrying an `Authorization` header triggers a
 * preflight. Without these headers the browser rejects the response without any
 * server error showing up at all.
 */
function corsHeaders(): Record<string, string> {
	return {
		"Access-Control-Allow-Origin": process.env.SITE_URL ?? "*",
		"Access-Control-Allow-Methods": "GET, OPTIONS",
		"Access-Control-Allow-Headers": "Authorization, Content-Type",
		Vary: "Origin",
	};
}

/**
 * Which build is deployed, without a session and without a client.
 *
 * `curl "$VITE_CONVEX_SITE_URL/version"` is the whole interface, and that is the
 * point: a smoke test running against a live deployment otherwise has no way to
 * record WHICH one, so a run that passed and a run that failed are two results
 * about the same address and possibly two different backends.
 *
 * Both the header and the body carry it. The body for anything reading JSON, the
 * header for anything that only has the response line to look at.
 *
 * `no-store`, because the one question this answers is whether what is deployed
 * is what you just deployed, and a cached answer answers a different question.
 */
http.route({
	path: "/version",
	method: "GET",
	handler: httpAction(async () => {
		const build = buildInfo();
		return new Response(JSON.stringify(build), {
			status: 200,
			headers: {
				"Content-Type": "application/json",
				[APP.versionHeader]: build.version,
				// Without this the header exists and the browser hides it: a
				// cross-origin `fetch` may only read the safelisted ones. curl was
				// never affected, which is exactly how this kind of omission survives.
				"Access-Control-Expose-Headers": APP.versionHeader,
				"Cache-Control": "no-store",
				...corsHeaders(),
			},
		});
	}),
});

export default http;
