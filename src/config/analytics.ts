import { capture } from "#/lib/analytics.ts";

/**
 * Every event this product sends, named once.
 *
 * The wiring — the client, the consent posture, the error capture — is the
 * kernel's and lives in `src/lib/analytics.ts`. What is written here is the
 * product's: which events exist, and what each one carries.
 *
 * **The union below is the point of this file.** `track()` accepts nothing else,
 * so an event cannot be spelled two ways — and a dashboard built on
 * `signup_completed` does not quietly go flat the day somebody writes
 * `signup_complete` in a new file. That failure is silent on both ends: the code
 * works, the chart is empty, and nobody connects the two for a month.
 *
 * It is the same rule `CONTEXT.md` applies to the domain, applied here: one term
 * per concept, and never a synonym.
 *
 * ## Naming
 *
 * `snake_case`, `object_verb`, and the verb in the **past tense** — an event is
 * something that has already happened. `checkout_started`, `invite_accepted`,
 * `export_failed`. Not `startCheckout`, not `checkout` on its own, which says
 * nothing about which moment it marks.
 *
 * ## What a property is for
 *
 * A property answers a question you would otherwise need a second event to ask.
 * `plan: "annual"` on `subscription_started` saves an
 * `annual_subscription_started`, and it saves it forever — a property can be
 * grouped, an event name cannot be un-split.
 *
 * **Nothing that identifies a person goes in a property.** No email, no name, no
 * free text a reader typed. Those belong on the profile, through
 * `identifyReader()`, where consent governs them. A property is about the event.
 */
export type AppEvent = never;

/**
 * Properties per event.
 *
 * Declared as a map so the type checker knows which properties belong to which
 * event, rather than accepting any object on any event. Add an entry when an
 * event carries more than its name.
 */
type EventProperties = Record<string, never>;

/**
 * Send one.
 *
 * A no-op when no PostHog key is configured, and also while the SDK is still
 * loading — so a call site never has to ask whether analytics is switched on or
 * ready. Events fired in that window are dropped rather than queued, which is
 * the right trade: a queue would hold a payload from before consent was decided.
 */
export function track<E extends AppEvent>(
	event: E,
	properties?: E extends keyof EventProperties ? EventProperties[E] : never,
): void {
	capture(event, properties ?? undefined);
}
