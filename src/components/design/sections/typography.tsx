import { APP } from "#/app.config.ts";
import { Caption, Demo, Doc, Narrow, Note } from "#/components/design/demo.tsx";
import { Input } from "#/components/ui/input.tsx";
import { Label } from "#/components/ui/label.tsx";

/**
 * Le chapitre typographique du catalogue.
 *
 * Technical register: the value before the reason, one rule per sentence. Gaps
 * between rule and code are stated as facts, not as excuses.
 */

const FAMILIES = [
	{
		token: "--font-sans",
		name: "Untitled Sans",
		sample: "font-medium tracking-tight",
		weights: "400, 500",
		yes: "Wordmark, headings, labels, body, values, buttons, errors, share sentence.",
		no: "No exception. Digits stay here too, in fixed width.",
	},
	{
		token: "--font-mono",
		name: "System monospace",
		sample: "font-mono",
		weights: "system stack",
		yes: "Code, and identifiers a reader copies back — paths, package names, table fields.",
		no: "No navigation, no labels, no body text.",
	},
];

const WEIGHTS: [string, string, string][] = [
	["400", "font-normal", "body, descriptions, values"],
	["500", "font-medium", "headings, verdict, wordmark, labels, actions"],
];

const SCALE: [string, string, string, string][] = [
	[
		"30",
		"font-medium text-3xl tracking-tight",
		APP.name,
		"wordmark, screen heading",
	],
	[
		"21",
		"font-medium text-[1.3125rem] tracking-tight",
		"A sentence at the second size",
		"the screen's verdict",
	],
	["18", "font-medium text-lg", "Dialog title", "floating layer"],
	["16", "font-medium text-base", "Card title", "card header"],
	["15", "font-medium text-[0.9375rem]", "Row label", "controls"],
	["15", "text-[0.9375rem]", "Today's track, the same for everyone.", "body"],
	[
		"13,5",
		"text-[0.84375rem] text-muted-foreground",
		"An account is required to play the daily.",
		"description",
	],
	[
		"13",
		"text-[0.8125rem] text-muted-foreground",
		"Attempt 3 of 6",
		"value, caption",
	],
];

const PUNCTUATION: [string, string, string][] = [
	["Quotes", "“a quoted title”", "U+201C U+201D, never U+0022"],
	["Apostrophe", "the author’s name", "U+2019, never U+0027"],
	["Em dash", "Item #142 — not found", "U+2014, unspaced, parenthetical"],
	["Ellipsis", "Loading…", "U+2026, never three dots"],
	["Ordinals", "1st, 2nd, 4th", "plain letters, never a sup"],
	["Number sign", "#142", "U+0023, and no space after"],
	["Percent", "9%", "closed up, no space before"],
];

export function TypographyDoc() {
	return (
		<Doc
			id="typography"
			name="Typography"
			usage="Two families, two weights, eight steps. Everything else follows."
		>
			<Demo
				title="Families"
				stack
				footer={
					<>
						Untitled Sans, Klim Type Foundry. <b>Licence not acquired</b>, files
						outside the repository. Served locally: no third-party request, no
						IP address leak. Monospace: system stack, no download.
						<br />
						<br />
						<b>Boundary</b> — what a reader reads goes in the sans, and
						monospace is reserved for what they copy back verbatim: a package
						name, a path, a field. Labels and annotations wear the sans too, in
						the kit's own register.
						<br />
						<br />
						<b>Product digits</b> — sans, plus <code>tabular-nums</code>. Never
						the mono.
					</>
				}
			>
				{FAMILIES.map((f) => (
					<div key={f.token} className="flex flex-col gap-1">
						<div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
							<span className={`text-[1.3125rem] ${f.sample}`}>{f.name}</span>
							<Caption>{f.token}</Caption>
							<span className="text-[0.75rem] text-muted-foreground">
								{f.weights}
							</span>
						</div>
						<p className="max-w-[58ch] text-[0.8125rem]">{f.yes}</p>
						<p className="max-w-[58ch] text-[0.8125rem] text-muted-foreground">
							{f.no}
						</p>
					</div>
				))}
			</Demo>

			<Demo
				title="Weights"
				stack
				footer={
					<>
						Two loaded, no italic. A missing weight is synthesised or rounded to
						its neighbour depending on the engine, so a weight absent from this
						table is not a weight, it is a smear.
						<br />
						<br />
						<b>Hierarchy comes from the size and the tracking</b>, never from a
						heavier face. 700 was the heading weight and is no longer loaded: at
						30 px with tight tracking it read as shouting, and what it bought
						over 500 was noise. <code>font-bold</code> is out of the vocabulary,
						in the product as in this catalog.
						<br />
						<br />
						Preflight sends <code>b</code> and <code>strong</code> to{" "}
						<code>bolder</code>, which no file answers. The base layer holds
						them at 500.
					</>
				}
			>
				{WEIGHTS.map(([w, cls, role]) => (
					<div key={w} className="flex items-baseline gap-4">
						<Caption className="w-10 shrink-0" data-numeric>
							{w}
						</Caption>
						<span className={`w-40 shrink-0 text-[1.0625rem] ${cls}`}>
							{APP.name}
						</span>
						<Caption>{role}</Caption>
					</div>
				))}
			</Demo>

			<Demo
				title="Scale"
				stack
				footer={
					<>
						Eight steps, one role each. A step without a role gets duplicated.
						<br />
						<br />
						<b>State</b> — 18 sizes in use, 11 of them between 10 and 17 px.
						Origin: <code>components/ui/</code>, unharmonised. No{" "}
						<code>--text-*</code> in <code>@theme</code>, so nothing bounds the
						next addition.
					</>
				}
			>
				{SCALE.map(([px, cls, text, role]) => (
					<div
						key={`${px}-${role}`}
						className="flex flex-wrap items-baseline gap-x-4 gap-y-1"
					>
						<Caption className="w-10 shrink-0" data-numeric>
							{px}
						</Caption>
						<span className={`min-w-0 flex-1 ${cls}`}>{text}</span>
						<Caption className="w-40 shrink-0">{role}</Caption>
					</div>
				))}
			</Demo>

			<Demo
				title="Line height"
				stack
				footer={
					<>
						Unitless. Heading 1.1, body 1.5 to 1.6.{" "}
						<b>Three lines or more: 1.4 minimum.</b>
						<br />
						<br />
						<b>Fixed</b> — three <code>leading-none</code> on multiline
						headings. Kept on the button, which <code>whitespace-nowrap</code>{" "}
						holds to one line.
					</>
				}
			>
				<Narrow>
					<div className="rounded-md bg-surface-raised p-4">
						<Caption className="mb-2 block">1.1</Caption>
						<p className="font-medium text-[1.3125rem] leading-[1.1] tracking-tight">
							One heading, at the size a screen leads with
						</p>
					</div>
					<div className="rounded-md bg-surface-raised p-4">
						<Caption className="mb-2 block">1.6</Caption>
						<p className="text-[0.9375rem] leading-[1.6]">
							Two or three lines of body copy, set at the size and the leading
							this direction uses for anything a reader actually reads.
						</p>
					</div>
					<div className="rounded-md bg-surface-raised p-4">
						<Caption className="mb-2 block">1.1 over three lines</Caption>
						<p className="text-[0.9375rem] leading-[1.1]">
							Two or three lines of body copy, set at the size and the leading
							this direction uses for anything a reader actually reads.
						</p>
					</div>
				</Narrow>
			</Demo>

			<Demo
				title="Letter spacing"
				stack
				footer="Negative above 21 px. Positive on caps below 12 px. Nothing in between."
			>
				<Narrow className="max-w-lg">
					<p className="font-medium text-3xl tracking-tight">30 px, -0.025em</p>
					<p className="font-medium text-3xl">30 px, none</p>
					<p className="text-[0.9375rem]">15 px, none</p>
					{/* Two specimens of the caps register, not annotations: they
					    demonstrate positive tracking on small caps, the one place
					    tracking earns its keep. */}
					<span className="font-mono text-[0.625rem] uppercase tracking-[0.09em]">
						10 px caps, +0.09em
					</span>
					<span className="font-mono text-[0.625rem] text-muted-foreground uppercase">
						10 px caps, none
					</span>
				</Narrow>
			</Demo>

			<Demo
				title="Tabular figures"
				stack
				footer={
					<>
						<code>[data-numeric]</code> sets{" "}
						<code>font-variant-numeric: tabular-nums</code>. An attribute rather
						than a class: it is a property of the content.
						<br />
						<br />
						<b>Targets</b> — countdown, durations, day number, attempt index,
						breakdown.
					</>
				}
			>
				<Narrow>
					<div className="rounded-md bg-surface-raised p-4">
						<Caption className="mb-2 block">without</Caption>
						<div className="flex flex-col gap-1 text-[1.0625rem]">
							<span>23:59:04</span>
							<span>11:11:11</span>
							<span>08:00:00</span>
						</div>
					</div>
					<div className="rounded-md bg-surface-raised p-4" data-numeric>
						<Caption className="mb-2 block">with</Caption>
						<div className="flex flex-col gap-1 text-[1.0625rem]">
							<span>23:59:04</span>
							<span>11:11:11</span>
							<span>08:00:00</span>
						</div>
					</div>
				</Narrow>
			</Demo>

			<Demo
				title="Measure"
				stack
				footer={
					<>
						Target 60 to 75 characters. Catalog prose capped at{" "}
						<code>64ch</code>.
						<br />
						<br />
						<b>State</b> — the product lands around 57 characters as a side
						effect of its column, not by rule.
					</>
				}
			>
				<div className="flex flex-col gap-4">
					<div>
						<Caption className="mb-2 block">no cap</Caption>
						<p className="text-[0.9375rem] leading-[1.6]">
							One track a day, the same for everyone, and six attempts to read
							it. The line lasts about one second on the first pass, then two,
							four, seven, eleven and sixteen. Every skip and every wrong guess
							lengthens what you hear.
						</p>
					</div>
					<div>
						<Caption className="mb-2 block">64ch</Caption>
						<p className="max-w-[64ch] text-[0.9375rem] leading-[1.6]">
							One track a day, the same for everyone, and six attempts to read
							it. The line lasts about one second on the first pass, then two,
							four, seven, eleven and sixteen. Every skip and every wrong guess
							lengthens what you hear.
						</p>
					</div>
				</div>
			</Demo>

			<Demo
				title="Wrapping"
				stack
				footer={
					<>
						<code>text-balance</code> on headings, four lines at most.{" "}
						<code>text-pretty</code> on descriptions.
						<br />
						<br />
						<b>State</b> — five <code>text-balance</code> sitting on
						descriptions, none on a heading. Inverted.
					</>
				}
			>
				<Narrow className="max-w-lg">
					<div className="rounded-md bg-surface-raised p-4">
						<Caption className="mb-2 block">without</Caption>
						<p className="font-medium text-[1.3125rem] tracking-tight">
							Today's track is the same one for everybody
						</p>
					</div>
					<div className="rounded-md bg-surface-raised p-4">
						<Caption className="mb-2 block">balance</Caption>
						<p className="text-balance font-medium text-[1.3125rem] tracking-tight">
							Today's track is the same one for everybody
						</p>
					</div>
					<div className="rounded-md bg-surface-raised p-4">
						<Caption className="mb-2 block">pretty</Caption>
						<p className="text-pretty text-[0.84375rem] text-muted-foreground leading-[1.6]">
							One game a day, and no button to play again.
						</p>
					</div>
				</Narrow>
			</Demo>

			<Demo
				title="Truncation"
				stack
				footer={
					<>
						<code>truncate</code> on one line, <code>line-clamp-n</code> beyond.
						Hidden text must stay reachable.
						<br />
						<br />
						<b>State</b> — suggestions with no truncation, row height unbounded.
					</>
				}
			>
				<Narrow>
					<div className="rounded-md bg-surface-raised p-4">
						<Caption className="mb-2 block">truncate</Caption>
						<p className="truncate text-[0.9375rem]">
							A particularly long label that will never fit in the product's
							column
						</p>
					</div>
					<div className="rounded-md bg-surface-raised p-4">
						<Caption className="mb-2 block">line-clamp-2</Caption>
						<p className="line-clamp-2 text-[0.9375rem]">
							A particularly long label that will never fit in the product's
							column, and that keeps going well beyond what two lines can hold.
						</p>
					</div>
				</Narrow>
			</Demo>

			<Demo
				title="Fields at 16 px"
				stack
				footer={
					<>
						iOS Safari zooms the page below 16 px, with no way back.{" "}
						<code>maximum-scale=1</code> is ruled out: it blocks pinch zoom and
						fails the accessibility criteria.
						<br />
						<br />
						<b>Fixed</b> — four fields on{" "}
						<code>text-base md:text-[0.9375rem]</code>. 16 px under a thumb, 15
						px under a mouse.
					</>
				}
			>
				<Narrow>
					<Label htmlFor="typo-input">Guess a track</Label>
					<Input id="typo-input" placeholder="Search" />
				</Narrow>
			</Demo>

			<Demo
				title="Punctuation"
				stack
				footer={
					<>
						This section documents the typography of the shipped interface, and
						it used to document French: guillemets, a narrow no-break space
						before <code>%</code>, precomposed ordinals like <code>1ʳᵉ</code>.
						None of that ships now. The set below is what replaced it, and two
						of the rules are the inverse of the ones they succeed.
						<br />
						<br />
						<b>No space before the sign, and none before a colon.</b> French
						demanded one in both places and the code enforced it with a token —
						see <code>percentLabel</code> in{" "}
						<code>convex/rules/ranking.ts</code>, which kept the rule when the
						rule reversed, because what made it a token was never the space.
						<br />
						<br />
						<b>Exposed case</b> — the "no match" message wraps the reader's
						input, of unknown length.
					</>
				}
			>
				<Narrow className="max-w-lg">
					{PUNCTUATION.map(([nom, exemple, regle]) => (
						<div
							key={nom}
							className="flex flex-wrap items-baseline gap-x-4 gap-y-1"
						>
							<Caption className="w-24 shrink-0">{nom}</Caption>
							<span className="min-w-0 flex-1 text-[0.9375rem]">{exemple}</span>
							<Caption>{regle}</Caption>
						</div>
					))}
				</Narrow>
			</Demo>

			<Demo
				title="The interpunct"
				footer={
					<>
						Forbidden everywhere: interface, comments, documentation, commits.
						It substitutes a character for a layout decision.
						<br />
						<br />
						<b>Replace with</b> — a layout if the items sit side by side, a
						comma inside an enumeration, a list if it is one, nothing at all if
						the information did not deserve the line.
						<br />
						<br />
						<b>Fixed</b> — six occurrences removed from <code>docs/</code>.
					</>
				}
			/>

			<Demo
				title="Case"
				stack
				footer="Sentence case in the source, buttons included. Uppercase through text-transform only."
			>
				<Narrow>
					<span className="text-[0.9375rem]">The dominant action</span>
					<span className="text-[0.9375rem] uppercase">
						The dominant action
					</span>
				</Narrow>
			</Demo>

			<Demo
				title="Smoothing and selection"
				footer={
					<>
						<code>-webkit-font-smoothing: antialiased</code> and{" "}
						<code>-moz-osx-font-smoothing: grayscale</code> on the root. The
						second was missing: two apparent weights depending on the browser.
						<br />
						<br />
						<code>::selection</code> takes <code>--selection</code>. Without it,
						the browser blue, the one saturated colour in the interface nobody
						chose.
					</>
				}
			/>
		</Doc>
	);
}

/**
 * The bare specimen.
 *
 * Kept apart from the chapter: this one shows the drawing, with no comment
 * standing between the eye and the typeface.
 */
export function Specimen() {
	return (
		<Doc
			id="specimen"
			name="Specimen"
			usage="The typeface alone. To be read, not analysed."
		>
			<Demo title="Pangram" stack>
				<Narrow className="max-w-lg">
					<p className="font-medium text-3xl leading-[1.15] tracking-tight">
						The quick brown fox jumps over the lazy dog
					</p>
					<p className="font-medium text-[1.3125rem] leading-[1.3]">
						The quick brown fox jumps over the lazy dog
					</p>
					<p className="text-[0.9375rem] leading-[1.6]">
						The quick brown fox jumps over the lazy dog, and every letter with
						it. The catalogue stays French, so the accents still have to be
						there: Édith, La bohème, Aznavour, Cœur, Noël, çà et là.
					</p>
				</Narrow>
			</Demo>

			<Demo
				title="Character set"
				stack
				footer="A missing glyph is replaced by the fallback without warning, and shows immediately."
			>
				<Narrow className="max-w-lg">
					<p className="text-[1.3125rem]" data-numeric>
						0123456789
					</p>
					<p className="text-[0.9375rem]">
						“ ” ’ — … # % à â ä ç é è ê ë î ï ô ö ù û ü ÿ æ œ
					</p>
					<Note>
						Everything above must exist in the file. The accented range stays on
						the list even though the interface is English: the catalogue is its
						own language, and a proper noun is what a reader reads on the
						screen.
					</Note>
				</Narrow>
			</Demo>
		</Doc>
	);
}
