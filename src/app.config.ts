/**
 * Who this app is, in one place.
 *
 * The name is a handle in more places than anyone remembers: the document
 * title, the theme's storage key, the console line, the version header, the
 * exported SVG filenames, the documentation's last sidebar group. Each of those
 * is something a person or a script holds onto, and each used to be a separate
 * decision nobody made twice.
 *
 * Two values are declared. **Everything else is derived**, because a handle
 * spelled out beside the name it comes from is the same value written twice:
 * rename the app, forget one of them, and the theme is read from a key nothing
 * writes any more — a failure that looks like a lost preference rather than a
 * missed rename.
 *
 * This module is imported from both sides. `convex/http.ts` reaches it with a
 * relative path, the way `src/` reaches `convex/rules/` in the other direction:
 * there is one app and it cannot be named differently at each end.
 *
 * **One handle is deliberately not here**: the build override the workflows set,
 * `APP_VERSION` and `APP_COMMIT`. A YAML file cannot import this module, so a
 * name derived from the slug would be a second copy living in three workflows —
 * exactly the failure this file exists to remove. Those two are fixed, neutral
 * and read only by `scripts/version.ts`; nobody outside the build ever sees them.
 *
 * `/kernel-new` writes the two values below. Until it has run they are the
 * kernel's own placeholders, which is why every page says "App".
 */

/** What a reader sees. Capitalised, spaced, punctuated if it has to be. */
const NAME = "App";

/**
 * What a machine sees. Lowercase, no space, safe in a storage key, a header
 * name, an environment variable and a filename — the five places it lands.
 */
const SLUG = "app";

export const APP = {
	name: NAME,
	slug: SLUG,

	/** `localStorage`, namespaced so two apps on one origin cannot collide. */
	storageKey: (of: string) => `${SLUG}:${of}`,

	/**
	 * `X-App-Version`, on `/version`. A custom header, so the name is ours to
	 * choose and ours to keep — anything curling the deployment greps for it.
	 */
	versionHeader: `X-${NAME}-Version`,

	/** `window.__app__`. For a console, never for product code. */
	windowGlobal: `__${SLUG}__`,

	/** `app-flows.svg`, `app-schema.svg`. */
	exportFilename: (of: string) => `${SLUG}-${of}.svg`,
} as const;
