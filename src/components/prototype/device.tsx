import type * as React from "react";

import { cn } from "#/lib/utils.ts";

/**
 * The device a frame is drawn inside, when the frame is a native app.
 *
 * A viewport on this board is a width and a height, and for the web that is the
 * whole truth: a browser hands the page every pixel it has. A native app is
 * given less than it is shown. The status bar takes 59 px off the top of an
 * iPhone and the home indicator 34 off the bottom, and what is under them is
 * visible without being usable — a heading that lands there is legible in a
 * screenshot and unreachable with a thumb.
 *
 * So a native frame drawn as a bare 393 × 852 rectangle shows a screen that
 * does not exist, and it shows it flattering: every layout has 93 px more room
 * than it will have. That is the one thing this file exists to stop, and it is
 * why the chrome is not decoration. **The bars are here because they take
 * space**, not because they make the board look like a phone.
 *
 * Which is also the rule for what they contain. The time is drawn because a
 * status bar with nothing in it reads as a rendering bug; the Dynamic Island is
 * drawn because it is a hole in the display that content has to route around.
 * Nothing else is — no battery, no signal, no carrier. None of those changes a
 * layout decision, and each one is a pixel somebody would end up maintaining.
 *
 * `docs/mobile.md` argues the surface this belongs to. `docs/design-tooling.md`
 * covers the board it is drawn on.
 */

/**
 * Which chrome, and it is the only thing the app declares.
 *
 * The insets are a fact about the platform rather than a choice about the
 * product, so they are the kernel's and they are below. An app that framed its
 * own numbers here would be free to give itself the extra 40 px, which is the
 * mistake the frame exists to prevent.
 */
export type ChromeName = "ios" | "android";

type Chrome = {
	/** What the platform keeps, and the screen never gets. */
	insets: { top: number; bottom: number };
	/** The display's own corner radius, in the frame's pixels. */
	radius: number;
	/** iOS carries a hole in the display. Android does not. */
	island: boolean;
	/** The bar at the foot: iOS is wide and thin, Android's is wider still. */
	handle: { width: number; height: number } | null;
};

const CHROME: Record<ChromeName, Chrome> = {
	/**
	 * iPhone 15 and 16, at 393 × 852. The insets are the ones
	 * `useSafeAreaInsets()` returns on those devices, which is what the app will
	 * actually be laid out against.
	 */
	ios: {
		insets: { top: 59, bottom: 34 },
		radius: 48,
		island: true,
		handle: { width: 140, height: 5 },
	},
	/**
	 * Pixel-class Android, at 412 × 915, edge to edge — which is not optional
	 * since Android 15, where an app is drawn under both system bars whether it
	 * asked to be or not.
	 */
	android: {
		insets: { top: 24, bottom: 24 },
		radius: 28,
		island: false,
		handle: { width: 108, height: 4 },
	},
};

/** The insets a viewport takes off its screen, for anything measuring a layout. */
export function insetsOf(chrome: ChromeName | undefined) {
	return chrome ? CHROME[chrome].insets : { top: 0, bottom: 0 };
}

/**
 * The box a frame is rendered in, chrome or none.
 *
 * Every frame goes through here, including the web ones. A component that only
 * wrapped the native case would leave two places deciding what a frame's box
 * looks like, and the second one would be a `className` on a div in the board.
 *
 * The screen is handed the insets as `--safe-top` and `--safe-bottom` rather
 * than being padded from out here, and that is the load-bearing choice: padding
 * applied by the frame would push everything down uniformly, including the
 * things that are meant to run under the status bar — a cover image, a map, a
 * gradient. `Shell` reads the two variables and honours them where the product
 * decides, which is the same arrangement the real app has with
 * `useSafeAreaInsets()`.
 *
 * In a browser the variables are unset and `Shell` falls back to
 * `env(safe-area-inset-*)`, which is 0 in ordinary Safari and correct in a
 * standalone PWA. So the same screen is laid out by the same rule in all three
 * places, and only the source of the numbers differs.
 */
export function Device({
	chrome,
	height,
	className,
	children,
	...props
}: {
	chrome?: ChromeName;
	height: number;
	children: React.ReactNode;
} & React.ComponentProps<"div">) {
	const device = chrome ? CHROME[chrome] : null;

	return (
		<div
			className={cn(
				"relative overflow-hidden bg-background shadow-overlay",
				!device && "rounded-lg",
				className,
			)}
			style={{
				height,
				...(device
					? {
							borderRadius: device.radius,
							"--safe-top": `${device.insets.top}px`,
							"--safe-bottom": `${device.insets.bottom}px`,
						}
					: {}),
			}}
			{...props}
		>
			{children}

			{device && <StatusBar device={device} />}
			{device?.handle && <Handle device={device} />}
		</div>
	);
}

/**
 * The top inset, drawn.
 *
 * Absolutely positioned over the screen rather than laid out above it, because
 * that is where it is: the app renders the full height and the platform paints
 * this on top. A screen that puts a colour under the bar should show the colour
 * under the bar here too, and it does.
 *
 * 9:41 is Apple's own, and using it is the point rather than a joke — it reads
 * as a device frame at a glance, which is exactly what a fixture in this
 * position has to do. A real clock would be a live value on a board that mounts
 * client-side to avoid exactly that, and yesterday's date would read as content.
 */
function StatusBar({ device }: { device: Chrome }) {
	return (
		<div
			aria-hidden
			className="pointer-events-none absolute inset-x-0 top-0 z-50 flex items-center justify-center"
			style={{ height: device.insets.top }}
		>
			{device.island ? (
				/*
				 * Black, in both themes, and it is not a token missing. This is not a
				 * surface in the direction's scale — it is the part of the panel that
				 * does not emit light, and it stays black under a light theme for the
				 * same reason the frame's corners stay round.
				 */
				<div
					className="rounded-full bg-black"
					style={{ width: 125, height: 36 }}
				/>
			) : null}

			<span
				data-numeric
				className="absolute font-semibold text-[15px] text-foreground leading-none"
				style={{ left: device.island ? 33 : 20, top: device.island ? 21 : 5 }}
			>
				9:41
			</span>
		</div>
	);
}

/** The bottom inset, drawn. The gesture bar, and nothing else lives down there. */
function Handle({ device }: { device: Chrome }) {
	if (!device.handle) return null;
	return (
		<div
			aria-hidden
			className="pointer-events-none absolute z-50 inset-x-0 bottom-0 flex items-center justify-center"
			style={{ height: device.insets.bottom }}
		>
			<div
				className="rounded-full bg-foreground/70"
				style={{ width: device.handle.width, height: device.handle.height }}
			/>
		</div>
	);
}
