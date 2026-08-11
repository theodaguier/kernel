import { WarningCircle } from "@phosphor-icons/react/ssr";
import { toast } from "sonner";

import { Demo, Doc, Narrow } from "#/components/design/demo.tsx";
import { Alert, AlertDescription, AlertTitle } from "#/components/ui/alert.tsx";
import {
	Avatar,
	AvatarFallback,
	AvatarImage,
} from "#/components/ui/avatar.tsx";
import { Button } from "#/components/ui/button.tsx";
import { Progress } from "#/components/ui/progress.tsx";
import { Spinner } from "#/components/ui/spinner.tsx";
import {
	Tabs,
	TabsContent,
	TabsList,
	TabsTrigger,
} from "#/components/ui/tabs.tsx";

export function AlertDoc() {
	return (
		<Doc
			id="alert"
			name="Alert"
			usage={
				<>
					The audio error on the game screen, which must state in full{" "}
					<b>that no attempt was spent</b> — say it, do not leave it to be
					guessed. Sits on <code>--surface-raised</code>: it is a block nested
					in a card, so it recesses relative to it.
				</>
			}
		>
			<Demo
				title="Variants"
				plain
				stack
				footer={
					<>
						The destructive variant colours the title only, and the icon doubles
						the signal: <b>no state is carried by colour alone</b>. In
						greyscale, the meaning must still read.
					</>
				}
			>
				<Narrow>
					<Alert>
						<AlertTitle>The daily ends at midnight</AlertTitle>
						<AlertDescription>
							Paris time. The track changes at that moment.
						</AlertDescription>
					</Alert>
					<Alert variant="destructive">
						<WarningCircle weight="fill" />
						<AlertTitle>The snippet could not be loaded</AlertTitle>
						<AlertDescription>
							No attempt was spent. Try listening again.
						</AlertDescription>
					</Alert>
				</Narrow>
			</Demo>

			<Demo title="Title only" plain stack>
				<Narrow>
					<Alert>
						<AlertTitle>Game saved</AlertTitle>
					</Alert>
				</Narrow>
			</Demo>
		</Doc>
	);
}

export function AvatarDoc() {
	return (
		<Doc
			id="avatar"
			name="Avatar"
			usage={
				<>
					The header of the account screen. The outline is not decorative:
					without it a dark photo melts into the card in dark theme and a light
					photo vanishes in light. It is pure black or white, never a tinted
					neutral, which would pick up the background colour and read as a
					smudge.
				</>
			}
		>
			<Demo title="Sizes" note="monogram fallback">
				<Avatar size="sm">
					<AvatarFallback>A</AvatarFallback>
				</Avatar>
				<Avatar>
					<AvatarFallback>TD</AvatarFallback>
				</Avatar>
				<Avatar size="lg">
					<AvatarFallback>MC</AvatarFallback>
				</Avatar>
			</Demo>

			<Demo
				title="With an image"
				note="the URL is invalid, the fallback takes over"
				footer={
					<>
						A monogram and never a generic silhouette: we know the player's
						name, and an "unknown user" icon would say otherwise.
					</>
				}
			>
				<Avatar>
					<AvatarImage src="/avatar-missing.png" alt="" />
					<AvatarFallback>TD</AvatarFallback>
				</Avatar>
			</Demo>
		</Doc>
	);
}

export function ProgressDoc() {
	return (
		<Doc
			id="progress"
			name="Progress"
			usage={
				<>
					Nothing calls it. Playback progress runs through the play button's
					ring, and progress through the game through the tier bar, whose
					segments are <b>proportional to the durations</b> — this bar cannot do
					that. It stays for a statistics breakdown.
				</>
			}
		>
			<Demo
				title="Values"
				plain
				stack
				footer={
					<>
						The track borrows <code>--track</code>, the same token as a locked
						tier: it is the same information, the part that remains.
					</>
				}
			>
				<Narrow>
					<Progress value={0} />
					<Progress value={40} />
					<Progress value={100} />
				</Narrow>
			</Demo>
		</Doc>
	);
}

export function SpinnerDoc() {
	return (
		<Doc
			id="spinner"
			name="Spinner"
			usage={
				<>
					Use sparingly. <code>docs/ux.md</code> is explicit about the play
					button: while loading it stays disabled{" "}
					<b>with no indicator that shifts anything</b>, keeping its size and
					position. A spinner belongs elsewhere, next to a label whose width
					does not move.
				</>
			}
		>
			<Demo title="Sizes">
				<Spinner />
				<Spinner className="size-5" />
				<Spinner className="size-8" />
			</Demo>

			<Demo title="Next to a label">
				<span className="flex items-center gap-3 text-[0.84375rem] text-muted-foreground">
					<Spinner />
					Checking today's game
				</span>
			</Demo>

			<Demo title="Inside a button" note="disabled, no isLoading prop">
				<Button disabled>
					<Spinner />
					Sending
				</Button>
			</Demo>
		</Doc>
	);
}

export function SonnerDoc() {
	return (
		<Doc
			id="sonner"
			name="Sonner"
			usage={
				<>
					Nothing calls it yet. The "copied" feedback on the result screen can
					make do with a label change on the button, which needs no floating
					layer. The component reads the theme through <code>useTheme</code>,
					never <code>next-themes</code>: one source of truth for the theme
					state.
				</>
			}
		>
			<Demo title="The five types">
				<Button
					variant="secondary"
					size="sm"
					onClick={() => toast.success("Result copied")}
				>
					Success
				</Button>
				<Button
					variant="secondary"
					size="sm"
					onClick={() => toast.info("The track changes at midnight")}
				>
					Info
				</Button>
				<Button
					variant="secondary"
					size="sm"
					onClick={() => toast.warning("Unstable connection")}
				>
					Warning
				</Button>
				<Button
					variant="secondary"
					size="sm"
					onClick={() => toast.error("The snippet could not be loaded")}
				>
					Error
				</Button>
				<Button
					variant="secondary"
					size="sm"
					onClick={() => toast.loading("Loading the snippet")}
				>
					Loading
				</Button>
			</Demo>

			<Demo title="With an action">
				<Button
					variant="secondary"
					size="sm"
					onClick={() =>
						toast("Game abandoned", {
							description: "A training round can be started again right away.",
							action: { label: "Play again", onClick: () => {} },
						})
					}
				>
					Open
				</Button>
			</Demo>
		</Doc>
	);
}

export function TabsDoc() {
	return (
		<Doc
			id="tabs"
			name="Tabs"
			usage={
				<>
					Nothing calls them, and there is a deeper reason: on the game screen,{" "}
					<b>everything must fit in a single route with no remount</b>. Tabs
					that destroy and rebuild their content would stop a transition from
					playing. They remain usable on a static screen.
				</>
			}
		>
			<Demo title="Default variant" plain stack>
				<Narrow>
					<Tabs defaultValue="daily">
						<TabsList>
							<TabsTrigger value="daily">Daily</TabsTrigger>
							<TabsTrigger value="training">Training</TabsTrigger>
						</TabsList>
						<TabsContent value="daily" className="pt-4 text-[0.9375rem]">
							One game a day, the same for everyone.
						</TabsContent>
						<TabsContent value="training" className="pt-4 text-[0.9375rem]">
							As many games as you like, no account needed.
						</TabsContent>
					</Tabs>
				</Narrow>
			</Demo>

			<Demo title="Line variant" plain stack>
				<Narrow>
					<Tabs defaultValue="stats">
						<TabsList variant="line">
							<TabsTrigger value="stats">Statistics</TabsTrigger>
							<TabsTrigger value="history">History</TabsTrigger>
							<TabsTrigger value="perf" disabled>
								Disabled
							</TabsTrigger>
						</TabsList>
						<TabsContent value="stats" className="pt-4 text-[0.9375rem]">
							148 games, 97 found.
						</TabsContent>
						<TabsContent value="history" className="pt-4 text-[0.9375rem]">
							The last twenty games.
						</TabsContent>
					</Tabs>
				</Narrow>
			</Demo>
		</Doc>
	);
}
