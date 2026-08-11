import { APP } from "#/app.config.ts";
import { Button } from "#/components/ui/button.tsx";

/**
 * One screen for every way the product can fail to show you a page.
 *
 * It was two screens with one shape between them — a heading, a sentence, a
 * button — which is the shape of every framework's default error page and says
 * nothing about this product. It was also missing the only fact the page holds:
 * the code. A reader who has to report the problem, or search it, has nothing to
 * quote.
 *
 * **The code is the dominant element**, the way the listen button is on the game
 * screen and for the same reason: one thing per screen earns the weight. It is
 * set on `--track`, a progress bar's unspent tone — a step of lightness rather than
 * a colour, which is how this direction separates everything. Large and quiet: a
 * field the eye lands on first and reads past, not a shout.
 *
 * `data-numeric` because these are figures and the product sets figures in
 * tabular. Three digits at 88 px would otherwise sit on proportional widths, and
 * `404` and `503` would not occupy the same box.
 *
 * **The way out is a document request, `<a href>` and not a `<Link>`.** This is
 * the one place the product deliberately reloads. A client-side navigation keeps
 * the running application alive, and on `500` the running application is the
 * thing that just broke — the same bad state would follow the reader to the home
 * screen and take it down too. A full request rebuilds from the first byte.
 */

export type FailureCode = 404 | 500 | 503;

const COPY: Record<FailureCode, { title: string; message?: string }> = {
	404: {
		title: "Page not found",
		message: "Nothing is at this address.",
	},
	// No message. The two buttons below are the instruction, and a sentence
	// telling you to press the button you can already see is the padding this
	// screen had before.
	500: { title: "This page did not load" },
	503: {
		title: `${APP.name} is unreachable`,
		message: "The server is not responding. Try again in a moment.",
	},
};

export function FailureView({
	code,
	onRetry,
	detail,
}: {
	code: FailureCode;
	/**
	 * TanStack's own `reset`, so the button re-runs what failed rather than
	 * miming a retry. Absent on `404`, where there is nothing to run again.
	 */
	onRetry?: () => void;
	/**
	 * The technical message, in development only.
	 *
	 * `docs/ux.md` asks that an error say what to do rather than what failed, and
	 * that rule is written for the reader. It is not a reason to send whoever has
	 * to fix it to the console, so the route passes this behind
	 * `import.meta.env.DEV` and the decision stays at the route.
	 */
	detail?: string | null;
}) {
	const { title, message } = COPY[code];

	return (
		<>
			<header className="flex flex-col gap-2">
				{/* `leading-none` and a negative letter-spacing: at this size the
				    default line box adds a third of a line of air above the digits, and
				    the gap below the block stops being the gap you set. */}
				<p
					data-numeric
					className="font-medium text-[5.5rem] text-track leading-none tracking-[-0.05em]"
				>
					{code}
				</p>
				<h1 className="font-medium text-2xl tracking-tight">{title}</h1>
				{message && <p className="text-muted-foreground">{message}</p>}
			</header>

			{onRetry ? (
				<Button size="default" onClick={onRetry}>
					Try again
				</Button>
			) : (
				<Button size="default" asChild>
					<a href="/">Back to home</a>
				</Button>
			)}

			{/* The second way out, and only when the first one is the retry. One white
			    pill per screen, and it goes to what the reader can do right now. */}
			{onRetry && (
				<a href="/" className="text-muted-foreground text-sm underline">
					Back to home
				</a>
			)}

			{detail && (
				// The scaffolding register, monospace, the way `/design` marks
				// everything that is not the product. A reader never reaches this
				// block; whoever has to fix it should not open a console to find out
				// which error they are looking at.
				<p className="overflow-x-auto whitespace-pre-wrap rounded-md bg-surface-raised p-3 font-mono text-[0.6875rem] text-muted-foreground">
					{detail}
				</p>
			)}
		</>
	);
}
