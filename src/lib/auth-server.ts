import { convexBetterAuthReactStart } from "@convex-dev/better-auth/react-start";
import {
	HAS_BACKEND,
	NO_BACKEND_MESSAGE,
	requireBackend,
} from "#/lib/backend.ts";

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
 * Both values now arrive through `#/lib/backend`, which reads them exactly the
 * same way and adds one thing: the case where they are absent is a value rather
 * than an exception.
 *
 * **The check used to sit at module scope, and that was the defect.** It ran
 * when the server entry loaded rather than when authentication was used, so a
 * missing variable took down every route in the application — including the
 * three that talk to nothing and are the whole reason somebody would be running
 * this app before its backend exists. `#/lib/backend` carries that account.
 *
 * What replaces it is not silence. Without a backend this module still exports
 * the same five names, and each one fails at the moment it is actually reached:
 * the HTTP handler answers 503, and the three fetchers throw. The one that does
 * NOT fail is `getToken`, and that is deliberate — see below.
 */

type AuthServer = ReturnType<typeof convexBetterAuthReactStart>;

function withoutBackend(): AuthServer {
	const refuse = () => {
		throw new Error(NO_BACKEND_MESSAGE);
	};

	return {
		/* Every `/api/auth/*` request. 503 and not 500: the service is
		   unconfigured rather than broken, and the body says which. */
		handler: async () =>
			new Response(NO_BACKEND_MESSAGE, {
				status: 503,
				headers: { "content-type": "text/plain; charset=utf-8" },
			}),

		/**
		 * Null, and not a throw.
		 *
		 * `__root.tsx` calls this in `beforeLoad`, on EVERY route, and already
		 * handles a falsy token by rendering the application signed out. Which is
		 * the honest answer here: with no backend there is no session, so there is
		 * no token. Throwing instead would restore precisely the failure this
		 * change removed, one layer further down.
		 */
		getToken: async () => null,

		fetchAuthQuery: refuse,
		fetchAuthMutation: refuse,
		fetchAuthAction: refuse,
	} as unknown as AuthServer;
}

/*
 * The cast above is deliberate and it is the one loose seam in this file. The
 * library's five signatures are generic over an api the stub cannot name, and
 * reproducing them would couple this fallback to a type that changes whenever
 * the library does. The stub is exercised by `bun run dev:design`, which is a
 * better check than a signature: it either serves the boards or it does not.
 */

export const {
	handler,
	getToken,
	fetchAuthQuery,
	fetchAuthMutation,
	fetchAuthAction,
} = HAS_BACKEND
	? convexBetterAuthReactStart({
			...requireBackend(),
			basePath: "/api/auth",
		})
	: withoutBackend();
