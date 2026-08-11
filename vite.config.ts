import { cloudflare } from "@cloudflare/vite-plugin";
import tailwindcss from "@tailwindcss/vite";
import { devtools } from "@tanstack/devtools-vite";

import { tanstackStart } from "@tanstack/react-start/plugin/vite";

import viteReact from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { resolveBuildInfo } from "./scripts/version.ts";

/**
 * Resolved ONCE, when the config is evaluated: at the start of a build, and at
 * the start of a dev server. So in development `builtAt` is the moment `bun run
 * dev` was typed and the version stops moving under HMR — which is correct, not
 * a compromise. The bundle a page is running is the one the server started with.
 */
const build = resolveBuildInfo();

const config = defineConfig({
	resolve: { tsconfigPaths: true },
	/**
	 * The version, baked into the bundle rather than fetched.
	 *
	 * `define` is a textual substitution performed at build time, which is the
	 * only mechanism that reaches both halves of this app: the client bundle and
	 * the SSR bundle get the same three literals, so a server-rendered page and
	 * the script that hydrates it can never disagree about which build they are.
	 * An environment variable read at runtime would not have that property.
	 *
	 * Read in one place, `src/lib/version.ts`, which is where the identifiers are
	 * declared to TypeScript. Nothing else should reference them.
	 */
	define: {
		__APP_VERSION__: JSON.stringify(build.version),
		__APP_COMMIT__: JSON.stringify(build.commit),
		__APP_BUILT_AT__: JSON.stringify(build.builtAt),
	},
	// Without this, module resolution fails under SSR. A trap documented by the
	// official Convex + Better Auth guide, and its cause is not guessable.
	ssr: { noExternal: ["@convex-dev/better-auth"] },
	/**
	 * `cloudflare()` comes first, and the order is not cosmetic: it claims the
	 * `ssr` environment before `tanstackStart()` configures it, so the server
	 * bundle is built for workerd rather than for a Node host. Put it after and
	 * the build succeeds while producing something the Workers runtime cannot
	 * run — which is only discovered on deploy.
	 */
	plugins: [
		cloudflare({ viteEnvironment: { name: "ssr" } }),
		devtools(),
		tailwindcss(),
		tanstackStart(),
		viteReact(),
	],
});

export default config;
