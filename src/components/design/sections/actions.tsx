import { CaretRight, Fire, Play } from "@phosphor-icons/react/ssr";

import { Demo, Doc, Narrow } from "#/components/design/demo.tsx";
import { Plane } from "#/components/design/sections/foundations.tsx";
import { Badge } from "#/components/ui/badge.tsx";
import { Button } from "#/components/ui/button.tsx";
import { Toggle } from "#/components/ui/toggle.tsx";
import { ToggleGroup, ToggleGroupItem } from "#/components/ui/toggle-group.tsx";

export function ButtonDoc() {
	return (
		<Doc
			id="button"
			name="Button"
			usage={
				<>
					Every action in the product. A pill, full width inside a card. The
					upstream <code>outline</code> and <code>link</code> variants were
					dropped: the first has no border left to draw, the second is an
					underline the direction never uses. <b>One white pill per screen</b>,
					and it always goes to what the reader can do right now.
				</>
			}
		>
			<Demo title="Variants" stack>
				<Narrow>
					<Button>Play the daily</Button>
					<Button variant="secondary">Play a training round</Button>
					<Button variant="ghost">Back to home</Button>
				</Narrow>
			</Demo>

			<Demo
				plain
				title="Glass"
				note="over the flow board's plane"
				footer={
					<>
						Translucent, for a control floating over content that MOVES under
						it. <code>glass</code> takes the surface tone, for a control alone
						on the canvas; <code>glass-control</code> takes the control tone,
						for one inside a floating group where a glass surface already
						establishes the layer. Both exist for the flow board's chrome and
						nothing in the product uses them — see <b>Glass</b> in the
						foundations. On a still background prefer <code>secondary</code>:
						the blur has nothing to average and the translucency only lowers
						contrast.
					</>
				}
			>
				<Plane>
					<Button variant="secondary" size="sm">
						Opaque
					</Button>
					<Button variant="glass" size="sm">
						glass
					</Button>
					<Button variant="glass-control" size="sm">
						glass-control
					</Button>
				</Plane>
			</Demo>

			<Demo title="Sizes">
				<Button>Default</Button>
				<Button size="sm">Small</Button>
				<Button size="icon" aria-label="Next">
					<CaretRight weight="fill" className="size-[15px]" />
				</Button>
				<Button size="icon-sm" variant="secondary" aria-label="Previous">
					<CaretRight weight="fill" className="size-[13px] rotate-180" />
				</Button>
			</Demo>

			<Demo title="With an icon">
				<Button>
					<Play weight="fill" className="size-[15px]" />
					Listen
				</Button>
				<Button variant="secondary">
					Continue
					<CaretRight weight="fill" className="size-[15px]" />
				</Button>
			</Demo>

			<Demo title="Disabled" note="the resting state of Submit" stack>
				<Narrow>
					<div className="flex gap-3">
						<Button variant="secondary" className="flex-1">
							Skip
						</Button>
						<Button disabled className="flex-1">
							Submit
						</Button>
					</div>
					<Button variant="secondary" disabled>
						Secondary, disabled
					</Button>
					<Button variant="ghost" disabled>
						Ghost, disabled
					</Button>
				</Narrow>
			</Demo>

			<Demo
				title="Destructive"
				note="the trigger, then the confirmation"
				footer={
					<>
						Two variants, and the difference is whether the action is about to
						happen or merely being reached for. <code>ghost-destructive</code>{" "}
						is a red label on a neutral ground — the trigger, the thing a
						destructive verb looks like in a list or as a trailing control.
						<code>destructive</code> is a filled red pill — the confirmation it
						opens, where the colour is the last warning before the action lands.
						A destructive verb that goes straight through with no confirmation
						takes <code>destructive</code>; one that opens one takes{" "}
						<code>ghost-destructive</code>.
					</>
				}
			>
				<Narrow>
					<Button variant="ghost-destructive">Remove</Button>
					<Button variant="destructive">Remove them</Button>
				</Narrow>
			</Demo>

			<Demo title="As a link" note="asChild, semantics follow the use">
				<Button asChild>
					<a href="#button">A link that looks like a button</a>
				</Button>
				<Button variant="ghost" asChild>
					<a href="#button">And a quiet one</a>
				</Button>
			</Demo>
		</Doc>
	);
}

export function BadgeDoc() {
	return (
		<Doc
			id="badge"
			name="Badge"
			usage={
				<>
					Nothing calls it yet. It will mark a game state inside a list.{" "}
					<code>outline</code> traded its border for a surface, and{" "}
					<code>destructive</code> is a red label on a neutral background rather
					than a red slab: losing stays neutral in this product.
				</>
			}
		>
			<Demo title="Variants">
				<Badge>Found</Badge>
				<Badge variant="secondary">Training</Badge>
				<Badge variant="outline">Not played</Badge>
				<Badge variant="ghost">Quiet</Badge>
				<Badge variant="destructive">Lost</Badge>
				<Badge variant="link">Link</Badge>
			</Demo>

			<Demo title="With an icon">
				<Badge variant="secondary">
					<Fire weight="fill" />
					12 days
				</Badge>
				<Badge>
					<Play weight="fill" />
					In progress
				</Badge>
			</Demo>

			<Demo title="As a link">
				<Badge asChild>
					<a href="#badge">Clickable</a>
				</Badge>
			</Demo>
		</Doc>
	);
}

export function ToggleDoc() {
	return (
		<Doc
			id="toggle"
			name="Toggle and ToggleGroup"
			usage={
				<>
					Nothing calls them yet. A group would filter a game history by
					outcome. <code>ToggleGroup</code> is the right call as soon as there
					are two to seven exclusive options: a loop of buttons with a hand-held
					active state loses the group semantics and the arrow-key navigation.
				</>
			}
		>
			<Demo title="Group, single choice" stack>
				<ToggleGroup type="single" defaultValue="all">
					<ToggleGroupItem value="all">All</ToggleGroupItem>
					<ToggleGroupItem value="found">Found</ToggleGroupItem>
					<ToggleGroupItem value="missed">Missed</ToggleGroupItem>
				</ToggleGroup>
			</Demo>

			<Demo title="Group, multiple choice" stack>
				<ToggleGroup type="multiple" defaultValue={["daily"]}>
					<ToggleGroupItem value="daily">Daily</ToggleGroupItem>
					<ToggleGroupItem value="training">Training</ToggleGroupItem>
				</ToggleGroup>
			</Demo>

			<Demo title="Toggle alone, variants and sizes">
				<Toggle>Default</Toggle>
				<Toggle variant="outline">Outline</Toggle>
				<Toggle size="sm">Small</Toggle>
				<Toggle size="lg">Large</Toggle>
				<Toggle disabled>Disabled</Toggle>
			</Demo>
		</Doc>
	);
}
