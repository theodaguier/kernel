/**
 * Sets the app up.
 *
 *   bun run setup            detects everything, then asks once
 *   bun run setup --check    reports and changes nothing. Exits non-zero when blocked
 *
 * Two shapes were wrong before this one, and both failures are worth keeping.
 *
 * It first only ever reported, on the argument that a script fixing things
 * silently is a script whose output nobody reads. But printing
 * `bunx convex env set SITE_URL …` and expecting it to be retyped is not
 * restraint, it is homework — and the variables it named are the ones whose
 * absence turns every page into a 500.
 *
 * Then it asked, one `[Y/n]` at a time, in whatever order it happened to check
 * things. **A linear interrogation is not an interface.** You cannot see what is
 * coming, you cannot skip ahead, and by the fourth question you are answering
 * without reading.
 *
 * So: **detect in silence, then ask once.** Everything missing arrives on one
 * screen, pre-selected, and you deselect what you do not want. Values are only
 * asked for by the steps you kept. The command each step runs is printed as it
 * runs, so the transcript is still readable afterwards as the list of what
 * happened, and replayable by hand.
 *
 * It stops at the first blocker rather than carrying on: without a deployment
 * nothing under it can be checked, let alone fixed, and a menu of eight
 * consequences of one cause is a menu nobody reads.
 *
 * `--check` is forced when there is no TTY, so CI gets the report and never a
 * prompt nobody can answer.
 */

import {
	cancel,
	intro,
	isCancel,
	isTTY,
	log,
	multiselect,
	note,
	outro,
	select,
	spinner,
	text,
} from "@clack/prompts";
import { execFileSync, spawnSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

const ROOT = resolve(import.meta.dirname, "..");
const CHECK_ONLY =
	process.argv.includes("--check") || !isTTY(process.stdout);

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

function write(path: string, content: string): void {
	writeFileSync(join(ROOT, path), content);
}

/** Ctrl+C at any prompt leaves the app exactly as it was found. */
function keep<T>(value: T | symbol): T {
	if (isCancel(value)) {
		cancel("Stopped. Nothing was changed by the step you were on.");
		process.exit(0);
	}
	return value as T;
}

/**
 * One command, run and reported.
 *
 * Printed as it runs rather than after, so the transcript reads as the list of
 * what happened and every line of it can be replayed by hand.
 */
function run(label: string, command: [string, string[]]): boolean {
	const printable = `${command[0]} ${command[1].join(" ")}`;
	const s = spinner();
	s.start(printable);
	const result = spawnSync(command[0], command[1], {
		cwd: ROOT,
		stdio: ["ignore", "pipe", "pipe"],
	});
	if (result.status === 0) {
		s.stop(label);
		return true;
	}
	s.error(`${label} — failed`);
	const why = String(result.stderr ?? "")
		.trim()
		.split("\n")
		.slice(0, 3)
		.join("\n");
	if (why) log.error(why);
	return false;
}

/* -------------------------------------------------------------------------- */

type Step = {
	id: string;
	label: string;
	hint: string;
	/** The command as it would be typed, for `--check` and for what is skipped. */
	manual: string;
	act: () => Promise<boolean>;
};

const settled: string[] = [];
const steps: Step[] = [];
let stopper: { title: string; body: string } | null = null;

async function main() {
	if (CHECK_ONLY) console.log();
	else intro("Setting this app up");

	/* -- the toolchain ------------------------------------------------------- */

	const pkg = JSON.parse(read("package.json") ?? "{}");
	const wantBun = String(pkg.packageManager ?? "").split("@")[1];
	const haveBun = capture("bun", ["--version"]);
	settled.push(
		wantBun && haveBun && haveBun !== wantBun
			? `bun ${haveBun}, and package.json pins ${wantBun}`
			: `bun ${haveBun}`,
	);

	/*
	 * No `node_modules` check, and its absence is the finding rather than an
	 * oversight: this script runs through `tsx`, which comes FROM `node_modules`.
	 * Reaching this line is the proof. A check that can never fail is a line that
	 * only ever misleads.
	 */

	/* -- the env file, before anything can be written into it ---------------- */

	if (!existsSync(join(ROOT, ".env.local"))) {
		const example = read(".env.example");
		if (example) {
			write(".env.local", example);
			settled.push(".env.local, created from .env.example");
		}
	}

	let envLocal = read(".env.local") ?? "";

	/* -- the app's name ------------------------------------------------------ */

	const config = read("src/app.config.ts") ?? "";
	let slug = config.match(/const SLUG = "([^"]+)"/)?.[1] ?? "";
	const shownName = config.match(/const NAME = "([^"]+)"/)?.[1] ?? "";

	if (slug && slug !== "app") {
		settled.push(`named ${shownName}`);
	} else {
		steps.push({
			id: "name",
			label: "Name the app",
			hint: "src/app.config.ts and wrangler.jsonc",
			manual: "edit NAME and SLUG in src/app.config.ts",
			act: async () => {
				const chosen = keep(
					await text({
						message: "What is this app called?",
						placeholder: pkg.name ?? "app",
						defaultValue: pkg.name ?? "app",
						validate: (value) =>
							value && !/^[a-zA-Z0-9 _-]+$/.test(value)
								? "Letters, digits, spaces and dashes."
								: undefined,
					}),
				);
				const next = chosen.toLowerCase().replace(/[^a-z0-9-]+/g, "-");
				const nextName = next
					.replace(/[-_]+/g, " ")
					.replace(/^./, (c) => c.toUpperCase());
				write(
					"src/app.config.ts",
					config
						.replace(
							/const NAME = "[^"]*";/,
							`const NAME = ${JSON.stringify(nextName)};`,
						)
						.replace(
							/const SLUG = "[^"]*";/,
							`const SLUG = ${JSON.stringify(next)};`,
						),
				);
				const wrangler = read("wrangler.jsonc");
				if (wrangler) {
					write(
						"wrangler.jsonc",
						wrangler.replace(
							/"name": "[^"]*"/,
							`"name": ${JSON.stringify(next)}`,
						),
					);
				}
				slug = next;
				log.success(`${nextName} — /kernel-new decides the rest`);
				return true;
			},
		});
	}

	/* -- the deployment ------------------------------------------------------ */

	const cloudUrl = envLocal.match(/^VITE_CONVEX_URL=(\S+)/m)?.[1];

	/*
	 * `convex dev` writes CONVEX_DEPLOYMENT and VITE_CONVEX_URL. It does not write
	 * VITE_CONVEX_SITE_URL and nothing else does either, so every fresh app is one
	 * variable short. It is derivable and only derivable one way: same deployment,
	 * `.cloud` swapped for `.site`. Written rather than derived at the point of
	 * use, so `.env.local` stays a complete answer to "what is this pointed at".
	 */
	if (cloudUrl && !/^VITE_CONVEX_SITE_URL=\S/m.test(envLocal)) {
		const derived = cloudUrl.replace(/\.convex\.cloud\/?$/, ".convex.site");
		write(
			".env.local",
			`${envLocal.replace(/\s*$/, "")}\n\n# Derived from VITE_CONVEX_URL: same deployment, .cloud swapped for .site.\n# convex dev does not write this one, and the app cannot build without it.\nVITE_CONVEX_SITE_URL=${derived}\n`,
		);
		envLocal = read(".env.local") ?? "";
		settled.push(`VITE_CONVEX_SITE_URL, derived — ${derived}`);
	}

	const siteUrl = envLocal.match(/^VITE_CONVEX_SITE_URL=(\S+)/m)?.[1];

	if (cloudUrl && siteUrl) {
		settled.push("a Convex deployment");
	} else {
		/*
		 * The one step this cannot run. `convex dev` is interactive, it opens a
		 * browser, and it keeps running afterwards — spawning it would either block
		 * this script forever or kill the watcher it just started.
		 */
		stopper = {
			title: "Run this first, and leave it running",
			body: "bunx convex dev\n\nIt creates the deployment and writes .env.local.\nThen run bun run setup again.",
		};
		return finish();
	}

	/* -- what the DEPLOYMENT carries, which is not what .env.local carries ---- */

	const deployed = capture("bunx", ["convex", "env", "list"]);
	if (deployed === null) {
		settled.push("the deployment's variables could not be read");
	} else {
		if (/^SITE_URL=/m.test(deployed)) {
			settled.push("SITE_URL on the deployment");
		} else {
			steps.push({
				id: "site-url",
				label: "Set SITE_URL on the deployment",
				hint: "without it every page returns 500",
				manual: "bunx convex env set SITE_URL <origin>",
				act: async () => {
					const origin = keep(
						await text({
							message: "Where is the app served from?",
							placeholder: "http://localhost:3000",
							defaultValue: "http://localhost:3000",
						}),
					);
					return run("SITE_URL", [
						"bunx",
						["convex", "env", "set", "SITE_URL", origin],
					]);
				},
			});
		}

		if (/^BETTER_AUTH_SECRET=/m.test(deployed)) {
			settled.push("BETTER_AUTH_SECRET on the deployment");
		} else {
			steps.push({
				id: "auth-secret",
				label: "Generate BETTER_AUTH_SECRET",
				hint: "without it Better Auth cannot sign a session",
				manual:
					'bunx convex env set BETTER_AUTH_SECRET "$(openssl rand -base64 32)"',
				// Generated here rather than shelled out to openssl: one less thing to
				// have installed, and one less quoting rule to get right.
				act: async () =>
					run("BETTER_AUTH_SECRET", [
						"bunx",
						[
							"convex",
							"env",
							"set",
							"BETTER_AUTH_SECRET",
							randomBytes(32).toString("base64"),
						],
					]),
			});
		}
	}

	/* -- analytics, optional ------------------------------------------------- */

	if (/^VITE_POSTHOG_KEY=\S/m.test(envLocal)) {
		settled.push("analytics, with a PostHog key");
	} else {
		steps.push({
			id: "posthog",
			label: "Turn on analytics",
			hint: "PostHog — errors from the first visit, product data behind consent",
			manual: "set VITE_POSTHOG_KEY in .env.local",
			act: async () => {
				const key = keep(
					await text({
						message: "PostHog project key?",
						placeholder: "phc_…  — blank to leave it off",
						defaultValue: "",
					}),
				);
				if (!key) {
					log.info("Left off. Nothing captured, and the SDK is not downloaded.");
					return true;
				}
				write(
					".env.local",
					`${read(".env.local")?.replace(/\s*$/, "")}\nVITE_POSTHOG_KEY=${key}\n`,
				);
				log.success("Written. Restart the dev server to bake it in.");
				return true;
			},
		});
	}

	/* -- the repository ------------------------------------------------------ */

	if (!capture("gh", ["auth", "status"])) {
		settled.push("gh is not authenticated, so nothing remote was checked");
		return finish();
	}

	const remote = capture("git", ["remote", "get-url", "origin"]);
	const hasCommit = Boolean(capture("git", ["rev-parse", "HEAD"]));

	if (remote) {
		settled.push(`a remote — ${remote.replace(/^.*[:/](?=[^/]+\/[^/]+$)/, "")}`);
	} else if (!hasCommit) {
		settled.push("nothing committed yet, so no repository was offered");
	} else {
		steps.push({
			id: "repo",
			label: "Create the GitHub repository",
			hint: "and push what is committed",
			manual: "gh repo create <name> --source=. --private --push",
			act: async () => {
				const owner = capture("gh", ["api", "user", "--jq", ".login"]) ?? "";
				const repo = keep(
					await text({
						message: `Repository name, under ${owner}?`,
						placeholder: slug || "app",
						defaultValue: slug || "app",
					}),
				);
				const visibility = keep(
					await select({
						message: "Who can see it?",
						initialValue: "--private",
						options: [
							{
								value: "--private",
								label: "Private",
								hint: "you, and who you invite",
							},
							{ value: "--public", label: "Public", hint: "anybody" },
						],
					}),
				);
				return run(`${owner}/${repo}`, [
					"gh",
					[
						"repo",
						"create",
						repo,
						"--source=.",
						visibility,
						"--push",
						"--remote=origin",
					],
				]);
			},
		});
	}

	/*
	 * The pipeline's variables, two of which are values already in hand.
	 *
	 * Variables and not secrets, which is not a style choice: all three end up in
	 * a bundle anybody can read, and a variable is visible in the Actions log
	 * where a secret is masked — which matters the day the question is which
	 * deployment a build was pointed at.
	 */
	if (remote) {
		const vars = capture("gh", ["variable", "list", "--json", "name"]) ?? "";
		const secrets = capture("gh", ["secret", "list", "--json", "name"]) ?? "";
		const missingVars = (
			[
				["VITE_CONVEX_URL", cloudUrl],
				["VITE_CONVEX_SITE_URL", siteUrl],
			] as [string, string | undefined][]
		).filter(([key, value]) => value && !vars.includes(`"${key}"`));

		if (missingVars.length) {
			steps.push({
				id: "vars",
				label: "Copy the Convex URLs to the repository",
				hint: "CI bakes them into the bundle it builds",
				manual: "gh variable set VITE_CONVEX_URL --body <url>",
				act: async () => {
					let all = true;
					for (const [key, value] of missingVars) {
						all =
							run(key, [
								"gh",
								["variable", "set", key, "--body", value as string],
							]) && all;
					}
					return all;
				},
			});
		} else {
			settled.push("the Convex URLs, on the repository");
		}

		if (vars.includes('"PUBLIC_SITE_URL"')) {
			settled.push("the production URL");
		} else {
			steps.push({
				id: "public-url",
				label: "Set the production URL",
				hint: "the post-deploy check asks it which build it is",
				manual: "gh variable set PUBLIC_SITE_URL --body <url>",
				act: async () => {
					const origin = keep(
						await text({
							message: "Production URL?",
							placeholder: "https://…  — blank until there is one",
							defaultValue: "",
						}),
					);
					if (!origin) {
						log.info("Skipped. Only the deploy needs it.");
						return true;
					}
					return run("PUBLIC_SITE_URL", [
						"gh",
						["variable", "set", "PUBLIC_SITE_URL", "--body", origin],
					]);
				},
			});
		}

		/*
		 * The three secrets are never offered. Each is a value only you have, and
		 * `gh secret set` prompts for it rather than taking it on a command line
		 * where it would land in a shell history — which a `--body` would. That is
		 * the line between what this may do and what it may only tell you.
		 */
		const missingSecrets = [
			"CONVEX_DEPLOY_KEY",
			"CLOUDFLARE_API_TOKEN",
			"CLOUDFLARE_ACCOUNT_ID",
		].filter((key) => !secrets.includes(`"${key}"`));

		if (missingSecrets.length) {
			note(
				`${missingSecrets
					.map((key) => `gh secret set ${key}`)
					.join(
						"\n",
					)}\n\nEach is a value only you have, and gh prompts for it rather than\ntaking it on a command line. None is needed before the first deploy.`,
				"Three secrets to set by hand",
			);
		} else {
			settled.push("the deployment secrets");
		}
	}

	if (capture("git", ["tag", "--list", "v[0-9]*"])) {
		settled.push("a version tag");
	} else if (hasCommit) {
		steps.push({
			id: "tag",
			label: "Pose the first version tag",
			hint: "deploy.yml refuses a bare commit as a version",
			manual: 'git tag -a v0.1.0 -m "First version."',
			act: async () =>
				run("v0.1.0", ["git", ["tag", "-a", "v0.1.0", "-m", "First version."]]),
		});
	}

	finish();
}

/* -------------------------------------------------------------------------- */

async function finish(): Promise<never> {
	if (settled.length) note(settled.join("\n"), "Already in place");

	if (stopper) {
		note(stopper.body, stopper.title);
		if (CHECK_ONLY) {
			console.log();
			process.exit(1);
		}
		outro("Blocked on that one step.");
		process.exit(0);
	}

	if (!steps.length) {
		if (CHECK_ONLY) {
			console.log();
			process.exit(0);
		}
		outro("Everything is set up.");
		process.exit(0);
	}

	if (CHECK_ONLY) {
		note(
			steps.map((step) => `${step.label}\n  ${step.manual}`).join("\n\n"),
			`${steps.length} to do`,
		);
		console.log();
		process.exit(0);
	}

	/*
	 * One screen, everything on it, all of it pre-selected.
	 *
	 * A multiselect rather than a run of yes/no questions: you see what is coming,
	 * you can drop one without answering the rest, and nothing has happened yet
	 * while you are deciding.
	 */
	const chosen = keep(
		await multiselect<string>({
			message: "What should this do? Space toggles, enter confirms.",
			options: steps.map((step) => ({
				value: step.id,
				label: step.label,
				hint: step.hint,
			})),
			initialValues: steps.map((step) => step.id),
			required: false,
		}),
	);

	let failures = 0;
	for (const step of steps.filter((s) => chosen.includes(s.id))) {
		if (!(await step.act())) failures++;
	}

	const skipped = steps.filter((step) => !chosen.includes(step.id));
	if (skipped.length) {
		note(
			skipped.map((step) => `${step.label}\n  ${step.manual}`).join("\n\n"),
			"Left for you",
		);
	}

	outro(
		failures
			? `${failures} step${failures > 1 ? "s" : ""} failed — the command is above each one.`
			: "Done.",
	);
	process.exit(0);
}

main();
