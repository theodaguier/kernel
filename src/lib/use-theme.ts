import * as React from "react";
import { APP } from "#/app.config";

/**
 * The theme, held by an attribute on `<html>`.
 *
 * Three possible settings, two renderings. `system` is not a third theme: it is
 * the absence of a choice, delegating to `prefers-color-scheme`. That is why the
 * settings component carries two switches rather than three buttons — dark theme
 * on one side, follow the system on the other, the second disabling the first.
 *
 * The write happens on `document.documentElement` and not in rendered React
 * state: the theme is a property of the whole document, not of a subtree. The
 * only state kept here is the one driving the settings UI.
 *
 * Dark is the default and carries no attribute. A player who has set nothing
 * therefore receives the product's theme from the first byte of HTML, without
 * waiting for the script — which is what avoids the white flash for the
 * majority.
 */
export type ThemeSetting = "dark" | "light" | "system";
export type ResolvedTheme = "dark" | "light";

const STORAGE_KEY = APP.storageKey("theme");

function systemTheme(): ResolvedTheme {
	if (typeof window === "undefined") return "dark";
	return window.matchMedia("(prefers-color-scheme: light)").matches
		? "light"
		: "dark";
}

function readSetting(): ThemeSetting {
	if (typeof window === "undefined") return "dark";
	const stored = window.localStorage.getItem(STORAGE_KEY);
	return stored === "light" || stored === "system" || stored === "dark"
		? stored
		: "dark";
}

function apply(resolved: ResolvedTheme) {
	const root = document.documentElement;
	if (resolved === "light") {
		root.setAttribute("data-theme", "light");
	} else {
		root.removeAttribute("data-theme");
	}
}

/**
 * The script to inline in `<head>`, before any render.
 *
 * Without it, a player who chose light sees a dark frame for as long as React
 * takes to hydrate. It is written as a single expression with no dependency so it
 * fits in a `<script>` tag and runs before paint.
 */
export const THEME_BOOTSTRAP = `(function(){try{var s=localStorage.getItem(${JSON.stringify(
	STORAGE_KEY,
)});var l=s==="light"||(s==="system"&&matchMedia("(prefers-color-scheme: light)").matches);if(l)document.documentElement.setAttribute("data-theme","light")}catch(e){}})()`;

export function useTheme() {
	const [setting, setSettingState] = React.useState<ThemeSetting>("dark");
	const [resolved, setResolved] = React.useState<ResolvedTheme>("dark");

	// The first server render does not know the setting. We read it after mount,
	// and the inline script has already set the attribute meanwhile: nothing
	// flickers.
	React.useEffect(() => {
		const initial = readSetting();
		setSettingState(initial);
		setResolved(initial === "system" ? systemTheme() : initial);
	}, []);

	// In `system` mode the theme must follow the OS during the session, not only
	// at load time.
	React.useEffect(() => {
		if (setting !== "system") return;
		const query = window.matchMedia("(prefers-color-scheme: light)");
		const onChange = () => {
			const next = systemTheme();
			setResolved(next);
			apply(next);
		};
		query.addEventListener("change", onChange);
		return () => query.removeEventListener("change", onChange);
	}, [setting]);

	const setSetting = React.useCallback((next: ThemeSetting) => {
		const next_resolved = next === "system" ? systemTheme() : next;
		window.localStorage.setItem(STORAGE_KEY, next);
		setSettingState(next);
		setResolved(next_resolved);
		apply(next_resolved);
	}, []);

	return { setting, resolved, setSetting };
}
