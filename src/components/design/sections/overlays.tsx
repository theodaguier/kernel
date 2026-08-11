import { CaretRight, Gear, SignOut, User } from "@phosphor-icons/react/ssr";
import * as React from "react";

import { Demo, Doc, Narrow } from "#/components/design/demo.tsx";
import { Button } from "#/components/ui/button.tsx";
import {
	Command,
	CommandDialog,
	CommandEmpty,
	CommandGroup,
	CommandInput,
	CommandItem,
	CommandList,
	CommandSeparator,
} from "#/components/ui/command.tsx";
import {
	Dialog,
	DialogClose,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "#/components/ui/dialog.tsx";
import {
	DropdownMenu,
	DropdownMenuCheckboxItem,
	DropdownMenuContent,
	DropdownMenuGroup,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuRadioGroup,
	DropdownMenuRadioItem,
	DropdownMenuSeparator,
	DropdownMenuSub,
	DropdownMenuSubContent,
	DropdownMenuSubTrigger,
	DropdownMenuTrigger,
} from "#/components/ui/dropdown-menu.tsx";
import {
	Popover,
	PopoverContent,
	PopoverDescription,
	PopoverHeader,
	PopoverTitle,
	PopoverTrigger,
} from "#/components/ui/popover.tsx";
import {
	Sheet,
	SheetContent,
	SheetDescription,
	SheetHeader,
	SheetTitle,
	SheetTrigger,
} from "#/components/ui/sheet.tsx";
import {
	Tooltip,
	TooltipContent,
	TooltipProvider,
	TooltipTrigger,
} from "#/components/ui/tooltip.tsx";

// Invented titles. The catalog does not need the real Deezer catalogue, and
// neutral names avoid suggesting an integration is already wired.
const SUGGESTIONS: [string, string][] = [
	["Crossing", "Maison Nord"],
	["Bright Room", "The Vessel"],
	["Long Distance", "Aida Rey"],
	["Untitled No. 4", "Ferro Group"],
	["The Last Train", "Colette Marchand"],
];

function Suggestion({ title, artist }: { title: string; artist: string }) {
	return (
		<span className="min-w-0 flex-1">
			<span className="block truncate font-medium">{title}</span>
			<span className="block truncate text-[0.78125rem] text-muted-foreground">
				{artist}
			</span>
		</span>
	);
}

export function CommandDoc() {
	const [open, setOpen] = React.useState(false);

	return (
		<Doc
			id="command"
			name="Command"
			usage={
				<>
					The suggestion list on the game screen, and the most important piece
					in the kit. <code>docs/ux.md</code> asks for a two-character trigger,
					a 250 ms debounce, <b>eight suggestions at most</b>, title and artist,
					and <b>no cover art</b> — the guessed track's artwork would pull the
					eye to the wrong place. This component holds the presentation; the
					threshold and the debounce stay with the caller.
				</>
			}
		>
			<Demo
				title="Plain list"
				plain
				stack
				footer={
					<>
						The first row is marked selected by <code>cmdk</code>. The arrow
						keys move it, and rows separate through an inner shadow.
					</>
				}
			>
				<Narrow>
					<Command className="bg-surface" shouldFilter={false}>
						<CommandInput placeholder="Title or artist" />
						<CommandList>
							{SUGGESTIONS.map(([t, a]) => (
								<CommandItem key={t} value={t}>
									<Suggestion title={t} artist={a} />
								</CommandItem>
							))}
						</CommandList>
					</Command>
				</Narrow>
			</Demo>

			<Demo title="Groups and separator" plain stack>
				<Narrow>
					<Command className="bg-surface" shouldFilter={false}>
						<CommandInput placeholder="Search" />
						<CommandList>
							<CommandGroup heading="Tracks">
								{SUGGESTIONS.slice(0, 2).map(([t, a]) => (
									<CommandItem key={t} value={t}>
										<Suggestion title={t} artist={a} />
									</CommandItem>
								))}
							</CommandGroup>
							<CommandSeparator />
							<CommandGroup heading="Artists">
								<CommandItem value="rey">
									<Suggestion title="Aida Rey" artist="14 tracks" />
								</CommandItem>
								<CommandItem value="ferro" disabled>
									<Suggestion title="Ferro Group" artist="unavailable" />
								</CommandItem>
							</CommandGroup>
						</CommandList>
					</Command>
				</Narrow>
			</Demo>

			<Demo
				title="No results"
				plain
				stack
				footer={
					<>
						A message that says what to do, never an empty list. The rule holds
						for every absence in the product.
					</>
				}
			>
				<Narrow>
					<Command className="bg-surface" shouldFilter={false}>
						<CommandInput placeholder="A search with no answer" />
						<CommandList>
							<CommandEmpty>
								No track matches. Try the artist's name.
							</CommandEmpty>
						</CommandList>
					</Command>
				</Narrow>
			</Demo>

			<Demo title="As a dialog" stack>
				<Button variant="secondary" onClick={() => setOpen(true)}>
					Open the search
				</Button>
				<CommandDialog
					open={open}
					onOpenChange={setOpen}
					title="Search"
					description="Search a track by title or artist."
				>
					<CommandInput placeholder="Title or artist" />
					<CommandList>
						<CommandEmpty>No track matches.</CommandEmpty>
						{SUGGESTIONS.map(([t, a]) => (
							<CommandItem key={t} value={t}>
								<Suggestion title={t} artist={a} />
							</CommandItem>
						))}
					</CommandList>
				</CommandDialog>
			</Demo>
		</Doc>
	);
}

export function DialogDoc() {
	return (
		<Doc
			id="dialog"
			name="Dialog"
			usage={
				<>
					Nothing calls it yet. It will confirm abandoning a training round. The
					title is mandatory even when hidden — without it the box has no
					accessible name and a screen reader announces a region with no
					purpose.
				</>
			}
		>
			<Demo title="With description and footer">
				<Dialog>
					<DialogTrigger asChild>
						<Button variant="secondary">Abandon the game</Button>
					</DialogTrigger>
					<DialogContent>
						<DialogHeader>
							<DialogTitle>Abandon the game</DialogTitle>
							<DialogDescription>
								The game in progress will be lost. A training round can be
								started again right away.
							</DialogDescription>
						</DialogHeader>
						<DialogFooter>
							<DialogClose asChild>
								<Button variant="secondary">Keep playing</Button>
							</DialogClose>
							<Button>Abandon</Button>
						</DialogFooter>
					</DialogContent>
				</Dialog>
			</Demo>

			<Demo
				title="Without a close button"
				note="escape and outside click still work"
			>
				<Dialog>
					<DialogTrigger asChild>
						<Button variant="secondary">Open</Button>
					</DialogTrigger>
					<DialogContent showCloseButton={false}>
						<DialogHeader>
							<DialogTitle>No cross</DialogTitle>
							<DialogDescription>
								Reserved for boxes that carry their own way out.
							</DialogDescription>
						</DialogHeader>
						<DialogFooter>
							<DialogClose asChild>
								<Button>Close</Button>
							</DialogClose>
						</DialogFooter>
					</DialogContent>
				</Dialog>
			</Demo>
		</Doc>
	);
}

export function SheetDoc() {
	const SIDES = ["right", "left", "top", "bottom"] as const;

	return (
		<Doc
			id="sheet"
			name="Sheet"
			usage={
				<>
					Installed as a dependency of <code>Sidebar</code>, which uses it for
					its mobile fallback. No screen opens one directly yet.
				</>
			}
		>
			<Demo title="The four sides">
				{SIDES.map((side) => (
					<Sheet key={side}>
						<SheetTrigger asChild>
							<Button variant="secondary" size="sm">
								{side}
							</Button>
						</SheetTrigger>
						<SheetContent side={side}>
							<SheetHeader>
								<SheetTitle>{side} panel</SheetTitle>
								<SheetDescription>
									It slides in from the edge and traps focus.
								</SheetDescription>
							</SheetHeader>
						</SheetContent>
					</Sheet>
				))}
			</Demo>
		</Doc>
	);
}

export function PopoverDoc() {
	return (
		<Doc
			id="popover"
			name="Popover"
			usage={
				<>
					Nothing calls it yet. It floats on <code>--surface</code> rather than{" "}
					<code>--surface-raised</code>: a floating panel separates from the
					canvas, not from a card. The canvas is what it must stand out against.
				</>
			}
		>
			<Demo title="Alignments">
				{(["start", "center", "end"] as const).map((align) => (
					<Popover key={align}>
						<PopoverTrigger asChild>
							<Button variant="secondary" size="sm">
								{align}
							</Button>
						</PopoverTrigger>
						<PopoverContent align={align}>
							<PopoverHeader>
								<PopoverTitle>The track changes at midnight</PopoverTitle>
								<PopoverDescription>
									Paris time, for everyone.
								</PopoverDescription>
							</PopoverHeader>
						</PopoverContent>
					</Popover>
				))}
			</Demo>
		</Doc>
	);
}

export function DropdownMenuDoc() {
	const [dense, setDense] = React.useState(true);
	const [theme, setTheme] = React.useState("system");

	return (
		<Doc
			id="dropdown-menu"
			name="DropdownMenu"
			usage={
				<>
					Nothing calls it yet. The account is configured on its own screen,
					with rows rather than a menu. It is here so that the day a menu
					becomes necessary, nobody invents one outside the system.
				</>
			}
		>
			<Demo title="Full composition">
				<DropdownMenu>
					<DropdownMenuTrigger asChild>
						<Button variant="secondary">
							<Gear weight="fill" className="size-[15px]" />
							Open the menu
						</Button>
					</DropdownMenuTrigger>
					<DropdownMenuContent align="start" className="w-56">
						<DropdownMenuLabel>Account</DropdownMenuLabel>
						<DropdownMenuGroup>
							<DropdownMenuItem>
								<User weight="fill" />
								Profile
							</DropdownMenuItem>
							<DropdownMenuSub>
								<DropdownMenuSubTrigger>Theme</DropdownMenuSubTrigger>
								<DropdownMenuSubContent>
									<DropdownMenuRadioGroup
										value={theme}
										onValueChange={setTheme}
									>
										<DropdownMenuRadioItem value="dark">
											Dark
										</DropdownMenuRadioItem>
										<DropdownMenuRadioItem value="light">
											Light
										</DropdownMenuRadioItem>
										<DropdownMenuRadioItem value="system">
											System
										</DropdownMenuRadioItem>
									</DropdownMenuRadioGroup>
								</DropdownMenuSubContent>
							</DropdownMenuSub>
							<DropdownMenuCheckboxItem
								checked={dense}
								onCheckedChange={setDense}
							>
								Dense display
							</DropdownMenuCheckboxItem>
						</DropdownMenuGroup>
						<DropdownMenuSeparator />
						<DropdownMenuItem variant="destructive">
							<SignOut weight="fill" />
							Sign out
						</DropdownMenuItem>
					</DropdownMenuContent>
				</DropdownMenu>
			</Demo>
		</Doc>
	);
}

export function TooltipDoc() {
	const SIDES = ["top", "right", "bottom", "left"] as const;

	return (
		<Doc
			id="tooltip"
			name="Tooltip"
			usage={
				<>
					Nothing calls it yet, and it deserves suspicion: a tooltip does not
					exist under touch, and a product read mostly on a phone has no hover
					to attach it to. Any information that matters must be written plainly
					next to the control, not hidden behind one.
				</>
			}
		>
			<Demo title="The four sides">
				<TooltipProvider>
					{SIDES.map((side) => (
						<Tooltip key={side}>
							<TooltipTrigger asChild>
								<Button variant="secondary" size="sm">
									{side}
								</Button>
							</TooltipTrigger>
							<TooltipContent side={side}>
								The track changes at midnight
							</TooltipContent>
						</Tooltip>
					))}
				</TooltipProvider>
			</Demo>

			<Demo title="On a bare icon">
				<TooltipProvider>
					<Tooltip>
						<TooltipTrigger asChild>
							<Button size="icon" variant="secondary" aria-label="Next">
								<CaretRight weight="fill" className="size-[15px]" />
							</Button>
						</TooltipTrigger>
						<TooltipContent>Next track</TooltipContent>
					</Tooltip>
				</TooltipProvider>
			</Demo>
		</Doc>
	);
}
