import type { PostHog } from "posthog-js";
import { APP } from "#/app.config.ts";
import { BUILD } from "#/lib/version.ts";

/**
 * PostHog, wired for two jobs that do not have the same requirements.
 *
 * **Error tracking** is operational. It has to work on the first visit, before
 * anybody has been asked anything, or it misses exactly the failures that matter
 * most — the ones a reader hits before they ever become a user.
 *
 * **Product and marketing analytics** is not operational. It follows a person
 * across sessions, which is what a consent decision is about.
 *
 * One client serves both, and the difference is carried by **persistence** rather
 * than by two SDKs. Until consent, the client keeps its state in memory: events
 * are captured, nothing is written to a cookie or to `localStorage`, and each
 * reload is a new anonymous visitor. `grantAnalyticsConsent()` upgrades that to
 * persistent storage and nothing else changes.
 *
 * **The legal question is the app's and this file does not answer it.** What is
 * here is the mechanism and a conservative default. Which regimes apply, what
 * the banner says and whether the default is right for this product are
 * decisions that get taken and written down in `docs/analytics.md` — not
 * inherited from a boilerplate.
 *
 * ## Absent by default, and not even downloaded
 *
 * With no key, every function here is a no-op **and the SDK is never fetched**.
 * The import below is dynamic for exactly that: `posthog-js` is around 200 kB,
 * and a static import puts it in the main chunk of every app built on this
 * kernel, including the ones that will never configure a key. The type import at
 * the top is erased at build time and costs nothing.
 *
 * It is the same rule the direction applies to the 700 font weight: a thing
 * nobody applies is a download nobody needs.
 *
 * The optional shape also mirrors the Google provider in `convex/auth.ts` — a
 * dependency on a third party that silently does nothing is far better than one
 * that throws on a page nobody was analysing.
 *
 * ## The key is baked, not read
 *
 * `import.meta.env` and never `process.env`. Vite replaces both names with
 * string literals at build time, which is the only mechanism that reaches the
 * client bundle and the SSR bundle alike — and a Cloudflare Worker has no
 * ambient environment to read at runtime anyway. `docs/stack.md` argues it at
 * length for the Convex URLs; the reasoning is identical here.
 */

const KEY = import.meta.env.VITE_POSTHOG_KEY;
const HOST = import.meta.env.VITE_POSTHOG_HOST ?? "https://eu.i.posthog.com";

/** Nothing to send to, so nothing is sent and nothing is downloaded. */
export const ANALYTICS_ENABLED = Boolean(KEY);

const CONSENT_KEY = APP.storageKey("analytics-consent");

/**
 * Null until the SDK has loaded, and null forever without a key.
 *
 * Every export below checks it, which is what makes a call site free to fire an
 * event without asking whether analytics is switched on or finished loading.
 *
 * It is set as soon as `init` returns rather than in the `loaded` callback, so
 * the window where events are silently dropped is one network-free tick and not
 * a round-trip to PostHog's remote config.
 */
let client: PostHog | null = null;
let starting = false;

/**
 * Whether the reader has said yes.
 *
 * Read from storage rather than from the client, because it has to be known
 * *before* the client is configured — the answer decides how it is configured.
 */
export function hasAnalyticsConsent(): boolean {
	if (typeof window === "undefined") return false;
	try {
		return window.localStorage.getItem(CONSENT_KEY) === "granted";
	} catch {
		// Private browsing, or storage disabled entirely. Absence of an answer is
		// not consent.
		return false;
	}
}

/**
 * Fetches the SDK and starts it. Idempotent, and safe to call on every mount.
 *
 * Called from `__root.tsx` in an effect, so never on the server: `posthog-js` is
 * a browser SDK, and the dynamic import means the SSR bundle never even resolves
 * it.
 */
export function startAnalytics(): void {
	if (!ANALYTICS_ENABLED || client || starting) return;
	if (typeof window === "undefined") return;
	starting = true;

	void import("posthog-js").then(({ default: posthog }) => {
		posthog.init(KEY as string, {
			api_host: HOST,

			/*
			 * Memory until consent, and this is the whole privacy posture in one
			 * option. In memory the client writes no cookie and no `localStorage`
			 * entry, so a reader who never answers is a new anonymous visitor on
			 * every reload — and errors are still captured, which is the point.
			 */
			persistence: hasAnalyticsConsent() ? "localStorage+cookie" : "memory",

			/*
			 * A person profile is the thing consent is actually about: it is what
			 * turns a stream of events into somebody followed across sessions.
			 * `identified_only` means one is created when the app calls
			 * `identifyReader()` and never by accident.
			 */
			person_profiles: "identified_only",

			/*
			 * Uncaught exceptions and unhandled rejections, captured by the SDK
			 * itself. This is the half of error tracking no `try/catch` reaches,
			 * and it is on regardless of consent — see the top of this file.
			 */
			capture_exceptions: true,

			/*
			 * Off, and it is a decision rather than a default. Session recording
			 * captures the reader's screen, which is a different order of
			 * collection from an event name and deserves its own argument in
			 * `docs/analytics.md` before it is turned on.
			 */
			disable_session_recording: true,

			/*
			 * The router owns navigation, so PostHog must not also guess at it.
			 * `__root.tsx` sends one `$pageview` per resolved route — a SPA that
			 * leaves this on gets an initial pageview and then silence.
			 */
			capture_pageview: false,
		});

		/*
		 * Which build produced the event. Without it a spike in errors cannot be
		 * attributed to a deploy, which is the first question anybody asks.
		 *
		 * Registered here rather than in the `loaded` callback so it is set before
		 * the first event can be sent — `loaded` fires after the remote config
		 * round-trip, and anything captured in between would carry no version.
		 */
		posthog.register({
			app: APP.slug,
			app_version: BUILD.version,
			app_commit: BUILD.commit,
		});

		client = posthog;
	});
}

/**
 * The reader said yes.
 *
 * **The order below is load-bearing and it is a documented PostHog trap.**
 * `reset()` returns the client to its default consent state, so calling it
 * *after* `opt_in_capturing()` silently stops capturing. Reset first, opt in
 * second — never the other way round.
 */
export function grantAnalyticsConsent(): void {
	if (!ANALYTICS_ENABLED) return;
	try {
		window.localStorage.setItem(CONSENT_KEY, "granted");
	} catch {
		// Storage refused. The consent still applies to this session; it simply
		// will not survive a reload, which is the honest outcome.
	}
	if (!client) return;
	client.set_config({ persistence: "localStorage+cookie" });
	client.opt_in_capturing();
}

/**
 * The reader said no, or changed their mind.
 *
 * Back to memory, and the stored answer is removed rather than set to "denied":
 * an absent answer and a refusal produce the same behaviour, and one state is
 * easier to reason about than two that have to agree.
 */
export function revokeAnalyticsConsent(): void {
	if (!ANALYTICS_ENABLED) return;
	try {
		window.localStorage.removeItem(CONSENT_KEY);
	} catch {}
	if (!client) return;
	client.set_config({ persistence: "memory" });
	client.reset();
}

/**
 * Attaches events to a person.
 *
 * Call it when the reader signs in, and pass nothing that is not needed: this is
 * the call that turns anonymous events into a profile, so every property on it
 * is a decision.
 */
export function identifyReader(
	id: string,
	properties?: Record<string, unknown>,
): void {
	client?.identify(id, properties);
}

/**
 * Detaches them. Call it on sign-out, and only there.
 *
 * `reset()` clears the person and the anonymous id both, which is what stops the
 * next reader on a shared machine from inheriting the previous one's events.
 */
export function resetReader(): void {
	client?.reset();
}

/**
 * An error the app caught and decided to keep.
 *
 * The uncaught ones arrive on their own through `capture_exceptions`. This is
 * for the ones a `catch` swallowed on purpose — an action that failed and was
 * recovered from is invisible to the reader and should not also be invisible to
 * you.
 */
export function captureError(
	error: unknown,
	context?: Record<string, unknown>,
): void {
	client?.captureException(error, context);
}

/** One resolved route, one pageview. Sent by `__root.tsx`. */
export function capturePageview(path: string): void {
	client?.capture("$pageview", {
		$current_url: window.location.href,
		path,
	});
}

/**
 * The raw send, for `src/config/analytics.ts` and for nothing else.
 *
 * Product code goes through `track()` there, which accepts only the event names
 * this product has declared. Exporting the client itself would make that union
 * bypassable, which would defeat the one thing it is for.
 */
export function capture(
	event: string,
	properties?: Record<string, unknown>,
): void {
	client?.capture(event, properties);
}
