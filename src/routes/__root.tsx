import { ConvexBetterAuthProvider } from "@convex-dev/better-auth/react";
import type { ConvexQueryClient } from "@convex-dev/react-query";
import { TanStackDevtools } from "@tanstack/react-devtools";
import type { QueryClient } from "@tanstack/react-query";
import {
	createRootRouteWithContext,
	type ErrorComponentProps,
	HeadContent,
	Scripts,
	useRouterState,
} from "@tanstack/react-router";
import { TanStackRouterDevtoolsPanel } from "@tanstack/react-router-devtools";
import { createServerFn } from "@tanstack/react-start";
import { useEffect } from "react";
import { APP } from "#/app.config.ts";
import { FailureView } from "#/components/screens/failure.tsx";
import { Shell } from "#/components/shell.tsx";
import {
	captureError,
	capturePageview,
	startAnalytics,
} from "#/lib/analytics.ts";
import { authClient } from "#/lib/auth-client.ts";
import { getToken } from "#/lib/auth-server.ts";
import { THEME_BOOTSTRAP } from "#/lib/use-theme.ts";
import { announceBuild } from "#/lib/version.ts";
import TanStackQueryDevtools from "../integrations/tanstack-query/devtools";
import appCss from "../styles.css?url";

interface MyRouterContext {
	queryClient: QueryClient;
	/**
	 * Null when the bundle was built without a backend. `#/lib/backend.ts` says
	 * why that is a value rather than a crash, and this file is the one place
	 * that has to act on it: no Convex client means no Convex provider, which is
	 * what lets `/design`, `/prototype` and `/schema` serve.
	 */
	convexQueryClient: ConvexQueryClient | null;
}

const getAuth = createServerFn({ method: "GET" }).handler(async () => {
	return await getToken();
});

export const Route = createRootRouteWithContext<MyRouterContext>()({
	head: () => ({
		meta: [
			{ charSet: "utf-8" },
			{ name: "viewport", content: "width=device-width, initial-scale=1" },
			{ title: APP.name },
		],
		links: [
			{ rel: "stylesheet", href: appCss },
			{ rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
		],
	}),
	beforeLoad: async (ctx) => {
		const token = await getAuth();

		if (token) {
			ctx.context.convexQueryClient?.serverHttpClient?.setAuth(token);
		}

		return { isAuthenticated: !!token, token };
	},
	// Without this, a wrong URL renders TanStack's generic "Not Found" — which
	// itself warns in the console that nobody configured it.
	notFoundComponent: NotFound,
	// And without THIS, everything that is not a wrong URL — a render that throws,
	// a `beforeLoad` that rejects — fell through to TanStack's default error page:
	// a stack trace in development, and in production a page belonging to no
	// product. A 404 got a screen because a wrong address is easy to picture. This
	// one went years without because nobody pictures it.
	errorComponent: ErrorScreen,
	shellComponent: RootDocument,
});

function NotFound() {
	return (
		<Shell className="gap-4">
			<FailureView code={404} />
		</Shell>
	);
}

/**
 * The technical message is passed in development ONLY.
 *
 * `docs/ux.md` asks that an error say what to do rather than what failed, and the
 * rule is written for the reader. It is not an argument for making whoever has to
 * fix it go and read the console, so the gate lives here, at the route, and the
 * view stays a view.
 */
function ErrorScreen({ error, reset }: ErrorComponentProps) {
	/*
	 * The one error the SDK's own handler will not see.
	 *
	 * `capture_exceptions` catches what reaches `window.onerror`, and a React
	 * render that throws does not: the error boundary caught it first. So the
	 * screen that shows the failure is also the only place that can report it.
	 *
	 * In an effect rather than in the body, because a render must not have side
	 * effects — and because React 19 renders this twice in development, where the
	 * dependency keeps it to one send per distinct error.
	 */
	useEffect(() => {
		captureError(error, { boundary: "root", recoverable: true });
	}, [error]);

	return (
		<Shell className="gap-4">
			<FailureView
				code={500}
				onRetry={reset}
				detail={import.meta.env.DEV ? String(error?.message ?? error) : null}
			/>
		</Shell>
	);
}

function RootDocument({ children }: { children: React.ReactNode }) {
	const { convexQueryClient, token } = Route.useRouteContext();

	// In an effect and not at module load: on the server this module is imported
	// once per process, so a top-level call would print the build into the
	// terminal on boot and never again — the wrong console and the wrong moment.
	// Here it runs in the browser, on the first hydration, on every session.
	useEffect(announceBuild, []);

	// Same reason, and one more: `posthog-js` is a browser SDK. Starting it in an
	// effect is what keeps it out of the server render entirely. A no-op when no
	// key is configured, which is the kernel's default.
	useEffect(startAnalytics, []);

	/*
	 * One pageview per resolved route, and the router is what decides that.
	 *
	 * PostHog's own `capture_pageview` is off in `analytics.ts` for exactly this:
	 * in a single-page app it fires on the first load and then never again, since
	 * no document navigation follows. Reading the router's resolved path instead
	 * means a pageview arrives when the reader has actually arrived somewhere —
	 * after `beforeLoad`, not while it is still deciding.
	 */
	const pathname = useRouterState({ select: (s) => s.location.pathname });
	useEffect(() => capturePageview(pathname), [pathname]);

	// Named once because it is mounted from two places below, and the two must
	// stay identical: a devtools panel present in one branch and absent in the
	// other is a difference nobody would think to look for.
	const application = (
		<>
			{children}
			<TanStackDevtools
				config={{ position: "bottom-right" }}
				plugins={[
					{
						name: "Tanstack Router",
						render: <TanStackRouterDevtoolsPanel />,
					},
					TanStackQueryDevtools,
				]}
			/>
		</>
	);

	return (
		// `data-theme` is set by the script below, so BEFORE React hydrates: the
		// server renders an `<html>` with no attribute and the client finds one. That
		// is the accepted trade-off for not showing a flash of theme, and it covers
		// this attribute alone — React leaves the client's value in place. Without
		// this annotation it would warn on every load, and a permanent warning ends
		// up hiding the real ones.
		<html lang="en" suppressHydrationWarning>
			<head>
				<HeadContent />
				{/* Before any paint. Dark is the default and carries no attribute: only a
				    reader who chose light needs this script to run, and without it they
				    would see a dark frame for as long as React takes to hydrate. */}
				{/* biome-ignore lint/security/noDangerouslySetInnerHtml: inline theme script, constant content */}
				<script dangerouslySetInnerHTML={{ __html: THEME_BOOTSTRAP }} />
			</head>
			<body>
				{/* The provider is conditional, and it is the only thing in this
				    document that is. Without a backend there is no Convex client to
				    hand it, and wrapping the tree in a provider holding null would
				    push the failure into every consumer instead of stopping it here.
				    What is left renders: the boards read frozen data, and a product
				    route renders its shell and fails at its first query — which is
				    the right place to find out, and `bun run dev:design` is the
				    command that says you accepted it. */}
				{convexQueryClient ? (
					<ConvexBetterAuthProvider
						client={convexQueryClient.convexClient}
						authClient={authClient}
						initialToken={token}
					>
						{application}
					</ConvexBetterAuthProvider>
				) : (
					application
				)}
				<Scripts />
			</body>
		</html>
	);
}
