/**
 * Pulls a newer kernel into this app, and writes only what the kernel owns.
 *
 *   bun run kernel:status    what version is installed, and what moved upstream
 *   bun run kernel:sync      write the owned files, report the seeded drift
 *
 * The whole design rests on one rule, and `docs/kernel.md` argues it: **a
 * kernel-owned file never needs editing by an app.** Where a file would mix
 * engine and content it is split instead — the rendering stays owned, the data
 * it renders moves to `src/config/`. That is what makes an overwrite safe.
 *
 * Three properties are load-bearing and none of them is obvious:
 *
 * 1. **The manifest is read from the INCOMING copy**, never the local one. The
 *    manifest is itself owned, so the version being synced is the authority on
 *    what it owns — otherwise a file the kernel started owning last month would
 *    never be picked up by an app that has not synced since.
 *
 * 2. **Nothing is ever deleted.** Only paths the manifest lists are written, so
 *    a component an app added under `src/components/ui/` survives by
 *    construction. A sync that could delete would need to be trusted; this one
 *    only needs to be read.
 *
 * 3. **A dirty tree is refused**, the same rule and the same reason as
 *    `stamp-version --prod`: what this writes has to be visible in one `git
 *    diff` and revertible in one command. Sharing a diff with unrelated edits
 *    is how an overwrite goes unnoticed.
 */

import { execFileSync } from "node:child_process";
import {
	copyFileSync,
	existsSync,
	mkdirSync,
	mkdtempSync,
	readFileSync,
	readdirSync,
	rmSync,
	writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative, resolve } from "node:path";

const ROOT = resolve(import.meta.dirname, "..");
const STATE_FILE = join(ROOT, ".kernel-version");

/**
 * `.kernel-version`, and it ships with the kernel carrying the source alone.
 *
 * That is what makes `bun run kernel:status` work on a fresh clone without
 * anybody having to know the URL. `tag` is absent until the first sync writes
 * it, and its absence is correct rather than incomplete: on a fresh clone the
 * seeded files ARE the kernel's, so there is nothing for a seeded diff to
 * compare against.
 */
type State = { source: string; tag?: string; syncedAt?: string };
type Manifest = { owned: string[]; seeded: string[] };

/**
 * `kernel.local.json`, and it is the one file the manifest deliberately does not
 * list — so it survives every sync, because the sync only writes what the
 * manifest names.
 *
 * It exists for one case: an app that already existed before the kernel did.
 * Adoption there is otherwise all or nothing, and 23 owned files landing at once
 * on a codebase that has customised half of them is not an adoption, it is a
 * revert waiting to happen.
 *
 *   { "exclude": ["src/components/shell.tsx", "src/components/ui/**"] }
 *
 * An excluded path is reported on every run rather than silently skipped. That
 * is the whole difference between a decision and a drift: you are told, each
 * time, exactly which improvements this app is choosing not to receive.
 */
type Local = { exclude?: string[] };

/* -------------------------------------------------------------------------- */

function run(cwd: string, ...args: string[]): string {
	return execFileSync("git", args, { cwd, encoding: "utf8" }).trim();
}

function fail(message: string): never {
	console.error(`\n  ${message}\n`);
	process.exit(1);
}

/**
 * Glob to regex, and it supports exactly what the manifest uses: `**` for any
 * run of path segments, `*` for anything inside one.
 *
 * Hand-rolled rather than pulled in, because a sync script that needs a
 * dependency to decide what to overwrite is a dependency in the trust path.
 */
function matcher(pattern: string): RegExp {
	const source = pattern
		.split("/")
		.map((segment) => {
			if (segment === "**") return "(?:.+)";
			return segment
				.replace(/[.+^${}()|[\]\\]/g, "\\$&")
				.replace(/\*/g, "[^/]*");
		})
		.join("/")
		// `dir/**` should match `dir/a` and `dir/a/b`, but the pattern above
		// requires the slash to be there. Making the tail optional is what lets a
		// directory pattern also match nothing below it.
		.replace(/\/\(\?:\.\+\)$/, "(?:/.+)?");
	return new RegExp(`^${source}$`);
}

function filesUnder(root: string, dir = root): string[] {
	const out: string[] = [];
	for (const entry of readdirSync(dir, { withFileTypes: true })) {
		if (entry.name === ".git" || entry.name === "node_modules") continue;
		const full = join(dir, entry.name);
		if (entry.isDirectory()) out.push(...filesUnder(root, full));
		else out.push(relative(root, full));
	}
	return out;
}

function classify(files: string[], patterns: string[]): string[] {
	const regexes = patterns.map(matcher);
	return files.filter((file) => regexes.some((re) => re.test(file))).sort();
}

function same(a: string, b: string): boolean {
	if (!existsSync(a) || !existsSync(b)) return false;
	return readFileSync(a).equals(readFileSync(b));
}

/* -------------------------------------------------------------------------- */

function readState(): State | null {
	if (!existsSync(STATE_FILE)) return null;
	return JSON.parse(readFileSync(STATE_FILE, "utf8")) as State;
}

function readLocal(): Local {
	const path = join(ROOT, "kernel.local.json");
	if (!existsSync(path)) return {};
	return JSON.parse(readFileSync(path, "utf8")) as Local;
}

function resolveSource(argv: string[]): string {
	const flag = argv.indexOf("--source");
	if (flag >= 0 && argv[flag + 1]) return argv[flag + 1];
	const state = readState();
	if (state?.source) return state.source;
	fail(
		"No kernel source known. Pass --source <git-url-or-path> once; it is\n" +
			"  recorded in .kernel-version and never asked for again.",
	);
}

/** The newest annotated `v*` tag on the remote, or the one that was asked for. */
function resolveTag(source: string, argv: string[]): string {
	const flag = argv.indexOf("--tag");
	if (flag >= 0 && argv[flag + 1]) return argv[flag + 1];

	const refs = execFileSync("git", ["ls-remote", "--tags", "--refs", source], {
		encoding: "utf8",
	});
	const tags = refs
		.split("\n")
		.map((line) => line.split("refs/tags/")[1])
		.filter((tag): tag is string => Boolean(tag) && /^v[0-9]/.test(tag))
		.sort(compareVersions);

	if (!tags.length) {
		fail(
			`No v* tag on ${source}. A kernel is released by tagging it —\n` +
				"  see docs/releasing.md. Pass --tag to sync an untagged branch anyway.",
		);
	}
	return tags[tags.length - 1];
}

function compareVersions(a: string, b: string): number {
	const parse = (v: string) =>
		v.replace(/^v/, "").split(/[.-]/).map(Number).filter(Number.isFinite);
	const [x, y] = [parse(a), parse(b)];
	for (let i = 0; i < Math.max(x.length, y.length); i++) {
		const diff = (x[i] ?? 0) - (y[i] ?? 0);
		if (diff) return diff;
	}
	return 0;
}

/**
 * A blobless clone, with history.
 *
 * `--filter=blob:none` skips every file's content until something asks for it,
 * which keeps this fast, and keeping the history is what lets the seeded report
 * below be a real diff between the installed tag and the incoming one rather
 * than a guess.
 */
function fetchKernel(source: string, tag: string): string {
	const dir = mkdtempSync(join(tmpdir(), "kernel-"));
	execFileSync(
		"git",
		["clone", "--filter=blob:none", "--quiet", source, dir],
		{ stdio: ["ignore", "ignore", "inherit"] },
	);
	run(dir, "checkout", "--quiet", tag);
	return dir;
}

/* -------------------------------------------------------------------------- */

function main() {
	const argv = process.argv.slice(2);
	const statusOnly = argv.includes("--status");

	const state = readState();
	const source = resolveSource(argv);
	const tag = resolveTag(source, argv);

	console.log(`\n  kernel   ${source}`);
	console.log(`  installed ${state?.tag ?? "nothing recorded"}`);
	console.log(`  incoming  ${tag}\n`);

	/*
	 * `.kernel-version` is excluded from the check, and it has to be: this script
	 * writes it, so after the very first sync it is an untracked file that makes
	 * every later run refuse. The dirty rule is about YOUR edits being tangled
	 * with the overwrite, and this file is not one of yours.
	 */
	if (!statusOnly) {
		const dirty = run(ROOT, "status", "--porcelain")
			.split("\n")
			.filter((line) => line && !line.endsWith(".kernel-version"));
		if (dirty.length) {
			fail(
				"The working tree is dirty, and this refuses to run on one.\n" +
					"  What it writes has to be visible in one `git diff` and revertible in\n" +
					"  one command. Commit or stash first.\n\n" +
					dirty.map((line) => `    ${line}`).join("\n"),
			);
		}
	}

	const kernel = fetchKernel(source, tag);
	/**
	 * The clone is deleted on the way out unless the seeded report named it.
	 *
	 * That report ends with a `git -C <path> diff` to run, and printing a command
	 * against a directory this script has just removed would be worse than
	 * printing nothing. So the one case that needs the clone keeps it, and says
	 * so.
	 */
	let keepClone = false;
	try {
		const manifest = JSON.parse(
			readFileSync(join(kernel, "kernel.json"), "utf8"),
		) as Manifest;

		const incoming = filesUnder(kernel);
		const local = readLocal();
		const excluded = local.exclude?.length
			? classify(incoming, local.exclude)
			: [];
		const owned = classify(incoming, manifest.owned).filter(
			(file) => !excluded.includes(file),
		);
		const seeded = classify(incoming, manifest.seeded);

		if (excluded.length) {
			/*
			 * Reported by PATTERN and not by file. One glob covering the shadcn kit
			 * is one decision; printing its fifty-six files makes it look like
			 * fifty-six, and buries the two lines under it that are the actual
			 * report.
			 */
			console.log(
				`  excluded ${excluded.length} file(s) by kernel.local.json, kept as yours:`,
			);
			for (const pattern of local.exclude ?? []) {
				const hit = classify(incoming, [pattern]).length;
				console.log(`             x ${pattern}${hit > 1 ? `  (${hit})` : ""}`);
			}
			console.log();
		}

		/* ---- owned: what would change, and what an app has quietly edited ---- */

		const changed: string[] = [];
		const added: string[] = [];
		for (const file of owned) {
			const here = join(ROOT, file);
			if (!existsSync(here)) added.push(file);
			else if (!same(here, join(kernel, file))) changed.push(file);
		}

		if (!changed.length && !added.length) {
			console.log("  owned    up to date, nothing to write");
		} else {
			if (added.length) {
				console.log(`  owned    ${added.length} new:`);
				for (const f of added) console.log(`             + ${f}`);
			}
			if (changed.length) {
				console.log(`  owned    ${changed.length} changed:`);
				for (const f of changed) console.log(`             ~ ${f}`);
			}
		}

		/* ---- seeded: what moved upstream, which is a decision and not a write ---- */

		if (state?.tag && state.tag !== tag) {
			const moved = run(
				kernel,
				"diff",
				"--name-only",
				`${state.tag}..${tag}`,
				"--",
				...seeded,
			)
				.split("\n")
				.filter(Boolean);

			if (moved.length) {
				keepClone = true;
				console.log(`\n  seeded   ${moved.length} moved upstream, NOT written:`);
				for (const f of moved) console.log(`             - ${f}`);
				console.log(
					`\n           git -C ${kernel} diff ${state.tag}..${tag} -- <path>`,
				);
				console.log("           to see what changed, and decide what to take.");
				console.log("           That clone is kept for you. Delete it when done.");
			} else {
				console.log("  seeded   unchanged upstream");
			}
		} else if (!state?.tag) {
			console.log("  seeded   no installed version recorded, nothing to compare");
		}

		/* ---- the write ---- */

		if (statusOnly) {
			console.log("\n  --status, nothing written.\n");
			return;
		}

		for (const file of [...added, ...changed]) {
			const target = join(ROOT, file);
			mkdirSync(dirname(target), { recursive: true });
			copyFileSync(join(kernel, file), target);
		}

		const next: State = {
			source,
			tag,
			syncedAt: new Date().toISOString(),
		};
		writeFileSync(STATE_FILE, `${JSON.stringify(next, null, 2)}\n`);

		console.log(
			`\n  wrote ${added.length + changed.length} file(s). Review with \`git diff\`,\n` +
				"  then run typecheck before committing.\n",
		);
	} finally {
		if (!keepClone) rmSync(kernel, { recursive: true, force: true });
	}
}

main();
