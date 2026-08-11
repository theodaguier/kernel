/**
 * Refuses to start a dev server that could only serve 500s.
 *
 * Run by the `predev` script, so `bun run dev` cannot get past it.
 *
 * Both Convex URLs are substituted into the bundle at build time, which for a
 * dev server means when Vite boots. Missing, the server starts, compiles, binds
 * a port, prints its address — and answers every request with a 500 whose text
 * is accurate and whose cause is three steps behind it. The static assets serve
 * perfectly the whole time, which is what makes it read as a code problem.
 *
 * **A server that cannot answer should not bind a port.** That is the whole
 * argument for this file. It is cheaper to be stopped than to be told, and the
 * message here names the one command that fixes it rather than the symptom.
 *
 * It checks presence and nothing else. A wrong URL is a different failure with
 * a different message, and a check that tried to validate the value would need
 * the network — at which point starting the server is the better test.
 */

import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";

const ROOT = resolve(import.meta.dirname, "..");
const BOLD = "\x1b[1m";
const DIM = "\x1b[2m";
const OFF = "\x1b[0m";

const path = join(ROOT, ".env.local");
const env = existsSync(path) ? readFileSync(path, "utf8") : "";

const missing = ["VITE_CONVEX_URL", "VITE_CONVEX_SITE_URL"].filter(
	(key) => !new RegExp(`^${key}=\\S`, "m").test(env),
);

if (missing.length) {
	const noFile = !existsSync(path);
	console.error(`
  ${BOLD}Not starting: the app has no backend to point at.${OFF}

  ${missing.join(" and ")} ${missing.length > 1 ? "are" : "is"} missing${noFile ? ", and there is no .env.local at all" : " from .env.local"}.
  Both are substituted into the bundle when Vite boots, so a server started
  without them answers every request with a 500 and serves its assets fine —
  which reads as a code problem for as long as it takes to rule one out.

  ${BOLD}Two commands, in this order:${OFF}

      bunx convex dev      ${DIM}in another terminal, and leave it running${OFF}
      bun run setup        ${DIM}fills in the rest, including this${OFF}

  ${DIM}convex dev writes VITE_CONVEX_URL and never VITE_CONVEX_SITE_URL.${OFF}
  ${DIM}setup derives the second from the first — see docs/getting-started.md.${OFF}
`);
	process.exit(1);
}
