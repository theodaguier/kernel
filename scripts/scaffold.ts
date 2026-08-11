/**
 * Runs once, at `bun create`, and never again.
 *
 * `bun create theodaguier/kernel <name>` already does the tedious half: it
 * downloads the repository, drops the kernel's git history, initialises a fresh
 * one, installs, and **renames the package to the destination directory**. That
 * last part is free information the kernel would otherwise ask for again, so
 * this script spends it: the app is named before anybody opens an editor.
 *
 * What it writes is exactly what the name touches and nothing else — the two
 * declared values in `src/app.config.ts`, from which every handle derives, and
 * the Worker's name in `wrangler.jsonc`, which has to match. Everything else is
 * a decision and stays a decision.
 *
 * It is deliberately not a `kernel:sync`. That needs the network and a clean
 * tree, and at this point in `bun create` the tree is neither reliably one nor
 * the other. Pinning a version is one command the operator runs when ready, and
 * the message at the end says so.
 *
 * Removed from `package.json` by `bun create` along with the rest of the
 * `bun-create` block, so an app never carries a scaffolder it cannot run.
 */

import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

const ROOT = resolve(import.meta.dirname, "..");

function read(path: string): string | null {
	const full = join(ROOT, path);
	return existsSync(full) ? readFileSync(full, "utf8") : null;
}

function write(path: string, content: string): void {
	writeFileSync(join(ROOT, path), content);
}

const pkg = JSON.parse(read("package.json") ?? "{}");
const slug: string = pkg.name ?? "";

/*
 * Nothing to do when the name is the kernel's own, which happens when somebody
 * clones by hand rather than through `bun create`. Silence is right here: this
 * ran as part of an install, and a scaffolder that complains about a case it
 * cannot fix is noise in a log nobody chose to read.
 */
/*
 * `.env.local`, copied from `.env.example`.
 *
 * Every key in it is commented out, so this creates no values — it creates the
 * FILE, which is the thing somebody looks for when a tool says "set this" and
 * they have nowhere obvious to set it. `convex dev` and `bun run setup` append
 * to it cleanly because nothing in it is shadowing them.
 *
 * Never overwritten. A `.env.local` that already exists holds somebody's
 * deployment, and a scaffolder is not entitled to it.
 */
const example = read(".env.example");
if (example && !existsSync(join(ROOT, ".env.local"))) {
	write(".env.local", example);
}

if (!slug || slug === "kernel" || slug === "app") {
	process.exit(0);
}

/**
 * The display name, guessed from the slug and meant to be corrected.
 *
 * `finance-tracker` becomes `Finance tracker`, not `Finance Tracker`: sentence
 * case is what `docs/ux.md` asks for everywhere, and a scaffolder that
 * title-cases by default plants the opposite habit in the one file every screen
 * reads its name from.
 */
const name = slug
	.replace(/[-_]+/g, " ")
	.replace(/^./, (c) => c.toUpperCase())
	.trim();

const config = read("src/app.config.ts");
if (config) {
	write(
		"src/app.config.ts",
		config
			.replace(/const NAME = "[^"]*";/, `const NAME = ${JSON.stringify(name)};`)
			.replace(/const SLUG = "[^"]*";/, `const SLUG = ${JSON.stringify(slug)};`),
	);
}

// Keep the Worker's name equal to the slug. Two names for one app is how a
// deploy ends up updating a Worker nobody is looking at.
const wrangler = read("wrangler.jsonc");
if (wrangler) {
	write(
		"wrangler.jsonc",
		wrangler.replace(/"name": "[^"]*"/, `"name": ${JSON.stringify(slug)}`),
	);
}

console.log(`
  ${name} — from the kernel.

  Next, in order, and the first one is not optional:

    bunx convex dev      creates the deployment and writes .env.local
    bun run setup        what is done, what is missing, the command for each
    bun run dev          localhost:3000

  Both Convex URLs are baked into the bundle at build time, so a dev server
  started before that first command fails on its first request.

  Then, in Claude Code, five staged skills:

    /kernel-new  →  /kernel-direction  →  /kernel-docs
                 →  /kernel-schema     →  /kernel-screens

  docs/getting-started.md is the whole path, production included.
`);
