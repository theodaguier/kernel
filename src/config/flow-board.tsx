import {
	type BoardVersion,
	type Column,
	type Flow,
	Screen,
	type Viewport,
} from "#/components/prototype/board.tsx";
import { HomeView } from "#/components/screens/home.tsx";

/**
 * What is on the flow board, and what leads to what.
 *
 * The placement, the connector routing, the two viewports and the canvas are the
 * kernel's and live in `src/components/prototype/board.tsx`. What is written
 * here is the product's: which screens exist, which of their states are worth
 * looking at, and which transitions `docs/userflow.md` describes.
 *
 * **The states are not invented here.** They are the ones `docs/ux.md` already
 * names, so the document and the board read each other. A state on the board
 * that the document does not name means one of the two is wrong, and finding out
 * which is the whole value of keeping them in step.
 *
 * **The renderers are the product's real views, fed frozen data** — never a
 * parallel set of mockups. That is what keeps the board honest: it shows the
 * product, and it stops compiling the day a view's props change.
 *
 * Fixtures belong beside them, typed against whatever `convex/rules/` says a
 * value is, so a renamed field breaks the build instead of quietly showing
 * yesterday's product. Keep them dull: a fixture that looks designed ends up
 * read as a design decision.
 */

/**
 * The sizes the board frames at, one per case this product's layout has.
 *
 * `docs/layout.md` is what decides how many there are, and this list mirrors it.
 * With no breakpoint there is one entry; with a breakpoint there are two, one on
 * either side of it. A frame size that documents nothing costs a whole column of
 * the board to look at, so the bar for a third is that the layout genuinely has
 * a third case — not that somebody owns a third device.
 *
 * 375 × 812 and 1440 × 900 are the usual pair: a phone, and a desktop window
 * wide enough that a capped column leaves visible emptiness around it. That
 * emptiness is a design decision, which is the reason for showing it at all.
 *
 * The placement engine reads this and derives `ViewportName` from its keys, so
 * adding a case here adds it to the settings menu and to the layouts without
 * anything downstream knowing how many there are. **The first entry is the
 * default**, the one `?v=` is absent for, so reordering this object changes what
 * a bare `/prototype` link opens.
 *
 * `app` is the native surface, and it is the one entry with a `chrome`. What
 * that buys is the 93 px an iPhone keeps for itself: the status bar takes 59 off
 * the top and the home indicator 34 off the bottom, and a screen judged without
 * them is judged with room it will not have. `src/components/prototype/device.tsx`
 * owns those numbers — this file names the platform and never the insets.
 *
 * **Delete it if the answer is settled as no.** `docs/mobile.md` is where that
 * gets decided, and it is a decision rather than a default: a native frame kept
 * on a board for a product that will never have an app is a column of screens
 * nobody is judging anything against.
 */
export const VIEWPORTS = {
	mobile: { label: "Mobile", width: 375, height: 812 },
	desktop: { label: "Desktop", width: 1440, height: 900 },
	app: { label: "App", width: 393, height: 852, chrome: "ios" },
} as const satisfies Record<string, Viewport>;

/**
 * The first version's columns.
 *
 * Named after the version's id rather than after its name: the id is what URLs
 * carry and what nothing may rename, while the name is the `label` below and
 * exists to be rewritten. A second version declares `V2_COLUMNS` beside this one.
 *
 * A group is a column. Past four rows it wraps into a sub-column of its own,
 * which is not cosmetic — without the wrap, one group of seven sets the height
 * of the whole board and "fit to screen" opens at 13 percent.
 *
 * Each screen is `{ id, title, render }`. The usual shape, once there is
 * something to show:
 *
 *   {
 *     id: "home-empty",
 *     title: "Home, nothing yet",
 *     render: () => (
 *       <Screen gap="gap-8" bare>
 *         <HomeView name="App" />
 *       </Screen>
 *     ),
 *   }
 *
 * Spreading a set of default props through a small `home()` helper is worth it
 * as soon as there are three states of one screen: a frame then declares only
 * what it changes, which is the only way a board of thirty frames stays
 * readable.
 */
const V1_COLUMNS: Column[] = [
	{
		group: "Arrival",
		screens: [
			{
				id: "home",
				title: "Home",
				render: () => (
					<Screen gap="gap-8" bare>
						<HomeView name="App" />
					</Screen>
				),
			},
		],
	},
];

/**
 * The transitions, `{ from, to, label }`, using the frame ids above.
 *
 * Only the ones `docs/userflow.md` describes. An unknown id draws nothing rather
 * than throwing, so a frame renamed without its flows leaves a board that still
 * renders and a connector that visibly went missing.
 */
const V1_FLOWS: Flow[] = [];

/**
 * The registry, and it exists before its second entry deliberately.
 *
 * Adding a version is adding an entry here: a fresh id, a name, and its own
 * columns rendering whatever components that take needs. Nothing downstream
 * knows how many there are.
 *
 * The first entry is the default — the board `?m=` is absent for — so a bare
 * `/prototype` link never has to name a version, and reordering this array
 * changes which board that link opens.
 *
 * Keep frame ids identical between versions you want to compare, because `?f=`
 * survives the switch: comparing one screen across two takes then reduces to
 * flipping the selector.
 */
export const VERSIONS: BoardVersion[] = [
	{
		id: "v1",
		label: "Current direction",
		columns: V1_COLUMNS,
		flows: V1_FLOWS,
	},
];
