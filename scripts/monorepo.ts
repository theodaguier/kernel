/**
 * Turns this repository into a Turborepo workspace, without moving the app.
 *
 *   bun run monorepo            do it
 *   bun run monorepo --check    say what it would write, and change nothing
 *
 * Run it the day a SECOND application has to exist — a native app, a marketing
 * site, a worker that is not this one. Not before: a build graph and a cache
 * around a single application is machinery with nothing to orchestrate.
 *
 * **The web app stays at the repository root, and `apps/` is for everything
 * after it.** That is the one surprising decision here and `docs/monorepo.md`
 * argues it at length; the short form is that four kernel-owned files derive
 * what they render from `convex/schema.ts` and `package.json` by relative path —
 * `/manifest`, `/schema` and the Libraries page are built on exactly that. An
 * `apps/web/` breaks all four, and no app can fix it, because every one of those
 * files is overwritten by the next sync.
 *
 * So this writes four things and moves nothing:
 *
 *   package.json   gains `workspaces`, and one task that fans out
 *   turbo.json     the tasks a workspace may declare
 *   apps/          where the second application goes
 *   packages/      where something both of them need goes
 */

import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";

const ROOT = resolve(import.meta.dirname, "..");
const CHECK = process.argv.includes("--check");

/** Kept as a `.gitkeep` would be, except it says what the directory is for. */
const PLACEHOLDERS: [string, string][] = [
	[
		"apps/README.md",
		`# apps

One directory per application **other than the web app**, which is this
repository and lives at its root — \`docs/monorepo.md\` says why.

An application here is one with its own \`package.json\`, its own TypeScript
project and its own bundler. \`apps/mobile\` is the usual first one; the Expo
app in \`docs/mobile.md\` is what it holds.

Each declares its own \`build\`, \`dev\` and \`typecheck\` scripts. \`turbo.json\`
already has the tasks, so nothing here needs registering anywhere.
`,
	],
	[
		"packages/README.md",
		`# packages

What more than one application needs and neither owns.

The bar is two consumers, and it is worth holding: a package with one consumer
is a directory with a \`package.json\` in it, and the indirection costs a build
step for as long as it exists.

\`convex/\` is deliberately **not** here. The backend stays at the repository
root, where the schema board and the front door read it — see
\`docs/monorepo.md\`. A second application imports it from
\`../../convex/_generated/api\`, which is a relative path out of this workspace
and needs \`watchFolders\` in a Metro config. That is the documented Expo
monorepo setup and not a workaround.
`,
	],
];

/* -------------------------------------------------------------------------- */

function fail(message: string): never {
	console.error(`\n  ${message}\n`);
	process.exit(1);
}

function readJson<T>(path: string): T {
	return JSON.parse(readFileSync(join(ROOT, path), "utf8")) as T;
}

function write(path: string, content: string): void {
	const full = join(ROOT, path);
	mkdirSync(dirname(full), { recursive: true });
	writeFileSync(full, content);
	console.log(`    + ${path}`);
}

function writeJson(path: string, value: unknown): void {
	write(path, `${JSON.stringify(value, null, 2)}\n`);
}

/* -------------------------------------------------------------------------- */

function main() {
	const root = readJson<Record<string, unknown>>("package.json");
	const scripts = { ...((root.scripts ?? {}) as Record<string, string>) };

	if (root.workspaces) {
		fail(
			"This repository is already a workspace, and this script runs once.\n\n" +
				"  A further application is a directory under apps/, a package.json with a\n" +
				"  name and the three task scripts, and nothing else. turbo.json already\n" +
				"  declares the tasks. docs/monorepo.md has the shape.",
		);
	}

	/*
	 * A dirty tree is refused, the same rule and the same reason as `kernel:sync`
	 * and `stamp-version --prod`: what this writes has to be visible in one
	 * `git diff` and revertible in one command.
	 */
	if (!CHECK) {
		const dirty = execFileSync("git", ["status", "--porcelain"], {
			cwd: ROOT,
			encoding: "utf8",
		}).trim();
		if (dirty) {
			fail(
				"The working tree is dirty, and this refuses to run on one.\n" +
					"  It rewrites package.json. Commit or stash first.\n\n" +
					dirty
						.split("\n")
						.map((line) => `    ${line}`)
						.join("\n"),
			);
		}
	}

	if (CHECK) {
		console.log(`
  would write

    package.json      + workspaces, + turbo, typecheck fans out
    turbo.json        build, typecheck, dev
    apps/README.md
    packages/README.md

  and would move nothing. The web app stays at the root — docs/monorepo.md.
`);
		return;
	}

	console.log("\n  writing\n");

	/**
	 * `typecheck` is the one task that fans out, and it is deliberate.
	 *
	 * `.github/workflows/ci.yml` is owned by the kernel and runs `bun run
	 * typecheck` — so extending what that name covers is the only way an app can
	 * get a second workspace into the pipeline without editing a file that would
	 * be overwritten at the next sync. It runs the two projects it always ran,
	 * then turbo over the workspaces, which is empty and instant until there is
	 * one.
	 *
	 * `build` and `dev` are NOT touched. `bun run build` is what `deploy.yml`
	 * builds the Worker with, and it must keep meaning the web bundle and nothing
	 * else — a native app is built by EAS and has no business in that chain. The
	 * workspaces are built with `turbo run build`, by hand or by their own
	 * pipeline.
	 */
	writeJson("package.json", {
		...root,
		workspaces: ["apps/*", "packages/*"],
		scripts: {
			...scripts,
			typecheck: `${scripts.typecheck} && turbo run typecheck`,
		},
		devDependencies: {
			...((root.devDependencies ?? {}) as Record<string, string>),
			turbo: "^2.5.0",
		},
	});

	writeJson("turbo.json", {
		$schema: "https://turbo.build/schema.json",
		tasks: {
			// `^build` first, so a package a workspace depends on is built before it.
			build: { dependsOn: ["^build"], outputs: ["dist/**", ".expo/**"] },
			typecheck: { dependsOn: ["^typecheck"] },
			// Never cached and never exited: a dev server has no output to cache and
			// no end to wait for.
			dev: { cache: false, persistent: true },
		},
	});

	for (const [path, content] of PLACEHOLDERS) {
		if (!existsSync(join(ROOT, path))) write(path, content);
	}

	console.log(`
  Then:

    bun install                     turbo, and the workspaces
    bun run typecheck               the app, the backend, then every workspace

  The second application is yours to create. docs/mobile.md is the Expo one, and
  docs/monorepo.md is what it needs from this repository — which is the backend,
  the glossary, and nothing else.
`);
}

main();
