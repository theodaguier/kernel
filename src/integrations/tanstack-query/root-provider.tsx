import { ConvexQueryClient } from "@convex-dev/react-query";
import { QueryClient } from "@tanstack/react-query";
import { HAS_BACKEND, requireBackend } from "#/lib/backend.ts";

/**
 * The router's context: a query client, and the Convex client behind it.
 *
 * **`convexQueryClient` is nullable, and that is the whole shape of this file.**
 * Without a backend there is no client to build — `ConvexQueryClient` wants a
 * URL in its constructor — and the honest representation of that is `null`
 * rather than a client pointed at a placeholder. A placeholder would connect to
 * nothing while looking like a connection, and every failure downstream would
 * be a network error rather than a missing configuration.
 *
 * This used to throw instead. It ran on every request through `getRouter()`,
 * so the three routes that need no backend could not be served either. See
 * `#/lib/backend.ts` for why that stopped being acceptable.
 *
 * The consumer is `src/routes/__root.tsx`, and it is the one place that has to
 * know: it skips the Convex provider when this is null, which is what lets
 * `/design`, `/prototype` and `/schema` render.
 */
export function getContext(): {
	queryClient: QueryClient;
	convexQueryClient: ConvexQueryClient | null;
} {
	if (!HAS_BACKEND) {
		// A plain query client. Nothing in the product's data layer works, and the
		// boards do not use it — they render frozen data by construction, which is
		// what `docs/design-tooling.md` argues they are for.
		return { queryClient: new QueryClient(), convexQueryClient: null };
	}

	const { convexUrl } = requireBackend();

	// `expectAuth` keeps queries from leaving before the initial authentication
	// resolves. Documented cost: signing out requires a page reload. See
	// docs/stack.md.
	const convexQueryClient = new ConvexQueryClient(convexUrl, {
		expectAuth: true,
	});

	const queryClient = new QueryClient({
		defaultOptions: {
			queries: {
				queryKeyHashFn: convexQueryClient.hashFn(),
				queryFn: convexQueryClient.queryFn(),
			},
		},
	});

	convexQueryClient.connect(queryClient);

	return { queryClient, convexQueryClient };
}
