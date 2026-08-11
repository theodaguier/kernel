import type { GenericCtx } from "@convex-dev/better-auth";
import { createClient } from "@convex-dev/better-auth";
import { convex } from "@convex-dev/better-auth/plugins";
import { betterAuth } from "better-auth/minimal";
import { anonymous } from "better-auth/plugins/anonymous";
import { components } from "./_generated/api";
import type { DataModel } from "./_generated/dataModel";
import { query } from "./_generated/server";
import authConfig from "./auth.config";

/**
 * The origin the app is served from, and the first thing a new deployment is
 * missing.
 *
 * This was a non-null assertion, which is a claim rather than a check. Nothing
 * sets `SITE_URL` on a deployment `bunx convex dev` has just created, so
 * `baseURL` arrived as `undefined`, Better Auth could neither build a callback
 * URL nor sign anything, and the first request to reach auth threw `HTTPError`.
 *
 * What that looks like from the outside is the reason it is worth a throw:
 * **every page returns `{"status":500,"unhandled":true,"message":"HTTPError"}`
 * while the static assets serve perfectly.** A green build, a successful push,
 * and a page that says nothing about what is wrong.
 *
 * So the check is here, with the command in it. `docs/stack.md` argues the
 * general form: a variable read at the top of a module is worth a message, and
 * the message is worth naming the fix rather than the symptom.
 */
const siteUrl = process.env.SITE_URL;
if (!siteUrl) {
	throw new Error(
		"SITE_URL is not set on this Convex deployment, so Better Auth has no base " +
			"URL and every request through it fails with HTTPError.\n\n" +
			"  bunx convex env set SITE_URL http://localhost:3000        # development\n" +
			"  bunx convex env set --prod SITE_URL https://<your-domain> # production\n\n" +
			"It must match the origin the app is actually served from, port included. " +
			"See docs/getting-started.md.",
	);
}

/**
 * Better Auth signs sessions with this, and it is the second thing a new
 * deployment is missing. Distinct per deployment, never shared between
 * development and production: one leaked secret should not be two.
 */
if (!process.env.BETTER_AUTH_SECRET) {
	throw new Error(
		"BETTER_AUTH_SECRET is not set on this Convex deployment, so Better Auth " +
			"cannot sign a session.\n\n" +
			'  bunx convex env set BETTER_AUTH_SECRET "$(openssl rand -base64 32)"\n\n' +
			"Generate a different one for production with --prod.",
	);
}

/**
 * Google is only enabled if both of its variables exist.
 *
 * Without this guard, a deployment with no credentials fails at auth startup —
 * and the outage takes anonymous sessions with it, meaning every reader, for a
 * feature nobody has configured yet.
 *
 *   npx convex env set GOOGLE_CLIENT_ID <id>
 *   npx convex env set GOOGLE_CLIENT_SECRET <secret>
 *
 * Redirect URI to declare on Google's side:
 *   <SITE_URL>/api/auth/callback/google
 */
const googleClientId = process.env.GOOGLE_CLIENT_ID;
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET;

const socialProviders =
	googleClientId && googleClientSecret
		? {
				google: {
					clientId: googleClientId,
					clientSecret: googleClientSecret,
				},
			}
		: {};

export const authComponent = createClient<DataModel>(components.betterAuth);

export const createAuth = (ctx: GenericCtx<DataModel>) =>
	betterAuth({
		baseURL: siteUrl,
		database: authComponent.adapter(ctx),
		socialProviders,
		plugins: [
			/*
			 * A reader gets a real identity on their first gesture, with no sign-in
			 * screen and nothing to notice. It is what makes an account-free journey
			 * possible at all, and `docs/userflow.md` is where an app describes its
			 * own.
			 *
			 * **`onLinkAccount` is the seam, and leaving it empty is a decision with
			 * a cost.** It fires when an anonymous session becomes a real account,
			 * and it is the only moment at which the two ids are both in hand.
			 * Without it, signing up silently orphans everything the reader did
			 * before — their own history, unreachable, with nothing on screen to say
			 * so.
			 *
			 * So: if this product stores anything against a user id, move it here.
			 *
			 *   onLinkAccount: async ({ anonymousUser, newUser }) => {
			 *     // The callback runs inside an auth request. The guard covers read
			 *     // contexts, where writing would be impossible anyway.
			 *     if (!("runMutation" in ctx)) return;
			 *     await ctx.runMutation(internal.<module>.transfer, {
			 *       fromUserId: anonymousUser.user.id,
			 *       toUserId: newUser.user.id,
			 *     });
			 *   },
			 *
			 * One fact worth having rather than rediscovering: **Better Auth's
			 * `user.id` IS the Convex document id** your tables should store —
			 * verified by measurement, not inferred. An anonymous session and the row
			 * it created carry the same string.
			 */
			anonymous(),
			convex({ authConfig }),
		],
	});

/**
 * What the interface needs to know about the reader, and nothing more.
 *
 * Narrower than the user document on purpose. Widen it only for a field a screen
 * actually shows: every one added here is a field every caller now receives.
 *
 * They are the reader's own, never anyone else's. `safeGetAuthUser` resolves the
 * caller and nothing takes a user id as an argument, so there is no shape of
 * this query that returns a stranger's address.
 *
 * It also reports whether Google is configured, so the sign-in screen can say
 * "not available yet" instead of showing a button that fails.
 */
export const me = query({
	args: {},
	handler: async (ctx) => {
		const user = await authComponent.safeGetAuthUser(ctx);
		return {
			googleEnabled: Boolean(googleClientId && googleClientSecret),
			user: user
				? {
						name: user.name,
						// Absent on an anonymous session, and absent from a Google account
						// that never returned one. The screen prints what it has.
						email: user.email ?? null,
						image: user.image ?? null,
						isAnonymous: Boolean(user.isAnonymous),
					}
				: null,
		};
	},
});
