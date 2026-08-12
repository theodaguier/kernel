import { MagnifyingGlass } from "@phosphor-icons/react/ssr";
import {
	createFileRoute,
	Link,
	notFound,
	useNavigate,
} from "@tanstack/react-router";
import * as React from "react";

import { APP } from "#/app.config.ts";
import { Mono, Note } from "#/components/design/demo.tsx";
import type { Entry } from "#/components/design/entry.ts";
import {
	BadgeDoc,
	ButtonDoc,
	ToggleDoc,
} from "#/components/design/sections/actions.tsx";
import {
	AspectRatioDoc,
	BreadcrumbDoc,
	ButtonGroupDoc,
	CalendarDoc,
	CarouselDoc,
	ChartDoc,
	KbdDoc,
	PaginationDoc,
	ResizableDoc,
	TableDoc,
} from "#/components/design/sections/data.tsx";
import {
	AccordionDoc,
	AlertDialogDoc,
	CollapsibleDoc,
	ContextMenuDoc,
	DrawerDoc,
	HoverCardDoc,
	MenubarDoc,
	MenusRecapDoc,
	NavigationMenuDoc,
} from "#/components/design/sections/disclosure.tsx";
import {
	AlertDoc,
	AvatarDoc,
	ProgressDoc,
	SonnerDoc,
	SpinnerDoc,
	TabsDoc,
} from "#/components/design/sections/feedback.tsx";
import {
	FieldDoc,
	InputDoc,
	LabelDoc,
	SwitchDoc,
} from "#/components/design/sections/forms.tsx";
import {
	CheckboxDoc,
	FormDoc,
	InputGroupDoc,
	InputOTPDoc,
	NativeSelectDoc,
	RadioGroupDoc,
	SelectDoc,
	SliderDoc,
	TextareaDoc,
} from "#/components/design/sections/forms2.tsx";
import {
	ColorsDoc,
	FocusAndMotionDoc,
	GlassDoc,
	RadiusDoc,
} from "#/components/design/sections/foundations.tsx";
import { LayoutDoc } from "#/components/design/sections/layout.tsx";
import {
	CommandDoc,
	DialogDoc,
	DropdownMenuDoc,
	PopoverDoc,
	SheetDoc,
	TooltipDoc,
} from "#/components/design/sections/overlays.tsx";
import {
	CardDoc,
	EmptyDoc,
	ItemDoc,
	ScrollAreaDoc,
	SeparatorDoc,
	SidebarDoc,
	SkeletonDoc,
} from "#/components/design/sections/surfaces.tsx";
import {
	BackendDoc,
	DeliveryDoc,
	LibrariesDoc,
	RepositoryDoc,
	StackDoc,
} from "#/components/design/sections/technical.tsx";
import {
	Specimen,
	TypographyDoc,
} from "#/components/design/sections/typography.tsx";
import {
	CommandDialog,
	CommandEmpty,
	CommandGroup,
	CommandInput,
	CommandItem,
	CommandList,
} from "#/components/ui/command.tsx";
import { Kbd, KbdGroup } from "#/components/ui/kbd.tsx";
import { Label } from "#/components/ui/label.tsx";
import {
	Sidebar,
	SidebarContent,
	SidebarFooter,
	SidebarGroup,
	SidebarGroupContent,
	SidebarGroupLabel,
	SidebarHeader,
	SidebarInset,
	SidebarMenu,
	SidebarMenuButton,
	SidebarMenuItem,
	SidebarProvider,
} from "#/components/ui/sidebar.tsx";
import { Toaster } from "#/components/ui/sonner.tsx";
import { Switch } from "#/components/ui/switch.tsx";
import { PRODUCT } from "#/config/design-catalog.tsx";
import { useTheme } from "#/lib/use-theme.ts";

/**
 * The documentation.
 *
 * Its first question is still the one it was built for: does the theme hold the
 * visual direction, across every component and in both themes? The Technical
 * group answers a second one, which nothing else here could — what the product is
 * made of, where each piece runs, and what may call what. Neither is a
 * deliverable; both are measuring instruments, and both are absent from
 * production, because a reader has no business here and a page reachable from the
 * web always ends up indexed.
 *
 * The route is still `/design`. The name is the machine's — it is what links
 * point at, and renaming it would break every one of them to make a sidebar
 * label read better.
 *
 * One entry at a time, picked from the sidebar. A search param rather than sixty
 * route files: `game.tsx` already made that call for its game mode, with the
 * reasoning written inside.
 */

const FOUNDATIONS: Entry[] = [
	{ id: "colors", name: "Colors", render: () => <ColorsDoc /> },
	{ id: "typography", name: "Typography", render: () => <TypographyDoc /> },
	{ id: "specimen", name: "Specimen", render: () => <Specimen /> },
	{ id: "radius", name: "Radius", render: () => <RadiusDoc /> },
	{ id: "glass", name: "Glass", render: () => <GlassDoc /> },
	{ id: "layout", name: "Layout", render: () => <LayoutDoc /> },
	{
		id: "focus",
		name: "Focus and motion",
		render: () => <FocusAndMotionDoc />,
	},
];

// Alphabetical, like the shadcn docs: a component is looked up by its name,
// never by the family someone filed it under.
const COMPONENTS: Entry[] = [
	{ id: "accordion", name: "Accordion", render: () => <AccordionDoc /> },
	{ id: "alert", name: "Alert", render: () => <AlertDoc /> },
	{ id: "alert-dialog", name: "AlertDialog", render: () => <AlertDialogDoc /> },
	{ id: "aspect-ratio", name: "AspectRatio", render: () => <AspectRatioDoc /> },
	{ id: "avatar", name: "Avatar", render: () => <AvatarDoc /> },
	{ id: "badge", name: "Badge", render: () => <BadgeDoc /> },
	{ id: "breadcrumb", name: "Breadcrumb", render: () => <BreadcrumbDoc /> },
	{ id: "button", name: "Button", render: () => <ButtonDoc /> },
	{ id: "button-group", name: "ButtonGroup", render: () => <ButtonGroupDoc /> },
	{ id: "calendar", name: "Calendar", render: () => <CalendarDoc /> },
	{ id: "card", name: "Card", render: () => <CardDoc /> },
	{ id: "carousel", name: "Carousel", render: () => <CarouselDoc /> },
	{ id: "chart", name: "Chart", render: () => <ChartDoc /> },
	{ id: "checkbox", name: "Checkbox", render: () => <CheckboxDoc /> },
	{ id: "collapsible", name: "Collapsible", render: () => <CollapsibleDoc /> },
	{ id: "command", name: "Command", render: () => <CommandDoc /> },
	{ id: "context-menu", name: "ContextMenu", render: () => <ContextMenuDoc /> },
	{ id: "dialog", name: "Dialog", render: () => <DialogDoc /> },
	{ id: "drawer", name: "Drawer", render: () => <DrawerDoc /> },
	{
		id: "dropdown-menu",
		name: "DropdownMenu",
		render: () => <DropdownMenuDoc />,
	},
	{ id: "empty", name: "Empty", render: () => <EmptyDoc /> },
	{ id: "field", name: "Field", render: () => <FieldDoc /> },
	{ id: "form", name: "Form", render: () => <FormDoc /> },
	{ id: "hover-card", name: "HoverCard", render: () => <HoverCardDoc /> },
	{ id: "input", name: "Input", render: () => <InputDoc /> },
	{ id: "input-group", name: "InputGroup", render: () => <InputGroupDoc /> },
	{ id: "input-otp", name: "InputOTP", render: () => <InputOTPDoc /> },
	{ id: "item", name: "Item", render: () => <ItemDoc /> },
	{ id: "kbd", name: "Kbd", render: () => <KbdDoc /> },
	{ id: "label", name: "Label", render: () => <LabelDoc /> },
	{ id: "menubar", name: "Menubar", render: () => <MenubarDoc /> },
	{ id: "menus", name: "Menus, in short", render: () => <MenusRecapDoc /> },
	{
		id: "native-select",
		name: "NativeSelect",
		render: () => <NativeSelectDoc />,
	},
	{
		id: "navigation-menu",
		name: "NavigationMenu",
		render: () => <NavigationMenuDoc />,
	},
	{ id: "pagination", name: "Pagination", render: () => <PaginationDoc /> },
	{ id: "popover", name: "Popover", render: () => <PopoverDoc /> },
	{ id: "progress", name: "Progress", render: () => <ProgressDoc /> },
	{ id: "radio-group", name: "RadioGroup", render: () => <RadioGroupDoc /> },
	{ id: "resizable", name: "Resizable", render: () => <ResizableDoc /> },
	{ id: "scroll-area", name: "ScrollArea", render: () => <ScrollAreaDoc /> },
	{ id: "select", name: "Select", render: () => <SelectDoc /> },
	{ id: "separator", name: "Separator", render: () => <SeparatorDoc /> },
	{ id: "sheet", name: "Sheet", render: () => <SheetDoc /> },
	{ id: "sidebar", name: "Sidebar", render: () => <SidebarDoc /> },
	{ id: "skeleton", name: "Skeleton", render: () => <SkeletonDoc /> },
	{ id: "slider", name: "Slider", render: () => <SliderDoc /> },
	{ id: "sonner", name: "Sonner", render: () => <SonnerDoc /> },
	{ id: "spinner", name: "Spinner", render: () => <SpinnerDoc /> },
	{ id: "switch", name: "Switch", render: () => <SwitchDoc /> },
	{ id: "table", name: "Table", render: () => <TableDoc /> },
	{ id: "tabs", name: "Tabs", render: () => <TabsDoc /> },
	{ id: "textarea", name: "Textarea", render: () => <TextareaDoc /> },
	{ id: "toggle", name: "Toggle", render: () => <ToggleDoc /> },
	{ id: "tooltip", name: "Tooltip", render: () => <TooltipDoc /> },
];

/**
 * The technical pages, in reading order rather than alphabetically.
 *
 * They are a route through the system and not a list to look things up in: the
 * stack before the repository it is arranged in, the repository before the
 * backend inside it, and the dependency list last because it is the only one of
 * the four you arrive at knowing what you are looking for.
 */
const TECHNICAL: Entry[] = [
	{ id: "stack", name: "Stack", render: () => <StackDoc /> },
	{ id: "repository", name: "Repository", render: () => <RepositoryDoc /> },
	{ id: "backend", name: "Backend", render: () => <BackendDoc /> },
	{ id: "delivery", name: "Delivery", render: () => <DeliveryDoc /> },
	{ id: "libraries", name: "Libraries", render: () => <LibrariesDoc /> },
];

/**
 * The four sidebar groups, in display order.
 *
 * Declared once rather than spelled out in the JSX: the sidebar and the search
 * param resolution read the same list, so there is no way for an entry to exist
 * in one without existing in the other.
 *
 * Technical comes first, and that is the reading order rather than a ranking: it
 * describes the system every other group is a part of. Someone opening this page
 * to judge a button scrolls past four rows to reach it; someone opening it to
 * find out what the thing is made of would otherwise scroll past sixty.
 *
 * The last group is the product's, and it is the only one declared elsewhere —
 * `src/config/design-catalog.tsx`. It is also the only one that may be empty,
 * which is the honest state of an app that has not written a component of its
 * own yet: the group is dropped rather than printed with a zero beside it.
 */
const GROUPS: { label: string; entries: Entry[] }[] = [
	{ label: "Technical", entries: TECHNICAL },
	{ label: "Foundations", entries: FOUNDATIONS },
	{ label: "Components", entries: COMPONENTS },
	...(PRODUCT.length ? [{ label: APP.name, entries: PRODUCT }] : []),
];

const ALL = GROUPS.flatMap((g) => g.entries);
const IDS = new Set(ALL.map((e) => e.id));

export const Route = createFileRoute("/design")({
	validateSearch: (search: Record<string, unknown>) => {
		const c = String(search.c ?? "button");
		return { c: c === "all" || IDS.has(c) ? c : "button" };
	},
	beforeLoad: () => {
		if (import.meta.env.PROD) throw notFound();
	},
	component: Catalog,
});

function Catalog() {
	const { c } = Route.useSearch();
	const shown = c === "all" ? ALL : ALL.filter((e) => e.id === c);
	const [searching, setSearching] = React.useState(false);

	return (
		<SidebarProvider>
			<CatalogSidebar current={c} onSearch={() => setSearching(true)} />
			<CatalogSearch open={searching} onOpenChange={setSearching} />
			<SidebarInset className="bg-background">
				{/* 44rem, not the width of the screen. Notes cap at 64 characters per
				    line — past that the eye loses the start of the next one — and
				    previews are judged better at a width close to the product's than
				    spread across 1400 px. */}
				<div className="mx-auto w-full max-w-[44rem] px-10 pt-16 pb-40">
					{c === "all" ? (
						<header className="flex flex-col gap-3 pb-6">
							<h1 className="font-medium text-[2.125rem] leading-none tracking-[-0.025em]">
								Every component
							</h1>
							<Note>
								The pass where you look for an inconsistency between one
								component and the next. Toggle the theme, scroll, and hunt for a
								line: there should not be one.
							</Note>
						</header>
					) : null}
					{shown.map((e) => (
						<div key={e.id}>{e.render()}</div>
					))}
				</div>
			</SidebarInset>
			<Toaster />
		</SidebarProvider>
	);
}

/**
 * Jumping to a component without reading the sidebar.
 *
 * Sixty entries is past the point where the eye scans a list: alphabetical
 * order gets you there, typing three letters gets you there faster. The kit's
 * own `CommandDialog` does the work — the page that judges the components has
 * no business reimplementing one.
 *
 * The shortcut is bound on `keydown` at the document, and toggles rather than
 * opens: the hand that pressed it once presses it again to leave. `metaKey` for
 * macOS, `ctrlKey` for the rest, and `preventDefault` because both browsers
 * bind that pair to their own search bar.
 */
function CatalogSearch({
	open,
	onOpenChange,
}: {
	open: boolean;
	onOpenChange: (open: boolean) => void;
}) {
	const navigate = useNavigate();

	React.useEffect(() => {
		const onKeyDown = (event: KeyboardEvent) => {
			if (event.key !== "k" || !(event.metaKey || event.ctrlKey)) return;
			event.preventDefault();
			onOpenChange(!open);
		};

		document.addEventListener("keydown", onKeyDown);
		return () => document.removeEventListener("keydown", onKeyDown);
	}, [open, onOpenChange]);

	const go = (id: string) => {
		onOpenChange(false);
		navigate({ to: "/design", search: { c: id } });
	};

	return (
		<CommandDialog
			open={open}
			onOpenChange={onOpenChange}
			title="Search the catalog"
			description="Jump to a component or a foundation by name."
		>
			<CommandInput placeholder="Component name" />
			<CommandList>
				<CommandEmpty>
					No entry under that name. Try the component's English name.
				</CommandEmpty>
				<CommandGroup heading="Catalog">
					<CommandItem
						value="All"
						keywords={["everything"]}
						className="font-mono text-[0.8125rem]"
						onSelect={() => go("all")}
					>
						All
					</CommandItem>
				</CommandGroup>
				{GROUPS.map(({ label, entries }) => (
					<CommandGroup key={label} heading={label}>
						{entries.map((entry) => (
							<CommandItem
								key={entry.id}
								value={entry.name}
								// The id is what the file is named and what sits in the URL,
								// so `alert-dialog` must find AlertDialog just as well.
								keywords={[entry.id]}
								className="font-mono text-[0.8125rem]"
								onSelect={() => go(entry.id)}
							>
								{entry.name}
							</CommandItem>
						))}
					</CommandGroup>
				))}
			</CommandList>
		</CommandDialog>
	);
}

/**
 * A navigation entry.
 *
 * Same template as the product's rows, tighter: fixed height, medium radius, and
 * an active state obtained through a SURFACE rather than a line or an accent
 * colour. That is the project's own rule applied to its documentation, which is
 * the least a page whose purpose is to judge that rule can do.
 */
function NavItem({ entry, current }: { entry: Entry; current: string }) {
	const active = current === entry.id;

	return (
		<SidebarMenuItem>
			<SidebarMenuButton
				asChild
				isActive={active}
				className="h-8 rounded-md px-2.5 font-mono text-[0.75rem] transition-all"
			>
				<Link to="/design" search={{ c: entry.id }}>
					{entry.name}
				</Link>
			</SidebarMenuButton>
		</SidebarMenuItem>
	);
}

/**
 * The sidebar is scaffolding, and it says so.
 *
 * Monospace register, never the product's. The product has no side navigation — it
 * is a 448 px column on a phone — and a sidebar painted in the product's colours
 * would suggest otherwise to anyone opening this page without context.
 */
function CatalogSidebar({
	current,
	onSearch,
}: {
	current: string;
	onSearch: () => void;
}) {
	const { setting, resolved, setSetting } = useTheme();

	return (
		<Sidebar>
			{/* The header does not scroll: the title and the "All" entry must stay
			    reachable from anywhere in the list, and that list runs sixty
			    entries. */}
			<SidebarHeader className="gap-4 px-3 pt-6 pb-2">
				{/* Two lines rather than one. The name and the descriptor set in the same
				    10 px monospace caps as the group labels below carried the weight of
				    a fourth label, not of the column's title: nothing said where the
				    hierarchy started. The name takes a size of its own, the descriptor
				    keeps the label register — and the group labels fall back into
				    place under it. */}
				<div className="flex flex-col gap-1.5 px-2.5">
					<span className="font-mono text-[0.875rem] text-foreground leading-none">
						{APP.name}
					</span>
					{/* It stopped being a component catalog the day the Technical group
					    landed under it. The descriptor is the one name here made to be
					    rewritten; the route it sits over is not. */}
					<Mono>Documentation</Mono>
				</div>
				{/* A shortcut nobody sees is a shortcut nobody uses: the row states the
				    pair it answers to, and clicking it opens the same dialog. */}
				<button
					type="button"
					onClick={onSearch}
					className="flex h-8 w-full items-center gap-2 rounded-md bg-surface-raised px-2.5 font-mono text-[0.75rem] text-muted-foreground transition-colors hover:text-foreground"
				>
					<MagnifyingGlass weight="fill" className="size-3.5 shrink-0" />
					Search
					<KbdGroup className="ml-auto">
						<Kbd>⌘</Kbd>
						<Kbd>K</Kbd>
					</KbdGroup>
				</button>
				<SidebarMenu>
					<SidebarMenuItem>
						<SidebarMenuButton
							asChild
							isActive={current === "all"}
							className="h-8 rounded-md px-2.5 font-mono text-[0.75rem] transition-all"
						>
							<Link to="/design" search={{ c: "all" }}>
								All
							</Link>
						</SidebarMenuButton>
					</SidebarMenuItem>
					{/* The other two instruments. This page judges components one at a
					    time; the first of those judges the screens they add up to and the
					    path between them, and the second draws what the product stores.
					    None answers either of the others' questions, so they are three
					    entries and not three tabs.

					    They sit in the header rather than in a group of their own because
					    they leave the page: everything below is an entry this sidebar
					    swaps in place, and these two are a different plane. */}
					<SidebarMenuItem>
						<SidebarMenuButton
							asChild
							className="h-8 rounded-md px-2.5 font-mono text-[0.75rem] transition-all"
						>
							<Link to="/prototype">Flow board</Link>
						</SidebarMenuButton>
					</SidebarMenuItem>
					<SidebarMenuItem>
						<SidebarMenuButton
							asChild
							className="h-8 rounded-md px-2.5 font-mono text-[0.75rem] transition-all"
						>
							<Link to="/schema">Data model</Link>
						</SidebarMenuButton>
					</SidebarMenuItem>
				</SidebarMenu>
			</SidebarHeader>

			<SidebarContent className="gap-6 px-3 py-2">
				{GROUPS.map(({ label, entries }) => (
					<SidebarGroup key={label} className="gap-1.5 p-0">
						<SidebarGroupLabel className="h-auto px-2.5 font-mono text-[0.625rem] uppercase tracking-[0.09em]">
							{label}
							<span className="ml-auto text-[0.625rem]" data-numeric>
								{entries.length}
							</span>
						</SidebarGroupLabel>
						<SidebarGroupContent>
							<SidebarMenu className="gap-0">
								{entries.map((e) => (
									<NavItem key={e.id} entry={e} current={current} />
								))}
							</SidebarMenu>
						</SidebarGroupContent>
					</SidebarGroup>
				))}
			</SidebarContent>

			{/* The theme toggle uses the kit's real Switch: the demo and the control
			    are one object, which is the shortest way to prove it works. The label
			    is the kit's `Label` too.

			    `htmlFor` rather than `aria-labelledby`: `button` is one of HTML's
			    labelable elements, same as `input` and `select`. Radix's Switch
			    renders a `<button role="switch">`, so a label genuinely associates
			    with it — and the text becomes clickable, which `aria-labelledby` does
			    not give. */}
			<SidebarFooter className="gap-0 p-3">
				<div className="overflow-hidden rounded-md bg-surface-raised">
					<div className="flex h-11 items-center justify-between gap-3 px-3">
						<Label htmlFor="th-dark">Dark theme</Label>
						<Switch
							id="th-dark"
							checked={resolved === "dark"}
							disabled={setting === "system"}
							onCheckedChange={(on) => setSetting(on ? "dark" : "light")}
						/>
					</div>
					<div className="flex h-11 items-center justify-between gap-3 px-3 shadow-[inset_0_1px_0_var(--separator)]">
						<Label htmlFor="th-system">Follow the system</Label>
						<Switch
							id="th-system"
							checked={setting === "system"}
							onCheckedChange={(on) => setSetting(on ? "system" : resolved)}
						/>
					</div>
				</div>
			</SidebarFooter>
		</Sidebar>
	);
}
