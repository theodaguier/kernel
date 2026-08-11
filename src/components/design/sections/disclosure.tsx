import { Gear, SignOut, User } from "@phosphor-icons/react/ssr";
import * as React from "react";

import { Demo, Doc, Narrow } from "#/components/design/demo.tsx";
import {
	Accordion,
	AccordionContent,
	AccordionItem,
	AccordionTrigger,
} from "#/components/ui/accordion.tsx";
import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
	AlertDialogTrigger,
} from "#/components/ui/alert-dialog.tsx";
import { Button } from "#/components/ui/button.tsx";
import {
	Collapsible,
	CollapsibleContent,
	CollapsibleTrigger,
} from "#/components/ui/collapsible.tsx";
import {
	ContextMenu,
	ContextMenuContent,
	ContextMenuItem,
	ContextMenuSeparator,
	ContextMenuTrigger,
} from "#/components/ui/context-menu.tsx";
import {
	Drawer,
	DrawerContent,
	DrawerDescription,
	DrawerFooter,
	DrawerHeader,
	DrawerTitle,
	DrawerTrigger,
} from "#/components/ui/drawer.tsx";
import {
	HoverCard,
	HoverCardContent,
	HoverCardTrigger,
} from "#/components/ui/hover-card.tsx";
import {
	Menubar,
	MenubarContent,
	MenubarItem,
	MenubarMenu,
	MenubarSeparator,
	MenubarTrigger,
} from "#/components/ui/menubar.tsx";
import {
	NavigationMenu,
	NavigationMenuContent,
	NavigationMenuItem,
	NavigationMenuLink,
	NavigationMenuList,
	NavigationMenuTrigger,
} from "#/components/ui/navigation-menu.tsx";

export function AccordionDoc() {
	return (
		<Doc
			id="accordion"
			name="Accordion"
			usage={
				<>
					Nothing calls it yet. A rules page would use one. Careful on the game
					screen though: an accordion destroys its content on close, and{" "}
					<code>docs/guidelines.md</code> forbids any remount there.
				</>
			}
		>
			<Demo title="One panel open" plain stack>
				<Narrow>
					<Accordion type="single" collapsible defaultValue="r1">
						<AccordionItem value="r1">
							<AccordionTrigger>How the daily is played</AccordionTrigger>
							<AccordionContent>
								One track a day, the same for everyone, six attempts. The
								snippet grows longer with every skip or wrong guess.
							</AccordionContent>
						</AccordionItem>
						<AccordionItem value="r2">
							<AccordionTrigger>Why only one game</AccordionTrigger>
							<AccordionContent>
								Because the constraint is the game. Training, by contrast, is
								unlimited.
							</AccordionContent>
						</AccordionItem>
					</Accordion>
				</Narrow>
			</Demo>

			<Demo title="Several panels" plain stack>
				<Narrow>
					<Accordion type="multiple" defaultValue={["m1"]}>
						<AccordionItem value="m1">
							<AccordionTrigger>First</AccordionTrigger>
							<AccordionContent>Open by default.</AccordionContent>
						</AccordionItem>
						<AccordionItem value="m2">
							<AccordionTrigger>Second</AccordionTrigger>
							<AccordionContent>Independent of the first.</AccordionContent>
						</AccordionItem>
					</Accordion>
				</Narrow>
			</Demo>
		</Doc>
	);
}

export function CollapsibleDoc() {
	const [open, setOpen] = React.useState(false);

	return (
		<Doc
			id="collapsible"
			name="Collapsible"
			usage={
				<>
					The bare brick behind <code>Accordion</code>, without the group
					handling. Useful for a single area that folds away, such as the detail
					of a finished game.
				</>
			}
		>
			<Demo title="Open and closed" plain stack>
				<Narrow>
					<Collapsible open={open} onOpenChange={setOpen}>
						<CollapsibleTrigger asChild>
							<Button variant="secondary">
								{open ? "Hide the detail" : "Show the detail"}
							</Button>
						</CollapsibleTrigger>
						<CollapsibleContent className="pt-3 text-[0.9375rem] text-muted-foreground">
							Found on the fourth listen, after one skip and two wrong guesses.
						</CollapsibleContent>
					</Collapsible>
				</Narrow>
			</Demo>
		</Doc>
	);
}

export function AlertDialogDoc() {
	return (
		<Doc
			id="alert-dialog"
			name="AlertDialog"
			usage={
				<>
					The blocking confirmation, to be told apart from <code>Dialog</code>:
					you do not leave it by clicking beside it, only through an explicit
					choice. The one plausible case here is abandoning a training round in
					progress.
				</>
			}
		>
			<Demo title="Confirmation">
				<AlertDialog>
					<AlertDialogTrigger asChild>
						<Button variant="secondary">Abandon the game</Button>
					</AlertDialogTrigger>
					<AlertDialogContent>
						<AlertDialogHeader>
							<AlertDialogTitle>Abandon the game</AlertDialogTitle>
							<AlertDialogDescription>
								The game in progress will be lost. A training round can be
								started again right away.
							</AlertDialogDescription>
						</AlertDialogHeader>
						<AlertDialogFooter>
							<AlertDialogCancel>Keep playing</AlertDialogCancel>
							<AlertDialogAction>Abandon</AlertDialogAction>
						</AlertDialogFooter>
					</AlertDialogContent>
				</AlertDialog>
			</Demo>
		</Doc>
	);
}

export function DrawerDoc() {
	return (
		<Doc
			id="drawer"
			name="Drawer"
			usage={
				<>
					The panel that rises from the bottom, with its drag handle. That is
					the native gesture on a phone: wherever a <code>Dialog</code> would be
					tempting on mobile, this is the right call.
				</>
			}
		>
			<Demo title="From the bottom">
				<Drawer>
					<DrawerTrigger asChild>
						<Button variant="secondary">Open the panel</Button>
					</DrawerTrigger>
					<DrawerContent>
						<DrawerHeader>
							<DrawerTitle>Share the result</DrawerTitle>
							<DrawerDescription>
								The sentence never contains the title or the artist.
							</DrawerDescription>
						</DrawerHeader>
						<DrawerFooter>
							<Button>Copy</Button>
						</DrawerFooter>
					</DrawerContent>
				</Drawer>
			</Demo>
		</Doc>
	);
}

export function HoverCardDoc() {
	return (
		<Doc
			id="hover-card"
			name="HoverCard"
			usage={
				<>
					Like <code>Tooltip</code>, it does not exist under touch, and the same
					reservation applies: nothing important may hide in it. Its only edge
					is that it can hold a layout rather than just a sentence.
				</>
			}
		>
			<Demo title="On hover">
				<HoverCard>
					<HoverCardTrigger asChild>
						<Button variant="ghost">Hover an artist</Button>
					</HoverCardTrigger>
					<HoverCardContent>
						<p className="font-medium text-[0.9375rem]">Aida Rey</p>
						<p className="mt-1 text-[0.8125rem] text-muted-foreground">
							14 tracks in the catalogue, all later than 2010.
						</p>
					</HoverCardContent>
				</HoverCard>
			</Demo>
		</Doc>
	);
}

export function ContextMenuDoc() {
	return (
		<Doc
			id="context-menu"
			name="ContextMenu"
			usage={
				<>
					The right-click menu. It has no touch equivalent, so it must never be
					the only way to reach an action: whatever it offers has to exist
					elsewhere.
				</>
			}
		>
			<Demo title="Right-click the area" plain stack>
				<ContextMenu>
					<ContextMenuTrigger className="grid h-28 w-full place-items-center rounded-lg bg-surface text-[0.84375rem] text-muted-foreground">
						Right-click here
					</ContextMenuTrigger>
					<ContextMenuContent>
						<ContextMenuItem>Play again</ContextMenuItem>
						<ContextMenuItem>Copy the result</ContextMenuItem>
						<ContextMenuSeparator />
						<ContextMenuItem variant="destructive">Abandon</ContextMenuItem>
					</ContextMenuContent>
				</ContextMenu>
			</Demo>
		</Doc>
	);
}

export function MenubarDoc() {
	return (
		<Doc
			id="menubar"
			name="Menubar"
			usage={
				<>
					A desktop application's menu bar. A single-column product will never
					have one. Documented so the theme is judged across its whole surface,
					not because it will be used.
				</>
			}
		>
			<Demo title="Two menus" plain stack>
				<Menubar>
					<MenubarMenu>
						<MenubarTrigger>Game</MenubarTrigger>
						<MenubarContent>
							<MenubarItem>New game</MenubarItem>
							<MenubarItem>Play again</MenubarItem>
							<MenubarSeparator />
							<MenubarItem variant="destructive">Abandon</MenubarItem>
						</MenubarContent>
					</MenubarMenu>
					<MenubarMenu>
						<MenubarTrigger>Account</MenubarTrigger>
						<MenubarContent>
							<MenubarItem>Statistics</MenubarItem>
							<MenubarItem>Sign out</MenubarItem>
						</MenubarContent>
					</MenubarMenu>
				</Menubar>
			</Demo>
		</Doc>
	);
}

export function NavigationMenuDoc() {
	return (
		<Doc
			id="navigation-menu"
			name="NavigationMenu"
			usage={
				<>
					A website's navigation, with drop-down panels. A product of a handful
					of screens has no navigation of that kind. Like <code>Menubar</code>,
					it is here for theme coverage.
				</>
			}
		>
			<Demo title="With a panel" plain stack>
				<NavigationMenu>
					<NavigationMenuList>
						<NavigationMenuItem>
							<NavigationMenuTrigger>Modes</NavigationMenuTrigger>
							<NavigationMenuContent>
								<ul className="grid w-64 gap-1 p-2">
									<li>
										<NavigationMenuLink href="#navigation-menu">
											<span className="font-medium">Daily</span>
											<span className="text-muted-foreground">
												One game a day
											</span>
										</NavigationMenuLink>
									</li>
									<li>
										<NavigationMenuLink href="#navigation-menu">
											<span className="font-medium">Training</span>
											<span className="text-muted-foreground">Unlimited</span>
										</NavigationMenuLink>
									</li>
								</ul>
							</NavigationMenuContent>
						</NavigationMenuItem>
						<NavigationMenuItem>
							<NavigationMenuLink href="#navigation-menu">
								Account
							</NavigationMenuLink>
						</NavigationMenuItem>
					</NavigationMenuList>
				</NavigationMenu>
			</Demo>
		</Doc>
	);
}

export function MenusRecapDoc() {
	return (
		<Doc
			id="menus"
			name="Menus, in short"
			usage="Five components for one gesture, and the choice is not neutral."
		>
			<Demo
				title="Which one to use"
				footer={
					<>
						<code>DropdownMenu</code> for a menu attached to a button,{" "}
						<code>ContextMenu</code> on right-click and never on its own,{" "}
						<code>Menubar</code> and <code>NavigationMenu</code> for a desktop
						application this is probably not, and <code>Select</code> when the
						point is to pick a value rather than trigger an action. That last
						one is the most often confused: a menu acts, a select records.
					</>
				}
			>
				<Button variant="secondary" size="sm" asChild>
					<a href="#dropdown-menu">
						<Gear weight="fill" />
						DropdownMenu
					</a>
				</Button>
				<Button variant="secondary" size="sm" asChild>
					<a href="#select">
						<User weight="fill" />
						Select
					</a>
				</Button>
				<Button variant="ghost" size="sm" asChild>
					<a href="#context-menu">
						<SignOut weight="fill" />
						ContextMenu
					</a>
				</Button>
			</Demo>
		</Doc>
	);
}
