import { Demo, Doc, Narrow } from "#/components/design/demo.tsx";
import { AspectRatio } from "#/components/ui/aspect-ratio.tsx";
import {
	Breadcrumb,
	BreadcrumbItem,
	BreadcrumbLink,
	BreadcrumbList,
	BreadcrumbPage,
	BreadcrumbSeparator,
} from "#/components/ui/breadcrumb.tsx";
import { Button } from "#/components/ui/button.tsx";
import {
	ButtonGroup,
	ButtonGroupSeparator,
	ButtonGroupText,
} from "#/components/ui/button-group.tsx";
import { Calendar } from "#/components/ui/calendar.tsx";
import {
	Carousel,
	CarouselContent,
	CarouselItem,
	CarouselNext,
	CarouselPrevious,
} from "#/components/ui/carousel.tsx";
import { Kbd, KbdGroup } from "#/components/ui/kbd.tsx";
import {
	Pagination,
	PaginationContent,
	PaginationEllipsis,
	PaginationItem,
	PaginationLink,
	PaginationNext,
	PaginationPrevious,
} from "#/components/ui/pagination.tsx";
import {
	ResizableHandle,
	ResizablePanel,
	ResizablePanelGroup,
} from "#/components/ui/resizable.tsx";
import {
	Table,
	TableBody,
	TableCaption,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "#/components/ui/table.tsx";

// Invented games. The catalog needs no real data, and neutral values avoid
// suggesting an integration is already wired.
const GAMES: [string, string, string][] = [
	["142", "4th listen", "Found"],
	["141", "2nd listen", "Found"],
	["140", "6 attempts", "Not found"],
	["139", "1st listen", "Found"],
];

export function TableDoc() {
	return (
		<Doc
			id="table"
			name="Table"
			usage={
				<>
					The game history, if that screen ever gets built. Numeric columns
					carry <code>data-numeric</code>: without fixed-width digits, a column
					of numbers stops being aligned the moment a 1 sits next to an 8.
				</>
			}
		>
			<Demo title="With a header and a caption" plain stack>
				<Narrow className="max-w-lg">
					<div className="overflow-hidden rounded-lg bg-surface p-2">
						<Table>
							<TableCaption>The last four games.</TableCaption>
							<TableHeader>
								<TableRow>
									<TableHead>No.</TableHead>
									<TableHead>Solved in</TableHead>
									<TableHead className="text-right">Outcome</TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								{GAMES.map(([n, at, issue]) => (
									<TableRow key={n}>
										<TableCell data-numeric>{n}</TableCell>
										<TableCell>{at}</TableCell>
										<TableCell
											className={`text-right ${issue === "Found" ? "text-success" : "text-muted-foreground"}`}
										>
											{issue}
										</TableCell>
									</TableRow>
								))}
							</TableBody>
						</Table>
					</div>
				</Narrow>
			</Demo>
		</Doc>
	);
}

export function PaginationDoc() {
	return (
		<Doc
			id="pagination"
			name="Pagination"
			usage={
				<>
					Nothing calls it. A game history would be the only list long enough to
					need it, and continuous scrolling would suit a phone better.
				</>
			}
		>
			<Demo title="With an ellipsis" plain stack>
				<Pagination>
					<PaginationContent>
						<PaginationItem>
							<PaginationPrevious href="#pagination" />
						</PaginationItem>
						<PaginationItem>
							<PaginationLink href="#pagination">1</PaginationLink>
						</PaginationItem>
						<PaginationItem>
							<PaginationLink href="#pagination" isActive>
								2
							</PaginationLink>
						</PaginationItem>
						<PaginationItem>
							<PaginationLink href="#pagination">3</PaginationLink>
						</PaginationItem>
						<PaginationItem>
							<PaginationEllipsis />
						</PaginationItem>
						<PaginationItem>
							<PaginationNext href="#pagination" />
						</PaginationItem>
					</PaginationContent>
				</Pagination>
			</Demo>
		</Doc>
	);
}

export function BreadcrumbDoc() {
	return (
		<Doc
			id="breadcrumb"
			name="Breadcrumb"
			usage={
				<>
					A breadcrumb assumes a hierarchy of pages. A flat product — a handful
					of screens, none nested in another — has nothing to put in one, and
					adding it anyway invents a depth the app does not have.
				</>
			}
		>
			<Demo title="Three levels" plain stack>
				<Breadcrumb>
					<BreadcrumbList>
						<BreadcrumbItem>
							<BreadcrumbLink href="#breadcrumb">Home</BreadcrumbLink>
						</BreadcrumbItem>
						<BreadcrumbSeparator />
						<BreadcrumbItem>
							<BreadcrumbLink href="#breadcrumb">Account</BreadcrumbLink>
						</BreadcrumbItem>
						<BreadcrumbSeparator />
						<BreadcrumbItem>
							<BreadcrumbPage>Statistics</BreadcrumbPage>
						</BreadcrumbItem>
					</BreadcrumbList>
				</Breadcrumb>
			</Demo>
		</Doc>
	);
}

export function ButtonGroupDoc() {
	return (
		<Doc
			id="button-group"
			name="ButtonGroup"
			usage={
				<>
					Buttons welded into one block. To be told apart from{" "}
					<code>ToggleGroup</code>: this one groups <b>actions</b>, the other{" "}
					<b>choices</b>. On the game screen, Skip and Submit stay two separate
					pills — they carry neither the same weight nor the same meaning, and
					welding them would put them on equal footing.
				</>
			}
		>
			<Demo title="Grouped actions" plain stack>
				<ButtonGroup>
					<Button variant="secondary">Play again</Button>
					<Button variant="secondary">Share</Button>
					<Button variant="secondary">Copy</Button>
				</ButtonGroup>
			</Demo>

			<Demo title="With text and a separator" plain stack>
				<ButtonGroup>
					<ButtonGroupText>Tier</ButtonGroupText>
					<ButtonGroupSeparator />
					<Button variant="secondary">4 s</Button>
					<Button variant="secondary">7 s</Button>
				</ButtonGroup>
			</Demo>
		</Doc>
	);
}

export function KbdDoc() {
	return (
		<Doc
			id="kbd"
			name="Kbd"
			usage={
				<>
					The keyboard key. Useful for stating that <code>Enter</code> submits
					and <code>Escape</code> closes — <code>docs/ux.md</code> asks for
					everything to be keyboard reachable, and writing it somewhere makes it
					discoverable.
				</>
			}
		>
			<Demo title="Keys">
				<Kbd>Enter</Kbd>
				<Kbd>Esc</Kbd>
				<KbdGroup>
					<Kbd>⌘</Kbd>
					<Kbd>K</Kbd>
				</KbdGroup>
			</Demo>

			<Demo title="In a sentence" plain stack>
				<p className="text-[0.9375rem]">
					Use <Kbd>↑</Kbd> and <Kbd>↓</Kbd> to move through the suggestions,{" "}
					<Kbd>Enter</Kbd> to submit.
				</p>
			</Demo>
		</Doc>
	);
}

export function AspectRatioDoc() {
	return (
		<Doc
			id="aspect-ratio"
			name="AspectRatio"
			usage={
				<>
					Reserves an image's space before it arrives. Same fight as skeletons
					at final heights: what bothers during a load is not the wait, it is
					the content jumping when the image lands. Deezer covers are square.
				</>
			}
		>
			<Demo title="Square, the cover format" plain stack>
				<div className="w-56">
					<AspectRatio ratio={1}>
						<div className="size-full rounded-md bg-surface-raised outline outline-img-outline -outline-offset-1" />
					</AspectRatio>
				</div>
			</Demo>
		</Doc>
	);
}

export function CarouselDoc() {
	return (
		<Doc
			id="carousel"
			name="Carousel"
			usage={
				<>
					Nothing calls it. A carousel hides its content behind a gesture, which
					is the opposite of what most screens want. It drags{" "}
					<code>embla-carousel-react</code> behind it, to be removed if it stays
					without a caller.
				</>
			}
		>
			<Demo title="Horizontal scrolling" plain stack>
				<Narrow>
					<Carousel className="w-full px-12">
						<CarouselContent>
							{["142", "141", "140", "139"].map((n) => (
								<CarouselItem key={n} className="basis-1/2">
									<div className="grid aspect-square place-items-center rounded-md bg-surface-raised">
										<span className="font-medium text-2xl" data-numeric>
											{n}
										</span>
									</div>
								</CarouselItem>
							))}
						</CarouselContent>
						<CarouselPrevious />
						<CarouselNext />
					</Carousel>
				</Narrow>
			</Demo>
		</Doc>
	);
}

export function CalendarDoc() {
	return (
		<Doc
			id="calendar"
			name="Calendar"
			usage={
				<>
					The only plausible use is a map of days played, like a streak frieze.
					It is not for picking a date: the daily is today's, and a past day is
					never replayed — <code>docs/ux.md</code> says so plainly, and the
					absence of a button is the mechanism.
				</>
			}
		>
			<Demo title="Current month" plain stack>
				<Calendar mode="single" className="rounded-lg bg-surface" />
			</Demo>
		</Doc>
	);
}

export function ResizableDoc() {
	return (
		<Doc
			id="resizable"
			name="Resizable"
			usage={
				<>
					Panels resizable with the mouse. No use on a 448 px column, and no
					touch equivalent. It drags <code>react-resizable-panels</code> behind
					it.
				</>
			}
		>
			<Demo title="Two panels" plain stack>
				<ResizablePanelGroup className="h-32 rounded-lg bg-surface">
					<ResizablePanel defaultSize={40}>
						<div className="grid h-full place-items-center text-[0.84375rem] text-muted-foreground">
							Left
						</div>
					</ResizablePanel>
					<ResizableHandle withHandle />
					<ResizablePanel defaultSize={60}>
						<div className="grid h-full place-items-center text-[0.84375rem] text-muted-foreground">
							Right
						</div>
					</ResizablePanel>
				</ResizablePanelGroup>
			</Demo>
		</Doc>
	);
}

export function ChartDoc() {
	return (
		<Doc
			id="chart"
			name="Chart"
			usage={
				<>
					A wrapper around <code>recharts</code>. The per-attempt game breakdown
					draws perfectly well with four <code>div</code> elements and a
					percentage width — the same template as the tier bar. Pulling in{" "}
					<code>recharts</code> for six horizontal bars would be a dependency
					for nothing.
				</>
			}
		>
			<Demo
				title="No demo"
				footer={
					<>
						Mounting a chart would need a dataset and a palette nothing uses. If
						the breakdown stays the only need, this component and its dependency
						have to go.
					</>
				}
			/>

			<Demo title="What the breakdown will be" plain stack>
				<Narrow>
					{[
						[1, 4],
						[2, 11],
						[3, 26],
						[4, 31],
						[5, 18],
						[6, 7],
					].map(([tier, pct]) => (
						<div
							key={tier}
							className="flex items-center gap-3 text-[0.8125rem]"
						>
							<span className="w-2 text-muted-foreground" data-numeric>
								{tier}
							</span>
							<span className="h-2 flex-1 rounded-[var(--radius-tick)] bg-track">
								<span
									className="block h-full rounded-[var(--radius-tick)] bg-foreground"
									style={{ width: `${pct}%` }}
								/>
							</span>
							<span
								className="w-6 text-right text-muted-foreground"
								data-numeric
							>
								{pct}
							</span>
						</div>
					))}
				</Narrow>
			</Demo>
		</Doc>
	);
}
