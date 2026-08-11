import { APP } from "#/app.config";

/**
 * The build the reader is looking at.
 *
 * The three identifiers below do not exist at runtime: Vite replaces them with
 * string literals while bundling, from `git describe` — see the `define` block
 * in `vite.config.ts` and `scripts/version.ts` under it. Declaring them here and
 * nowhere else is deliberate. They are the only globals in the product, and a
 * global with one reader behaves like an import.
 */
declare const __APP_VERSION__: string;
declare const __APP_COMMIT__: string;
declare const __APP_BUILT_AT__: string;

export const BUILD = {
	/** `v0.3.1`, or `v0.3.1-4-g9f2c1ab`, or `unversioned`. */
	version: __APP_VERSION__,
	/** The short SHA, which `version` hides when HEAD sits exactly on a tag. */
	commit: __APP_COMMIT__,
	builtAt: __APP_BUILT_AT__,
} as const;

let announced = false;

/**
 * Prints the build to the console, once, and leaves it on `window`.
 *
 * The one-line print is for whoever has the page open and a problem; the object
 * is for whoever is driving the page from a script and wants the fields apart.
 * Neither is a feature: `docs/ux.md` would refuse both on screen, and the
 * console is exactly where something addressed to nobody in particular belongs.
 *
 * Guarded on `window` because this module is imported by the SSR bundle too, and
 * guarded on `announced` because React 19 mounts effects twice in development —
 * the same line printed twice reads as the page having reloaded.
 *
 * The global's name comes from `APP` rather than from a `declare global` block,
 * because the name is the app's and this file is not. An indexed write is the
 * price: `Window` cannot declare a key whose spelling is only known at runtime.
 */
export function announceBuild(): void {
	if (typeof window === "undefined" || announced) return;
	announced = true;
	(window as unknown as Record<string, unknown>)[APP.windowGlobal] = BUILD;
	console.info(
		`${APP.name} ${BUILD.version} (${BUILD.commit}), built ${BUILD.builtAt}`,
	);
}
