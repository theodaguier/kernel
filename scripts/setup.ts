/**
 * What is done, what is missing, and the exact command for each gap.
 *
 *   bun run setup            everything, local and remote
 *   bun run setup --local    skip the GitHub checks
 *
 * It changes nothing. Every gap it finds is printed with the command that
 * closes it, and the operator runs that command — a setup script that fixes
 * things silently is a script whose output nobody reads, and this one is meant
 * to be read once and then never again.
 *
 * The order is the order of dependency, so the first FAIL is the one to fix:
 * a missing Convex deployment makes every check under it meaningless, and
 * reporting eight failures when one of them causes the other seven is how a
 * checklist stops being used.
 *
 * Why this exists at all: every one of these gaps otherwise announces itself
 * later and in worse words. A missing `VITE_CONVEX_URL` is a 500 on every page
 * with the static assets serving perfectly. A missing repository secret is a
 * red deploy on a push you thought was ready. A worker name still reading `app`
 * is a deploy that succeeds against somebody else's guess at the same name.
 */

import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";

const ROOT = resolve(import.meta.dirname, "..");
const LOCAL_ONLY = process.argv.includes("--local");

type Level = "ok" | "todo" | "fail";
type Check = { level: Level; label: string; detail?: string; fix?: string };

const checks: Check[] = [];
const ok = (label: string, detail?: string) =>
	checks.push({ level: "ok", label, detail });
const todo = (label: string, fix: string, detail?: string) =>
	checks.push({ level: "todo", label, detail, fix });
const fail = (label: string, fix: string, detail?: string) =>
	checks.push({ level: "fail", label, detail, fix });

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

/* -- the toolchain ---------------------------------------------------------- */

const pkg = JSON.parse(read("package.json") ?? "{}");
const wantBun = String(pkg.packageManager ?? "").split("@")[1];
const haveBun = capture("bun", ["--version"]);

if (!haveBun) {
	fail("bun", "curl -fsSL https://bun.sh/install | bash");
} else if (wantBun && haveBun !== wantBun) {
	// A warning and not a failure: a newer bun almost always works, and pinning
	// exists so CI and a laptop agree rather than to gate anybody's shell.
	todo(
		"bun",
		`bun upgrade  # or set packageManager to ${haveBun}`,
		`${haveBun} installed, package.json pins ${wantBun}`,
	);
} else {
	ok("bun", haveBun ?? undefined);
}

if (existsSync(join(ROOT, "node_modules"))) ok("dependencies", "installed");
else fail("dependencies", "bun install");

/* -- the app's identity ----------------------------------------------------- */

const appConfig = read("src/app.config.ts") ?? "";
const nameMatch = appConfig.match(/const NAME = "([^"]+)"/);
const slugMatch = appConfig.match(/const SLUG = "([^"]+)"/);
const name = nameMatch?.[1];
const slug = slugMatch?.[1];

if (!name || !slug) {
	fail("the app is named", "check src/app.config.ts", "NAME or SLUG missing");
} else if (name === "App" || slug === "app") {
	todo(
		"the app is named",
		"run /kernel-new, or edit NAME and SLUG in src/app.config.ts",
		"still the kernel's placeholder",
	);
} else {
	ok("the app is named", `${name} (${slug})`);
}

/* -- Convex ----------------------------------------------------------------- */

const envLocal = read(".env.local") ?? "";
const hasConvexUrl = /^VITE_CONVEX_URL=\S/m.test(envLocal);
const hasConvexSite = /^VITE_CONVEX_SITE_URL=\S/m.test(envLocal);

if (!envLocal) {
	fail(
		"a Convex deployment",
		"bunx convex dev",
		"no .env.local — nothing has created a deployment yet",
	);
} else if (!hasConvexUrl || !hasConvexSite) {
	fail(
		"a Convex deployment",
		"bunx convex dev",
		`.env.local is missing ${!hasConvexUrl ? "VITE_CONVEX_URL" : "VITE_CONVEX_SITE_URL"}`,
	);
} else {
	ok("a Convex deployment", ".env.local carries both URLs");
}

const schema = read("convex/schema.ts") ?? "";
if (/defineSchema\(\{\s*\}\)/.test(schema)) {
	todo(
		"a schema",
		"run /kernel-schema",
		"convex/schema.ts is still empty, which is fine until it is not",
	);
} else {
	ok("a schema");
}

/* -- what the DEPLOYMENT carries, which is not what .env.local carries ------- */

/*
 * Two variables live on the Convex deployment and nowhere else, because Convex
 * functions have no filesystem to read a `.env` from. Nothing sets them when
 * `bunx convex dev` creates a deployment, and their absence is the single most
 * likely reason a fresh app returns 500 on every page while its static assets
 * serve perfectly — `convex/auth.ts` now throws with the command in it, but by
 * then you have already met the failure. This is the check that comes first.
 */
if (hasConvexUrl && hasConvexSite) {
	const deployed = capture("bunx", ["convex", "env", "list"]);
	if (deployed === null) {
		todo(
			"the deployment's variables",
			"bunx convex dev",
			"could not read them — is the deployment reachable?",
		);
	} else {
		for (const [key, fix] of [
			["SITE_URL", "bunx convex env set SITE_URL http://localhost:3000"],
			[
				"BETTER_AUTH_SECRET",
				'bunx convex env set BETTER_AUTH_SECRET "$(openssl rand -base64 32)"',
			],
		] as const) {
			if (new RegExp(`^${key}=`, "m").test(deployed)) ok(`deployment ${key}`);
			else
				fail(
					`deployment ${key}`,
					fix,
					"auth throws without it, and every page returns 500",
				);
		}
	}
}

/* -- analytics, optional ---------------------------------------------------- */

// A `todo` and never a `fail`: an app without analytics is a working app, and
// the kernel has no business ranking that as broken. It is listed at all so the
// choice is made rather than forgotten — which is the difference between an
// option and an omission.
if (/^VITE_POSTHOG_KEY=\S/m.test(envLocal)) {
	ok("analytics", "PostHog key present");
} else {
	todo(
		"analytics",
		"set VITE_POSTHOG_KEY in .env.local, or decide against it",
		"off, so nothing is captured and the SDK is not downloaded",
	);
}

/* -- Cloudflare ------------------------------------------------------------- */

const wrangler = read("wrangler.jsonc") ?? "";
const workerName = wrangler.match(/"name":\s*"([^"]+)"/)?.[1];

if (!workerName) {
	fail("the Worker is named", "set \"name\" in wrangler.jsonc");
} else if (workerName === "app") {
	// When the slug is still the placeholder too, naming the app is the fix and
	// this line follows from it. Printing `set "name": "app"` would be a fix
	// that changes nothing, which is worse than no fix at all.
	todo(
		"the Worker is named",
		slug && slug !== "app"
			? `set "name": "${slug}" in wrangler.jsonc`
			: "name the app first, then match it here",
		"still the kernel's placeholder",
	);
} else if (slug && workerName !== slug) {
	// Not fatal, but worth saying out loud: two names for one app is how a
	// deploy ends up updating a Worker nobody is looking at.
	todo(
		"the Worker is named",
		`set "name": "${slug}" in wrangler.jsonc`,
		`wrangler says ${workerName}, app.config says ${slug}`,
	);
} else {
	ok("the Worker is named", workerName);
}

const hasRoute = /^\s*"routes":/m.test(wrangler);
if (hasRoute) ok("a custom domain", "declared in wrangler.jsonc");
else
	todo(
		"a custom domain",
		"uncomment routes in wrangler.jsonc once the zone exists",
		"none yet, so the Worker answers on workers.dev",
	);

/* -- the repository, its secrets and its variables -------------------------- */

if (LOCAL_ONLY) {
	ok("GitHub", "--local, skipped");
} else if (!capture("gh", ["auth", "status"])) {
	todo("GitHub", "gh auth login", "gh is not authenticated, so nothing remote was checked");
} else if (!capture("git", ["remote", "get-url", "origin"])) {
	todo("GitHub", "gh repo create --source=. --private --push", "no origin remote");
} else {
	const secrets = capture("gh", ["secret", "list", "--json", "name"]) ?? "[]";
	const vars = capture("gh", ["variable", "list", "--json", "name"]) ?? "[]";
	const have = (blob: string, key: string) => blob.includes(`"${key}"`);

	for (const key of [
		"CONVEX_DEPLOY_KEY",
		"CLOUDFLARE_API_TOKEN",
		"CLOUDFLARE_ACCOUNT_ID",
	]) {
		if (have(secrets, key)) ok(`secret ${key}`);
		else
			fail(
				`secret ${key}`,
				`gh secret set ${key}`,
				"deploy.yml refuses to run without it",
			);
	}

	for (const key of [
		"VITE_CONVEX_URL",
		"VITE_CONVEX_SITE_URL",
		"PUBLIC_SITE_URL",
	]) {
		if (have(vars, key)) ok(`variable ${key}`);
		else
			fail(
				`variable ${key}`,
				`gh variable set ${key}`,
				key.startsWith("VITE_")
					? "baked into the bundle at build time"
					: "read by the post-deploy version check",
			);
	}

	// A tag is the version and nothing else is, so a repository with none has a
	// deploy workflow that will refuse on its version-resolution step.
	const tags = capture("git", ["tag", "--list", "v[0-9]*"]);
	if (tags) ok("a version tag", tags.split("\n").pop() ?? undefined);
	else
		fail(
			"a version tag",
			'git tag -a v0.1.0 && git push origin v0.1.0',
			"deploy.yml resolves the version from git and refuses a bare commit",
		);
}

/* -- report ----------------------------------------------------------------- */

/*
 * Three marks, all six characters wide so the labels line up in a column. A
 * checklist whose left edge moves is a checklist you read line by line instead
 * of scanning, which is the one thing it had to be good at.
 */
const MARK: Record<Level, string> = {
	ok: "  ok  ",
	todo: " todo ",
	fail: " FAIL ",
};

console.log();
for (const check of checks) {
	const detail = check.detail ? `  ${check.detail}` : "";
	console.log(`${MARK[check.level]} ${check.label}${detail}`);
	if (check.fix) console.log(`        ${check.fix}`);
}

const failures = checks.filter((c) => c.level === "fail").length;
const todos = checks.filter((c) => c.level === "todo").length;

console.log();
if (failures) {
	console.log(
		`  ${failures} blocking, ${todos} to do. Fix the first FAIL — the ones under it are often the same cause.`,
	);
} else if (todos) {
	console.log(`  Nothing blocking. ${todos} still to do.`);
} else {
	console.log("  Everything is set up.");
}
console.log();

process.exit(failures ? 1 : 0);
