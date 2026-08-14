import { Demo, Doc, Narrow } from "#/components/design/demo.tsx";
import {
	Field,
	FieldContent,
	FieldDescription,
	FieldError,
	FieldGroup,
	FieldLabel,
	FieldLegend,
	FieldSet,
} from "#/components/ui/field.tsx";
import { Input } from "#/components/ui/input.tsx";
import { Label } from "#/components/ui/label.tsx";
import { Switch } from "#/components/ui/switch.tsx";

export function InputDoc() {
	return (
		<Doc
			id="input"
			name="Input"
			usage={
				<>
					Where the guessed track is typed, on the game screen. It is a{" "}
					<b>recess, not a frame</b>: the upstream version draws a border on a
					transparent background, here the field is a filled surface nested in
					the card. In dark it steps up, in light it steps down, and either way
					it reads as a recess.
				</>
			}
		>
			<Demo
				title="States"
				stack
				footer={
					<>
						Invalidity goes through the text colour, never a red ring — and
						never through colour alone: <code>Field</code> carries the message
						that says what to do.
					</>
				}
			>
				<Narrow>
					<Input placeholder="Title or artist" />
					<Input defaultValue="A title already typed" />
					<Input placeholder="Disabled" disabled />
					<Input defaultValue="Rejected value" aria-invalid />
				</Narrow>
			</Demo>

			<Demo title="Types" stack>
				<Narrow>
					<Input type="email" placeholder="Email address" />
					<Input type="password" defaultValue="password" />
					<Input type="number" defaultValue={142} data-numeric />
					<Input type="search" placeholder="Search" />
				</Narrow>
			</Demo>
		</Doc>
	);
}

export function LabelDoc() {
	return (
		<Doc
			id="label"
			name="Label"
			usage={
				<>
					Installed as a dependency of <code>Field</code>. On its own it is only
					worth anything with an <code>htmlFor</code> — a label pointing at
					nothing looks correct and leaves the field with no accessible name.
				</>
			}
		>
			<Demo title="Bound to a field" stack>
				<Narrow>
					<Label htmlFor="lbl-demo">Display name</Label>
					<Input id="lbl-demo" defaultValue="Theo" />
				</Narrow>
			</Demo>
		</Doc>
	);
}

export function FieldDoc() {
	return (
		<Doc
			id="field"
			name="Field"
			usage={
				<>
					The sign-in screen will need it. <code>Field</code> assembles label,
					control, description and error with the right ARIA links — a{" "}
					<code>div</code> with a <code>space-y</code> sets none of them, and
					the error then stays invisible to a screen reader.
				</>
			}
		>
			<Demo title="Vertical, with a description" stack>
				<Narrow>
					<FieldGroup>
						<Field>
							<FieldLabel htmlFor="f-1">Display name</FieldLabel>
							<Input id="f-1" defaultValue="Theo" />
							<FieldDescription>It shows on shared games.</FieldDescription>
						</Field>
					</FieldGroup>
				</Narrow>
			</Demo>

			<Demo
				title="Required"
				note="the marker on the label, the attribute on the control"
				stack
				footer={
					<>
						They are two different things and a form needs both.{" "}
						<code>required</code> on the input is what the browser validates and
						what a screen reader announces; the asterisk is a sighted reader's
						convention with no semantics, so it is <code>aria-hidden</code> —
						announcing "star" after an announcement that already happened is
						noise. <code>FieldLabel required</code> marks, it never enforces.
						<br />
						<br />
						Two conventions, and an app picks one.{" "}
						<b>Mark every required field</b>, which is what most people expect
						and what makes requiredness answerable without reading a preamble.
						Or <b>mark the minority</b>: where nearly every field is required,
						asterisk the handful that are not, in words —{" "}
						<em>Middle name (optional)</em>. The kernel ships the marker and
						does not choose; the app says which it follows in its own{" "}
						<code>docs/ux.md</code>. There is no <code>optional</code> prop
						either way — that half is a word inside the label's own text.
					</>
				}
			>
				<Narrow>
					<FieldGroup>
						<Field>
							<FieldLabel required htmlFor="f-r1">
								Household
							</FieldLabel>
							<Input id="f-r1" required placeholder="The kitchen" />
							<FieldDescription>
								What somebody sees when you invite them.
							</FieldDescription>
						</Field>
						<Field>
							<FieldLabel htmlFor="f-r2">Nickname (optional)</FieldLabel>
							<Input id="f-r2" />
						</Field>
					</FieldGroup>
				</Narrow>
			</Demo>

			<Demo
				title="Invalid"
				note="data-invalid on Field, aria-invalid on the control"
				stack
				footer={
					<>
						The message says <b>what to do</b>, not what failed. That is the{" "}
						<code>docs/ux.md</code> rule for every error in the product.
					</>
				}
			>
				<Narrow>
					<Field data-invalid>
						<FieldLabel htmlFor="f-2">Address</FieldLabel>
						<Input id="f-2" defaultValue="theo@" aria-invalid />
						<FieldError>Add the domain after the at sign.</FieldError>
					</Field>
				</Narrow>
			</Demo>

			<Demo title="Disabled" stack>
				<Narrow>
					<Field data-disabled>
						<FieldLabel htmlFor="f-3">Email address</FieldLabel>
						<Input id="f-3" defaultValue="theo@example.com" disabled />
						<FieldDescription>
							It comes from Google and is not editable here.
						</FieldDescription>
					</Field>
				</Narrow>
			</Demo>

			<Demo
				title="Horizontal"
				stack
				footer={
					<>
						<b>A label, not a styled span.</b> Radix's <code>Switch</code>{" "}
						renders a <code>&lt;button role="switch"&gt;</code>, and{" "}
						<code>button</code> is one of HTML's labelable elements, same as{" "}
						<code>input</code>. An <code>htmlFor</code> therefore binds for
						real: it gives the control its accessible name and makes the text
						clickable. An <code>aria-label</code> only gives the first.
					</>
				}
			>
				<Narrow>
					<Field orientation="horizontal">
						<FieldContent>
							<FieldLabel htmlFor="sw-theme">Dark theme</FieldLabel>
							<FieldDescription>
								The product's default setting.
							</FieldDescription>
						</FieldContent>
						<Switch id="sw-theme" defaultChecked />
					</Field>
				</Narrow>
			</Demo>

			<Demo title="FieldSet and legend" stack>
				<Narrow>
					<FieldSet>
						<FieldLegend>Notifications</FieldLegend>
						<FieldGroup>
							<Field orientation="horizontal">
								<FieldLabel htmlFor="sw-daily">Daily reminder</FieldLabel>
								<Switch id="sw-daily" />
							</Field>
							<Field orientation="horizontal">
								<FieldLabel htmlFor="sw-streak">
									Streak about to break
								</FieldLabel>
								<Switch id="sw-streak" defaultChecked />
							</Field>
						</FieldGroup>
					</FieldSet>
				</Narrow>
			</Demo>
		</Doc>
	);
}

export function SwitchDoc() {
	return (
		<Doc
			id="switch"
			name="Switch"
			usage={
				<>
					The product's only settings screen carries three states in one control
					— <b>light</b>, <b>dark</b>, <b>system</b> — and not a pair of
					switches where one disables the other, because <b>system</b> is a peer
					of the other two and not a modifier of them. The ones in this page's
					sidebar are the same components — the demo and the control are one
					object, which is the shortest way to prove it works.
				</>
			}
		>
			<Demo title="States">
				<Switch defaultChecked aria-label="On" />
				<Switch aria-label="Off" />
				<Switch disabled aria-label="Disabled, off" />
				<Switch disabled defaultChecked aria-label="Disabled, on" />
			</Demo>

			<Demo
				title="Motion"
				note="click to watch it slide"
				stack
				footer={
					<>
						48 × 29, 23 px thumb. The motion runs through <code>translate</code>{" "}
						rather than a <code>left ↔ right</code> swap: two opposite
						properties do not interpolate, and the thumb would jump instead of
						sliding.
					</>
				}
			>
				<Switch aria-label="Motion demo" />
			</Demo>
		</Doc>
	);
}
