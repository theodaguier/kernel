/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as auth from "../auth.js";
import type * as catalog from "../catalog.js";
import type * as daily from "../daily.js";
import type * as data_tracks_1970s from "../data/tracks/1970s.js";
import type * as data_tracks_1980s from "../data/tracks/1980s.js";
import type * as data_tracks_1990s from "../data/tracks/1990s.js";
import type * as data_tracks_2000s from "../data/tracks/2000s.js";
import type * as data_tracks_2010s from "../data/tracks/2010s.js";
import type * as data_tracks_2020s from "../data/tracks/2020s.js";
import type * as data_tracks_index from "../data/tracks/index.js";
import type * as deezer from "../deezer.js";
import type * as game from "../game.js";
import type * as http from "../http.js";
import type * as rules_daily from "../rules/daily.js";
import type * as rules_guess from "../rules/guess.js";
import type * as rules_profile from "../rules/profile.js";
import type * as rules_publicView from "../rules/publicView.js";
import type * as rules_ranking from "../rules/ranking.js";
import type * as rules_share from "../rules/share.js";
import type * as rules_snippet from "../rules/snippet.js";
import type * as rules_streak from "../rules/streak.js";
import type * as seed from "../seed.js";
import type * as stats from "../stats.js";
import type * as version from "../version.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  auth: typeof auth;
  catalog: typeof catalog;
  daily: typeof daily;
  "data/tracks/1970s": typeof data_tracks_1970s;
  "data/tracks/1980s": typeof data_tracks_1980s;
  "data/tracks/1990s": typeof data_tracks_1990s;
  "data/tracks/2000s": typeof data_tracks_2000s;
  "data/tracks/2010s": typeof data_tracks_2010s;
  "data/tracks/2020s": typeof data_tracks_2020s;
  "data/tracks/index": typeof data_tracks_index;
  deezer: typeof deezer;
  game: typeof game;
  http: typeof http;
  "rules/daily": typeof rules_daily;
  "rules/guess": typeof rules_guess;
  "rules/profile": typeof rules_profile;
  "rules/publicView": typeof rules_publicView;
  "rules/ranking": typeof rules_ranking;
  "rules/share": typeof rules_share;
  "rules/snippet": typeof rules_snippet;
  "rules/streak": typeof rules_streak;
  seed: typeof seed;
  stats: typeof stats;
  version: typeof version;
}>;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

export declare const components: {
  betterAuth: import("@convex-dev/better-auth/_generated/component.js").ComponentApi<"betterAuth">;
};
