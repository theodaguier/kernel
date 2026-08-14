import {
	CaretRight,
	Fire,
	MusicNotes,
	SignOut,
} from "@phosphor-icons/react/ssr";

import { Demo, Doc, Narrow } from "#/components/design/demo.tsx";
import { Button } from "#/components/ui/button.tsx";
import {
	Card,
	CardAction,
	CardContent,
	CardDescription,
	CardFooter,
	CardHeader,
	CardTitle,
} from "#/components/ui/card.tsx";
import {
	Empty,
	EmptyContent,
	EmptyDescription,
	EmptyHeader,
	EmptyMedia,
	EmptyTitle,
} from "#/components/ui/empty.tsx";
import {
	Item,
	ItemActions,
	ItemContent,
	ItemDescription,
	ItemGroup,
	ItemMedia,
	ItemSeparator,
	ItemTitle,
} from "#/components/ui/item.tsx";
import { ScrollArea, ScrollBar } from "#/components/ui/scroll-area.tsx";
import { Separator } from "#/components/ui/separator.tsx";
import { Skeleton } from "#/components/ui/skeleton.tsx";

export function CardDoc() {
	return (
		<Doc
			id="card"
			name="Card"
			usage={
				<>
					The two mode cards on the home screen, and the reveal block on the
					result screen. No border, no shadow: <code>--surface</code> already
					separates from <code>--background</code> in both themes, and a line
					would only add a second signal for the same information. Padding drops
					from 24 to 20 px, because the column's content is 400 px at most.
				</>
			}
		>
			<Demo title="Full composition" plain stack>
				<Narrow>
					<Card>
						<CardHeader>
							<CardTitle>The daily</CardTitle>
							<CardDescription>
								Today's track, the same for everyone. One game a day.
							</CardDescription>
						</CardHeader>
						<CardFooter>
							<Button>Play</Button>
							<Button variant="ghost">See the rules</Button>
						</CardFooter>
					</Card>
				</Narrow>
			</Demo>

			<Demo title="With CardAction" plain stack>
				<Narrow>
					<Card>
						<CardHeader>
							<CardTitle>Current streak</CardTitle>
							<CardDescription>It breaks if a day is missed.</CardDescription>
							<CardAction>
								<span
									className="font-medium text-[1.3125rem] tracking-tight"
									data-numeric
								>
									12
								</span>
							</CardAction>
						</CardHeader>
					</Card>
				</Narrow>
			</Demo>

			<Demo title="Content only" plain stack>
				<Narrow>
					<Card>
						<CardContent>
							<p className="text-[0.9375rem]">
								A card can have neither title nor footer. It stays a surface
								that groups.
							</p>
						</CardContent>
					</Card>
				</Narrow>
			</Demo>
		</Doc>
	);
}

export function ItemDoc() {
	return (
		<Doc
			id="item"
			name="Item"
			usage={
				<>
					The list row. This will carry the counters on the account screen and
					the entries of a history. The <code>outline</code> variant traded its
					line for a surface: it remains one extra step of separation, obtained
					through lightness.
				</>
			}
		>
			<Demo title="Variants" plain stack>
				<Narrow>
					<Item>
						<ItemContent>
							<ItemTitle>Default</ItemTitle>
							<ItemDescription>No surface of its own.</ItemDescription>
						</ItemContent>
					</Item>
					<Item variant="outline">
						<ItemContent>
							<ItemTitle>Outline</ItemTitle>
							<ItemDescription>Surface, no line.</ItemDescription>
						</ItemContent>
					</Item>
					<Item variant="muted">
						<ItemContent>
							<ItemTitle>Muted</ItemTitle>
							<ItemDescription>Muted surface.</ItemDescription>
						</ItemContent>
					</Item>
				</Narrow>
			</Demo>

			<Demo title="With media and actions" plain stack>
				<Narrow>
					<Item variant="outline">
						<ItemMedia>
							<Fire weight="fill" className="size-[15px]" />
						</ItemMedia>
						<ItemContent>
							<ItemTitle>Streak</ItemTitle>
							<ItemDescription>Since 26 July</ItemDescription>
						</ItemContent>
						<ItemActions>
							<span
								className="text-[0.875rem] text-muted-foreground"
								data-numeric
							>
								12 jours
							</span>
						</ItemActions>
					</Item>
					<Item variant="outline" asChild>
						<a href="#item">
							<ItemMedia>
								<MusicNotes weight="fill" className="size-[15px]" />
							</ItemMedia>
							<ItemContent>
								<ItemTitle>History</ItemTitle>
							</ItemContent>
							<ItemActions>
								<CaretRight
									weight="fill"
									className="size-[15px] text-muted-foreground"
								/>
							</ItemActions>
						</a>
					</Item>
				</Narrow>
			</Demo>

			<Demo title="Group" note="separated by an inner shadow" plain stack>
				<Narrow>
					<ItemGroup className="overflow-hidden rounded-lg bg-surface">
						<Item>
							<ItemContent>
								<ItemTitle>Games played</ItemTitle>
							</ItemContent>
							<ItemActions>
								<span
									className="text-[0.875rem] text-muted-foreground"
									data-numeric
								>
									148
								</span>
							</ItemActions>
						</Item>
						<ItemSeparator />
						<Item>
							<ItemContent>
								<ItemTitle>Found</ItemTitle>
							</ItemContent>
							<ItemActions>
								<span
									className="text-[0.875rem] text-muted-foreground"
									data-numeric
								>
									97
								</span>
							</ItemActions>
						</Item>
						<ItemSeparator />
						<Item>
							<ItemMedia>
								<SignOut weight="fill" className="size-[15px] text-danger" />
							</ItemMedia>
							<ItemContent>
								<ItemTitle className="text-danger">Sign out</ItemTitle>
							</ItemContent>
						</Item>
					</ItemGroup>
				</Narrow>
			</Demo>

			<Demo title="Size sm" plain stack>
				<Narrow>
					<Item variant="outline" size="sm">
						<ItemContent>
							<ItemTitle>Compact row</ItemTitle>
						</ItemContent>
					</Item>
				</Narrow>
			</Demo>
		</Doc>
	);
}

export function SeparatorDoc() {
	return (
		<Doc
			id="separator"
			name="Separator"
			usage={
				<>
					The exception that proves the rule. <code>--border</code> is{" "}
					<code>transparent</code> across the whole project, deliberately: it is
					the net that neutralises the borders of any unreviewed upstream
					component. This one uses <code>--separator</code> explicitly, and is
					only useful <b>between two groups</b>. Inside a panel, a row separates
					through an inner shadow, which avoids one DOM node per gap.
				</>
			}
		>
			<Demo title="Horizontal" plain stack>
				<Narrow>
					<div className="rounded-lg bg-surface p-5">
						<p className="text-[0.9375rem]">A block above</p>
						<Separator className="my-4" />
						<p className="text-[0.9375rem] text-muted-foreground">
							A block below
						</p>
					</div>
				</Narrow>
			</Demo>

			<Demo title="Vertical">
				<div className="flex h-9 items-center gap-4">
					<span className="text-[0.9375rem]">Daily</span>
					<Separator orientation="vertical" />
					<span className="text-[0.9375rem]">Training</span>
					<Separator orientation="vertical" />
					<span className="text-[0.9375rem]">Account</span>
				</div>
			</Demo>
		</Doc>
	);
}

export function SkeletonDoc() {
	return (
		<Doc
			id="skeleton"
			name="Skeleton"
			usage={
				<>
					The home screen's <code>loading</code> state, while we check whether
					the daily has already been played. <b>It does not pulse.</b> What
					bothers during a load is not the absence of motion, it is the content
					shifting on arrival — a skeleton set at the final height of what it
					replaces removes the jump, whereas a pulse only draws the eye to what
					is not there yet.
				</>
			}
		>
			<Demo title="Shapes" plain stack>
				<Narrow>
					<Skeleton className="h-[13px] w-2/5" />
					<Skeleton className="h-[13px] w-3/5" />
					<Skeleton className="h-[13px] w-[28%]" />
					<div className="flex items-center gap-4">
						<Skeleton className="size-[62px] rounded-md" />
						<Skeleton className="size-[42px] rounded-full" />
					</div>
				</Narrow>
			</Demo>

			<Demo
				title="Row template"
				note="at final heights, nothing will shift"
				plain
				stack
				footer={
					<>
						Corollary for callers: give an explicit height, the real content's.
						A skeleton without a height is useless.
					</>
				}
			>
				<Narrow>
					<div className="overflow-hidden rounded-lg bg-surface">
						{[40, 60, 28].map((w, i) => (
							<div
								key={w}
								className={`flex min-h-14 items-center px-5 py-4 ${
									i > 0 ? "shadow-[inset_0_1px_0_var(--separator)]" : ""
								}`}
							>
								<Skeleton className="h-[13px]" style={{ width: `${w}%` }} />
							</div>
						))}
					</div>
				</Narrow>
			</Demo>
		</Doc>
	);
}

export function EmptyDoc() {
	return (
		<Doc
			id="empty"
			name="Empty"
			usage={
				<>
					The game breakdown on the account screen, when no win has been
					recorded yet. It disappears at zero, the way the streak disappears at
					zero days — a "0" informs nobody and greets badly.
				</>
			}
		>
			<Demo title="With an icon and an action" plain stack>
				<Narrow>
					<Empty className="bg-surface">
						<EmptyHeader>
							<EmptyMedia variant="icon">
								<MusicNotes weight="fill" />
							</EmptyMedia>
							<EmptyTitle>No games yet</EmptyTitle>
							<EmptyDescription>
								Play a first game to see the breakdown.
							</EmptyDescription>
						</EmptyHeader>
						<EmptyContent>
							<Button>Play a training round</Button>
						</EmptyContent>
					</Empty>
				</Narrow>
			</Demo>

			<Demo title="Without an icon" plain stack>
				<Narrow>
					<Empty className="bg-surface">
						<EmptyHeader>
							<EmptyTitle>Nothing to show</EmptyTitle>
							<EmptyDescription>
								The history fills up with the first finished game.
							</EmptyDescription>
						</EmptyHeader>
					</Empty>
				</Narrow>
			</Demo>

			{/* The two alignments sit next to each other because the choice between
			    them is the only decision this primitive asks for, and it is not one
			    you can make from a single specimen: `start` looks unfinished until
			    you see it under the list it replaces, and `center` looks correct
			    until you see it holding a corner of a screen that has content above
			    it. */}
			<Demo
				title="Centred, for an empty state that is the whole screen"
				plain
				stack
			>
				<Narrow>
					<Empty align="center" className="min-h-64 bg-surface">
						<EmptyHeader>
							<EmptyMedia variant="icon">
								<MusicNotes weight="fill" />
							</EmptyMedia>
							<EmptyTitle>Nothing here yet</EmptyTitle>
							<EmptyDescription>
								There is nothing above this to line up with, so it sits in the
								middle of the room.
							</EmptyDescription>
						</EmptyHeader>
					</Empty>
				</Narrow>
			</Demo>
		</Doc>
	);
}

export function ScrollAreaDoc() {
	return (
		<Doc
			id="scroll-area"
			name="ScrollArea"
			usage={
				<>
					Nothing calls it yet. The suggestion list makes do with an{" "}
					<code>overflow-y-auto</code>, because it caps at eight entries. A
					styled bar is only worth it when the scroll is long.
				</>
			}
		>
			<Demo
				title="Vertical"
				note="type=always, so the bar can be judged"
				plain
				stack
				footer={
					<>
						By default Radix mounts the bar on <code>hover</code>: it does not
						exist in the DOM until the pointer enters, which is the right
						behaviour in a product but shows an empty area in a catalog. The
						thumb borrows <code>--track</code>, like an unspent step and the{" "}
						<code>Progress</code> track — each time the same information, the
						part not yet covered.
					</>
				}
			>
				{/* Padding goes on the CONTENT, never on the root. On the root it shrinks
				    the scroll viewport without ever scrolling with it: text gets sliced
				    flush against the edge, and the bar, positioned on the root, ends up
				    sitting in the margin, outside the card's radius. */}
				<Narrow>
					<ScrollArea
						type="always"
						className="h-48 overflow-hidden rounded-lg bg-surface"
					>
						<div className="flex flex-col gap-3 p-5 pr-8">
							{Array.from({ length: 14 }, (_, i) => `row-${i + 1}`).map(
								(k, i) => (
									<p key={k} className="text-[0.9375rem]">
										Row number {i + 1}
									</p>
								),
							)}
						</div>
					</ScrollArea>
				</Narrow>
			</Demo>

			<Demo title="Horizontal" note="type=always" plain stack>
				<Narrow>
					<ScrollArea
						type="always"
						className="overflow-hidden rounded-lg bg-surface"
					>
						<div className="flex gap-3 p-5 pb-8">
							{Array.from({ length: 10 }, (_, i) => `pochette-${i + 1}`).map(
								(k) => (
									<div
										key={k}
										className="size-[62px] shrink-0 rounded-md bg-surface-raised outline outline-img-outline -outline-offset-1"
									/>
								),
							)}
						</div>
						<ScrollBar orientation="horizontal" />
					</ScrollArea>
				</Narrow>
			</Demo>
		</Doc>
	);
}

export function SidebarDoc() {
	return (
		<Doc
			id="sidebar"
			name="Sidebar"
			usage={
				<>
					Installed, but <b>no product screen has one</b> while the layout is a
					448 px column. The only possible demo is the one filing this page, on
					the left of the screen, and mounting a second one here would suggest a
					side navigation that does not exist.
				</>
			}
		>
			<Demo
				title="It is on the left"
				plain
				stack
				footer={
					<>
						It deliberately keeps the monospace register of the annotation
						layer. This is scaffolding, and scaffolding must be recognisable at
						first glance: what you judge sits inside the preview areas, never
						around them.
					</>
				}
			/>
		</Doc>
	);
}
