/**
 * The reader's Convex token, for calls that do not go through the Convex client —
 * in practice the only one: the audio endpoint.
 *
 * It is fetched from `/api/auth/convex/token`, same-origin, so the session cookie
 * is enough and nothing needs storing on the client.
 *
 * Cached in memory because such a call can repeat many times in a session, and one token
 * request per listen would be waste. Invalidated as soon as a call refuses it —
 * the only way to know it has expired.
 */

let cached: string | null = null;
let inFlight: Promise<string | null> | null = null;

async function request(): Promise<string | null> {
	try {
		const res = await fetch("/api/auth/convex/token");
		if (!res.ok) return null;
		const body = (await res.json()) as { token?: string };
		return body.token ?? null;
	} catch {
		return null;
	}
}

export async function getConvexToken(): Promise<string | null> {
	if (cached) return cached;
	// Two tiers requested back to back must not trigger two concurrent token
	// requests.
	if (!inFlight) {
		inFlight = request().then((token) => {
			cached = token;
			inFlight = null;
			return token;
		});
	}
	return inFlight;
}

export function clearConvexToken(): void {
	cached = null;
}
