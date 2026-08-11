/**
 * What this product is made of, as data.
 *
 * The Technical pages of the documentation render these five tables; the
 * rendering, the layouts and the two-way reconciliation against `package.json`
 * are the kernel's and live in `src/components/design/sections/technical.tsx`.
 * What is written here is everything a kernel cannot know: which layers this
 * app has, what its directories hold, what its backend modules answer, what a
 * push does, and why each dependency is installed.
 *
 * The one rule these tables follow: **they are maps, not documents**. Every
 * argument they touch is written down and argued at length in `docs/` or beside
 * the code it concerns, so a row here names the decision and says where it
 * lives. A second copy of `docs/deploying.md` rendered in a browser would be
 * wrong within the week, and nobody would know which of the two was.
 */

export const LAYERS: [string, string, string][] = [
	["interface", "React 19, TanStack Router", "the browser"],
	["server render", "TanStack Start", "a Cloudflare Worker"],
	["backend", "Convex functions, all transactional", "Convex cloud"],
	["identity", "Better Auth, as a Convex component", "inside the backend"],
];

/* -------------------------------------------------------------------------- */

export const TREE: [string, string][] = [
	["convex/", "the backend: schema, functions, and the pure rules"],
	[
		"convex/rules/",
		"the pure decisions, importable by anything, calling nothing",
	],
	["src/app.config.ts", "the app's name, and every handle derived from it"],
	["src/config/", "what the kernel renders and cannot know on its own"],
	["src/routes/", "one file per URL, including the three documentation pages"],
	["src/components/screens/", "a screen's appearance, with no data of its own"],
	["src/components/ui/", "the shadcn kit"],
	["src/components/design/", "this catalog's own blocks"],
	["src/components/prototype/", "the flow board"],
	["src/components/schema/", "the data model board"],
	["src/lib/", "the client's own concerns: theme, auth client, version"],
	["docs/", "the arguments. Nothing here is generated"],
	["scripts/", "the version, the kernel sync, and whatever this app checks"],
];

/* -------------------------------------------------------------------------- */

export const MODULES: [string, string, string][] = [
	["auth.ts", "public", "the session, and the identity the client may read"],
	["version.ts", "public", "which build the backend is"],
	["http.ts", "public", "/version, and Better Auth's own routes"],
	["rules/", "pure", "every decision, called by all of the above"],
];

/* -------------------------------------------------------------------------- */

export const DELIVERY: [string, string][] = [
	["bunx convex deploy", "the backend, schema validation first"],
	["stamp-version --prod", "writes the version onto the deployment"],
	["bun run build", "the client bundle and the server bundle"],
	["bunx wrangler deploy", "the Worker, and its custom domain"],
];

/* -------------------------------------------------------------------------- */

export type Group = "interface" | "data" | "build";

/**
 * Every dependency, and what it is here for.
 *
 * The list of NAMES is not written here: it is read from `package.json` below.
 * What is written here is the one thing a manifest cannot hold, which is the
 * reason. A package added without a line lands in "not documented yet" instead of
 * quietly not appearing, and a line left behind after a package is dropped is
 * listed too. Both directions, because both happen.
 */
export const ROLES: Record<string, { group: Group; role: string }> = {
	"@base-ui/react": {
		group: "interface",
		role: "Combobox, and only that. The rest of the kit is Radix, which has no equivalent for it.",
	},
	"@phosphor-icons/react": {
		group: "interface",
		role: "Every icon. Imported from its /ssr entry so a server render does not pull the whole set.",
	},
	"@tanstack/react-router": {
		group: "interface",
		role: "Routing, and the search params these pages keep their state in.",
	},
	"@tanstack/react-start": {
		group: "interface",
		role: "The server half: the fetch handler the Worker runs, and createServerFn.",
	},
	"@tanstack/react-router-ssr-query": {
		group: "interface",
		role: "Hands the query cache from the server render to the client.",
	},
	"@tanstack/react-devtools": {
		group: "interface",
		role: "The devtools panel mounted in the root document.",
	},
	"@tanstack/react-router-devtools": {
		group: "interface",
		role: "Its router plugin.",
	},
	"@tanstack/react-query-devtools": {
		group: "interface",
		role: "Its query plugin.",
	},
	react: { group: "interface", role: "React 19." },
	"react-dom": {
		group: "interface",
		role: "Its renderer. Nothing imports it directly; the framework does.",
	},
	"class-variance-authority": {
		group: "interface",
		role: "The variants on the kit's components.",
	},
	clsx: { group: "interface", role: "Half of cn()." },
	"tailwind-merge": {
		group: "interface",
		role: "The other half: it is what makes a className passed from outside win.",
	},
	tailwindcss: {
		group: "interface",
		role: "The utilities. The tokens are declared in src/styles.css, and there is no config file.",
	},
	"@tailwindcss/vite": {
		group: "interface",
		role: "Its compiler, as a Vite plugin. There is no PostCSS setup.",
	},
	"tw-animate-css": {
		group: "interface",
		role: "The enter and exit keyframes the overlays animate with.",
	},
	cmdk: {
		group: "interface",
		role: "The command dialog behind this page's ⌘K.",
	},
	sonner: { group: "interface", role: "Toasts." },
	vaul: { group: "interface", role: "Drawer." },
	"radix-ui": {
		group: "interface",
		role: "The primitives most of the kit is built on.",
	},
	"embla-carousel-react": { group: "interface", role: "Carousel." },
	"input-otp": {
		group: "interface",
		role: "InputOTP. Nothing in the product asks for a code yet.",
	},
	"react-day-picker": { group: "interface", role: "Calendar." },
	"react-hook-form": { group: "interface", role: "Form." },
	"react-resizable-panels": { group: "interface", role: "Resizable." },
	recharts: {
		group: "interface",
		role: "Charts, through the kit's Chart wrapper.",
	},
	"posthog-js": {
		group: "interface",
		role: "Product analytics and error tracking. Optional: no key, no download — the import is dynamic. See docs/analytics.md.",
	},
	"dom-to-svg": {
		group: "interface",
		role: "The boards' SVG export. Imported on demand, so it never reaches a first paint.",
	},
	convex: {
		group: "data",
		role: "The client, the validators, and the server API the backend is written against.",
	},
	"@convex-dev/react-query": {
		group: "data",
		role: "Convex subscriptions exposed as TanStack Query caches, so the router can await them.",
	},
	"@tanstack/react-query": {
		group: "data",
		role: "The cache those subscriptions are read through.",
	},
	"better-auth": {
		group: "data",
		role: "The auth library itself, configured in convex/auth.ts.",
	},
	"@convex-dev/better-auth": {
		group: "data",
		role: "It, packaged as a Convex component: it owns its tables inside the backend.",
	},
	"@clack/prompts": {
		group: "build",
		role: "The prompts in scripts/setup.ts. Select, multiselect, text, and a Ctrl+C that leaves nothing half-done.",
	},
	"@biomejs/biome": {
		group: "build",
		role: "Format and lint, one tool. No ESLint, no Prettier.",
	},
	"@cloudflare/vite-plugin": {
		group: "build",
		role: "Builds the server bundle for workerd rather than for Node. Its plugin order is load-bearing.",
	},
	"@tanstack/devtools-vite": {
		group: "build",
		role: "Serves the panel in dev.",
	},
	"@tanstack/router-cli": {
		group: "build",
		role: "tsr generate, which writes src/routeTree.gen.ts.",
	},
	"@vitejs/plugin-react": { group: "build", role: "Fast refresh." },
	vite: { group: "build", role: "The bundler, for both halves." },
	typescript: { group: "build", role: "Strict, over two projects." },
	tsx: {
		group: "build",
		role: "Runs everything in scripts/ in TypeScript, with no build step.",
	},
	wrangler: {
		group: "build",
		role: "Uploads the Worker, and owns its custom domain in wrangler.jsonc.",
	},
	"@types/node": { group: "build", role: "Types." },
	"@types/react": { group: "build", role: "Types." },
	"@types/react-dom": { group: "build", role: "Types." },
};
