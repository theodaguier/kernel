import type { GenericCtx } from "@convex-dev/better-auth";
import { createClient } from "@convex-dev/better-auth";
import { convex } from "@convex-dev/better-auth/plugins";
import { betterAuth } from "better-auth/minimal";
import { anonymous } from "better-auth/plugins/anonymous";
import { components, internal } from "./_generated/api";
import type { DataModel } from "./_generated/dataModel";
import { query } from "./_generated/server";
import authConfig from "./auth.config";

const siteUrl = process.env.SITE_URL!;

/**
 * Google is only enabled if both of its variables exist.
 *
 * Without this guard, a deployment with no credentials would fail at auth
 * startup — and the outage would hit anonymous sessions too, meaning the entire
 * game, for a feature nobody uses yet.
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
			// The player gets an identity on their first game start, with no sign-in
			// screen. See docs/userflow.md, F1 and F2.
			anonymous({
				/**
				 * Reattaches games played anonymously to the account just created.
				 * Without this, signing up erases your own history.
				 *
				 * `user.id` de Better Auth EST l'identifiant du document Convex que
				 * `games.userId` stores — verified by measurement, not inferred: an
				 * anonymous session and the game it created carry the same string.
				 */
				onLinkAccount: async ({ anonymousUser, newUser }) => {
					// The callback runs in the context of an auth request, so an action.
					// The guard covers read contexts, where writing would be impossible
					// anyway.
					if (!("runMutation" in ctx)) return;
					await ctx.runMutation(internal.game.transferGames, {
						fromUserId: anonymousUser.user.id,
						toUserId: newUser.user.id,
					});
				},
			}),
			convex({ authConfig }),
		],
	});

/**
 * Ce que l'interface a besoin de savoir du joueur, et rien de plus.
 *
 * Still narrower than the user document, but wider than it was. It returned the
 * name alone, on the argument that the screen had to tell an anonymous session
 * from a real account and not to know its email address — which was true of the
 * screen that only greeted you. The account screen now SHOWS the player their
 * own identity, and an identity you cannot see is the grievance that opened this
 * change: the email and the avatar are the two fields that make it one.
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
