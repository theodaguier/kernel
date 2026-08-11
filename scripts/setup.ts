/**
 * Sets the app up, asking before each step.
 *
 *   bun run setup            interactive: detects, asks, runs
 *   bun run setup --check    reports and changes nothing. Exits non-zero when blocked
 *
 * This used to only ever report, on the argument that a script fixing things
 * silently is a script whose output nobody reads. That argument was wrong in one
 * direction: printing `bunx convex env set SITE_URL …` and expecting it to be
 * retyped is not restraint, it is homework. The two variables it named are the
 * ones whose absence turns every page into a 500, and handing them over as a
 * checklist is how somebody meets that 500 anyway.
 *
 * So it asks. **Every action is printed as the exact command before it runs**, and
 * declining leaves that command on screen to run by hand — so the output is still
 * a checklist for anybody who wants one, and `--check` is that checklist with
 * nothing behind it.
 *
 * The order is the order of dependency, and it stops at the first blocker rather
 * than carrying on: without a deployment nothing under it can be checked, let
 * alone fixed, and asking eight questions when the first answer decides seven of
 * them is how a prompt stops being read.
 *
 * `--check` is forced when there is no TTY, so CI gets the report and never a
 * prompt nobody can answer.
 */

import { execFileSync, spawnSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import {
	appendFileSync,
	existsSync,
	readFileSync,
	writeFileSync,
} from "node:fs";
import { join, resolve } from "node:path";
import { createInterface } from "node:readline";

const ROOT = resolve(import.meta.dirname, "..");
const CHECK_ONLY = process.argv.includes("--check") || !process.stdin.isTTY;

const DIM = "\x1b[2m";
const BOLD = "\x1b[1m";
const OFF = "\x1b[0m";

let done = 0;
let left = 0;
let blocked = false;

/* -------------------------------------------------------------------------- */

function capture(command: string, args: string[]): string | null {
	try {
		return execFileSync(command, args, {
			cwd: ROOT,
			encoding: "utf8",
			stdio: ["ignore", "pipe", "ignore"],
		}).trim();
	} catch {
		return null;
	}
}

function read(path: string): string | null {
	const full = join(ROOT, path);
	return existsSync(full) ? readFileSync(full, "utf8") : null;
}

function ok(label: string, detail?: string) {
	console.log(
		`  ${BOLD}ok${OFF}   ${label}${detail ? `${DIM}  ${detail}${OFF}` : ""}`,
	);
}

function note(label: string, detail: string) {
	console.log(`  --   ${label}${DIM}  ${detail}${OFF}`);
}

function prompt(question: string): Promise<string> {
	const rl = createInterface({ input: process.stdin, output: process.stdout });
	return new Promise((resolvePrompt) =>
		rl.question(question, (answer) => {
			rl.close();
			resolvePrompt(answer.trim());
		}),
	);
}

/**
 * One offer, one answer, and the answer is the command it will run.
 *
 * Printed before the prompt rather than after it, because "yes" has to be
 * answerable without trusting anything: what you are agreeing to is on screen.
 */
async function offer(
	label: string,
	detail: string,
	command: [string, string[]],
	options: { blocking?: boolean } = {},
): Promise<boolean> {
	const printable = `${command[0]} ${command[1].join(" ")}`;

	if (CHECK_ONLY) {
		console.log(
			`  ${options.blocking ? "FAIL" : "todo"} ${label}${DIM}  ${detail}${OFF}`,
		);
		console.log(`       ${DIM}${printable}${OFF}`);
		if (options.blocking) blocked = true;
		left++;
		return false;
	}

	console.log(`\n  ${label}${DIM}  ${detail}${OFF}`);
	console.log(`  ${DIM}${printable}${OFF}`);

	const answer = (await prompt("  run it? [Y/n] ")).toLowerCase();
	if (answer === "n" || answer === "no") {
		left++;
		console.log(
			`  ${DIM}skipped — the command above still works by hand${OFF}\n`,
		);
		return false;
	}

	const result = spawnSync(command[0], command[1], {
		cwd: ROOT,
		stdio: "inherit",
	});
	if (result.status === 0) {
		done++;
		console.log(`  ${BOLD}done${OFF}\n`);
		return true;
	}
	left++;
	console.log(`  ${DIM}that failed. The command above is the one to debug.${OFF}\n`);
	return false;
}

/** A question whose answer is a value rather than a yes. */
async function ask(question: string, fallback: string): Promise<string> {
	if (CHECK_ONLY) return fallback;
	const answer = await prompt(
		`  ${question}${fallback ? `${DIM} [${fallback}]${OFF}` : ""} `,
	);
	return answer || fallback;
}

function report(): never {
	console.log();
	if (blocked) {
		console.log(
			`  ${BOLD}Blocked${OFF} — the step above has to happen before the rest.`,
		);
	} else if (left) {
		console.log(`  ${done} done, ${left} left. None of them blocking.`);
	} else {
		console.log(done ? `  ${done} done. Everything is set up.` : "  Everything is set up.");
	}
	console.log();
	process.exit(blocked && CHECK_ONLY ? 1 : 0);
}

/* -------------------------------------------------------------------------- */

async function main() {
	console.log(
		CHECK_ONLY
			? "\n  Checking. Nothing will be changed.\n"
			: `\n  Every step is printed before it runs. ${BOLD}n${OFF} skips one.\n`,
	);

	/* -- the toolchain ------------------------------------------------------- */

	const pkg = JSON.parse(read("package.json") ?? "{}");
	const wantBun = String(pkg.packageManager ?? "").split("@")[1];
	const haveBun = capture("bun", ["--version"]);

	if (!haveBun) {
		note("bun", "not installed — https://bun.sh");
		blocked = true;
		report();
	}
	if (wantBun && haveBun !== wantBun) {
		note("bun", `${haveBun} installed, package.json pins ${wantBun}`);
	} else {
		ok("bun", haveBun ?? undefined);
	}

	/*
	 * No `node_modules` check, and its absence is the finding rather than an
	 * oversight: this script is run through `tsx`, which comes FROM
	 * `node_modules`. It cannot start without them, so reaching this line is the
	 * proof. A check that can never fail is a line that only ever misleads.
	 */

	/* -- the app's name ------------------------------------------------------ */

	const config = read("src/app.config.ts") ?? "";
	let slug = config.match(/const SLUG = "([^"]+)"/)?.[1] ?? "";
	const name = config.match(/const NAME = "([^"]+)"/)?.[1] ?? "";

	if (slug && slug !== "app") {
		ok("the app is named", `${name} (${slug})`);
	} else if (CHECK_ONLY) {
		note("the app is named", "still the kernel's placeholder — /kernel-new");
		left++;
	} else {
		console.log("\n  The app is still called App.");
		const chosen = await ask("what is it called?", pkg.name ?? "app");
		const nextSlug = chosen.toLowerCase().replace(/[^a-z0-9-]+/g, "-");
		const nextName = nextSlug
			.replace(/[-_]+/g, " ")
			.replace(/^./, (c) => c.toUpperCase());
		writeFileSync(
			join(ROOT, "src/app.config.ts"),
			config
				.replace(
					/const NAME = "[^"]*";/,
					`const NAME = ${JSON.stringify(nextName)};`,
				)
				.replace(
					/const SLUG = "[^"]*";/,
					`const SLUG = ${JSON.stringify(nextSlug)};`,
				),
		);
		const file = read("wrangler.jsonc");
		if (file) {
			writeFileSync(
				join(ROOT, "wrangler.jsonc"),
				file.replace(/"name": "[^"]*"/, `"name": ${JSON.stringify(nextSlug)}`),
			);
		}
		slug = nextSlug;
		done++;
		console.log(
			`  ${BOLD}done${OFF}${DIM}  ${nextName} — /kernel-new decides the rest${OFF}\n`,
		);
	}

	/* -- the deployment ------------------------------------------------------ */

	/*
	 * The file before the values. Copied from `.env.example`, which is entirely
	 * commented out, so this creates nothing that could shadow what `convex dev`
	 * writes underneath — it creates the place those writes land, and the
	 * reference for every key that has no writer.
	 *
	 * Never overwritten: an existing `.env.local` holds somebody's deployment.
	 */
	if (!existsSync(join(ROOT, ".env.local"))) {
		const example = read(".env.example");
		if (example) {
			writeFileSync(join(ROOT, ".env.local"), example);
			done++;
			ok(".env.local", "created from .env.example");
		}
	}

	let envLocal = read(".env.local") ?? "";
	const cloudUrl = envLocal.match(/^VITE_CONVEX_URL=(\S+)/m)?.[1];
	const hasSiteUrl = /^VITE_CONVEX_SITE_URL=\S/m.test(envLocal);

	/*
	 * `convex dev` writes `CONVEX_DEPLOYMENT` and `VITE_CONVEX_URL`. It does not
	 * write `VITE_CONVEX_SITE_URL`, and nothing else does either — so every fresh
	 * app is one variable short and meets
	 * "must be set when the bundle is built" on its first request.
	 *
	 * It is derivable and only derivable one way: the same deployment, `.cloud`
	 * swapped for `.site`. Writing it rather than deriving it at the point of use
	 * keeps `.env.local` a complete answer to "what is this app pointed at",
	 * which is the question somebody opens that file to settle.
	 */
	if (cloudUrl && !hasSiteUrl) {
		const siteUrl = cloudUrl.replace(/\.convex\.cloud\/?$/, ".convex.site");
		appendFileSync(
			join(ROOT, ".env.local"),
			`\n# Derived from VITE_CONVEX_URL: same deployment, .cloud swapped for .site.\n# convex dev does not write this one, and the app cannot build without it.\nVITE_CONVEX_SITE_URL=${siteUrl}\n`,
		);
		envLocal = read(".env.local") ?? "";
		done++;
		ok("VITE_CONVEX_SITE_URL", `derived — ${siteUrl}`);
	}

	if (cloudUrl && /^VITE_CONVEX_SITE_URL=\S/m.test(envLocal)) {
		ok("a Convex deployment", ".env.local carries both URLs");
	} else {
		/*
		 * The one step this cannot run for you. `convex dev` is interactive, it
		 * opens a browser, and it keeps running afterwards — spawning it from here
		 * would either block this script forever or kill the watcher it started.
		 *
		 * Everything below is skipped rather than reported, because without a
		 * deployment none of it can be checked let alone fixed, and a list of
		 * eight consequences of one cause is a list nobody reads to the end.
		 */
		console.log(
			`\n  ${BOLD}Run this first, in another terminal, and leave it running:${OFF}`,
		);
		console.log("\n      bunx convex dev\n");
		console.log(
			`  ${DIM}It creates the deployment and writes .env.local.${OFF}`,
		);
		console.log(`  ${DIM}Then run bun run setup again.${OFF}`);
		blocked = true;
		report();
	}

	/* -- what the DEPLOYMENT carries, which is not what .env.local carries ---- */

	/*
	 * Two variables live on the Convex deployment and nowhere else, because Convex
	 * functions have no filesystem to read a `.env` from. Nothing sets them when
	 * `bunx convex dev` creates a deployment, and their absence is the single most
	 * likely reason a fresh app returns
	 * `{"status":500,"unhandled":true,"message":"HTTPError"}` on every page while
	 * its static assets serve perfectly.
	 */
	const deployed = capture("bunx", ["convex", "env", "list"]);
	if (deployed === null) {
		note("the deployment's variables", "could not reach the deployment");
		left++;
	} else {
		if (/^SITE_URL=/m.test(deployed)) {
			ok("deployment SITE_URL");
		} else {
			const origin = await ask(
				"\n  where is the app served from?",
				"http://localhost:3000",
			);
			await offer(
				"deployment SITE_URL",
				"without it Better Auth has no base URL, and every page returns 500",
				["bunx", ["convex", "env", "set", "SITE_URL", origin]],
				{ blocking: true },
			);
		}

		if (/^BETTER_AUTH_SECRET=/m.test(deployed)) {
			ok("deployment BETTER_AUTH_SECRET");
		} else {
			// Generated here rather than shelled out to `openssl`: one less thing to
			// have installed, and one less quoting rule to get right.
			const secret = randomBytes(32).toString("base64");
			await offer(
				"deployment BETTER_AUTH_SECRET",
				"without it Better Auth cannot sign a session",
				["bunx", ["convex", "env", "set", "BETTER_AUTH_SECRET", secret]],
				{ blocking: true },
			);
		}
	}

	/* -- optional, and each one is a decision -------------------------------- */

	if (/^VITE_POSTHOG_KEY=\S/m.test(envLocal)) {
		ok("analytics", "PostHog key present");
	} else if (CHECK_ONLY) {
		note("analytics", "off — set VITE_POSTHOG_KEY, or decide against it");
	} else {
		const key = await ask("\n  PostHog project key, or blank for none?", "");
		if (key) {
			appendFileSync(join(ROOT, ".env.local"), `\nVITE_POSTHOG_KEY=${key}\n`);
			done++;
			console.log(
				`  ${BOLD}done${OFF}${DIM}  restart the dev server to bake it in${OFF}\n`,
			);
		} else {
			note("analytics", "off, so nothing is captured and nothing is downloaded");
		}
	}

	const schema = read("convex/schema.ts") ?? "";
	if (/defineSchema\(\{\s*\}\)/.test(schema)) {
		note("a schema", "still empty, which is fine until it is not — /kernel-schema");
	} else {
		ok("a schema");
	}

	const wrangler = read("wrangler.jsonc") ?? "";
	if (/^\s*"routes":/m.test(wrangler)) ok("a custom domain");
	else note("a custom domain", "none, so the Worker answers on workers.dev");

	/* -- the repository ------------------------------------------------------ */

	if (!capture("gh", ["auth", "status"])) {
		note("GitHub", "gh is not authenticated — gh auth login");
		report();
	}

	let remote = capture("git", ["remote", "get-url", "origin"]);

	if (!remote) {
		/*
		 * The one action here that reaches outside this machine, so it asks twice:
		 * for the name, and for whether it is private. The command is printed
		 * before the prompt like every other, which is what makes "yes" answerable
		 * without trusting anything — creating a repository and pushing to it is
		 * not something to discover afterwards.
		 *
		 * `--source=.` needs a commit to push. `bun create` makes one; a hand
		 * clone might not, and `gh` would fail with a message about an empty
		 * repository rather than about the commit, so the check is here.
		 */
		if (!capture("git", ["rev-parse", "HEAD"])) {
			note("GitHub", "nothing committed yet — git add -A && git commit");
			left++;
			report();
		}

		const owner = capture("gh", ["api", "user", "--jq", ".login"]) ?? "";
		const repo = await ask("\n  repository name?", slug || "app");
		const visibility =
			(await ask("  private?", "yes")).toLowerCase().startsWith("n")
				? "--public"
				: "--private";

		const created = await offer(
			"the GitHub repository",
			`${owner}/${repo}, and it pushes what is committed`,
			[
				"gh",
				["repo", "create", repo, "--source=.", visibility, "--push", "--remote=origin"],
			],
		);
		if (!created) report();
		remote = capture("git", ["remote", "get-url", "origin"]);
	} else {
		ok("the GitHub repository", remote.replace(/^.*[:/](?=[^/]+\/[^/]+$)/, ""));
	}

	/* -- what the pipeline reads --------------------------------------------- */

	const secrets = capture("gh", ["secret", "list", "--json", "name"]) ?? "";
	const vars = capture("gh", ["variable", "list", "--json", "name"]) ?? "";
	const has = (blob: string, key: string) => blob.includes(`"${key}"`);

	/*
	 * Three variables the pipeline needs and this script already knows two of.
	 *
	 * Variables and not secrets, and the distinction is not a style choice: all
	 * three end up in a bundle anybody can read, and a variable is visible in the
	 * Actions log where a secret is masked — which matters the day the question is
	 * which deployment a build was pointed at.
	 */
	const convexUrlValue = envLocal.match(/^VITE_CONVEX_URL=(\S+)/m)?.[1];
	const convexSiteValue = envLocal.match(/^VITE_CONVEX_SITE_URL=(\S+)/m)?.[1];

	for (const [key, value] of [
		["VITE_CONVEX_URL", convexUrlValue],
		["VITE_CONVEX_SITE_URL", convexSiteValue],
	] as const) {
		if (has(vars, key)) ok(`variable ${key}`);
		else if (!value) note(`variable ${key}`, "no local value to copy from");
		else
			await offer(
				`variable ${key}`,
				"baked into the bundle CI builds",
				["gh", ["variable", "set", key, "--body", value]],
			);
	}

	if (has(vars, "PUBLIC_SITE_URL")) {
		ok("variable PUBLIC_SITE_URL");
	} else {
		const origin = await ask(
			"\n  production URL, or blank to skip?",
			"",
		);
		if (origin)
			await offer(
				"variable PUBLIC_SITE_URL",
				"the post-deploy check asks this address which build it is",
				["gh", ["variable", "set", "PUBLIC_SITE_URL", "--body", origin]],
			);
		else note("variable PUBLIC_SITE_URL", "skipped, and only the deploy needs it");
	}

	/*
	 * The three secrets are not offered. Each is a value only you have, `gh secret
	 * set` prompts for it without putting it in a shell history, and none is
	 * needed before the first deploy. Printing them is the right amount of help.
	 */
	const missingSecrets = [
		"CONVEX_DEPLOY_KEY",
		"CLOUDFLARE_API_TOKEN",
		"CLOUDFLARE_ACCOUNT_ID",
	].filter((key) => !has(secrets, key));

	if (missingSecrets.length) {
		note(
			"deployment secrets",
			`${missingSecrets.length} missing, and none is needed before the first deploy`,
		);
		for (const key of missingSecrets)
			console.log(`       ${DIM}gh secret set ${key}${OFF}`);
		left++;
	} else {
		ok("deployment secrets");
	}

	if (capture("git", ["tag", "--list", "v[0-9]*"])) {
		ok("a version tag");
	} else {
		await offer(
			"a version tag",
			"deploy.yml resolves the version from git and refuses a bare commit",
			["git", ["tag", "-a", "v0.1.0", "-m", "First version."]],
		);
	}

	report();
}

main();
