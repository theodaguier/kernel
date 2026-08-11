import { MagnifyingGlass } from "@phosphor-icons/react/ssr";

import { Demo, Doc, Narrow } from "#/components/design/demo.tsx";
import { Button } from "#/components/ui/button.tsx";
import { Checkbox } from "#/components/ui/checkbox.tsx";
import {
	Field,
	FieldDescription,
	FieldLabel,
	FieldLegend,
	FieldSet,
} from "#/components/ui/field.tsx";
import {
	InputGroup,
	InputGroupAddon,
	InputGroupButton,
	InputGroupInput,
	InputGroupText,
} from "#/components/ui/input-group.tsx";
import {
	InputOTP,
	InputOTPGroup,
	InputOTPSeparator,
	InputOTPSlot,
} from "#/components/ui/input-otp.tsx";
import { Label } from "#/components/ui/label.tsx";
import {
	NativeSelect,
	NativeSelectOption,
} from "#/components/ui/native-select.tsx";
import { RadioGroup, RadioGroupItem } from "#/components/ui/radio-group.tsx";
import {
	Select,
	SelectContent,
	SelectGroup,
	SelectItem,
	SelectLabel,
	SelectSeparator,
	SelectTrigger,
	SelectValue,
} from "#/components/ui/select.tsx";
import { Slider } from "#/components/ui/slider.tsx";
import { Textarea } from "#/components/ui/textarea.tsx";

export function CheckboxDoc() {
	return (
		<Doc
			id="checkbox"
			name="Checkbox"
			usage={
				<>
					Nothing calls it yet. A two-state setting uses the <code>Switch</code>{" "}
					in this product — a checkbox is for lists of choices, where several
					values coexist, not for an isolated toggle.
				</>
			}
		>
			<Demo title="States" stack>
				{[
					["cb-on", "Checked", true, false],
					["cb-off", "Unchecked", false, false],
					["cb-dis", "Disabled", false, true],
					["cb-dis-on", "Disabled, checked", true, true],
				].map(([id, label, checked, disabled]) => (
					<Field key={id as string} orientation="horizontal">
						<Checkbox
							id={id as string}
							defaultChecked={checked as boolean}
							disabled={disabled as boolean}
						/>
						<FieldLabel htmlFor={id as string} className="font-normal">
							{label as string}
						</FieldLabel>
					</Field>
				))}
			</Demo>

			<Demo title="In a group" plain stack>
				<Narrow>
					<FieldSet>
						<FieldLegend>Notifications</FieldLegend>
						<Field orientation="horizontal">
							<Checkbox id="cb-1" defaultChecked />
							<FieldLabel htmlFor="cb-1" className="font-normal">
								Daily reminder
							</FieldLabel>
						</Field>
						<Field orientation="horizontal">
							<Checkbox id="cb-2" />
							<FieldLabel htmlFor="cb-2" className="font-normal">
								Streak about to break
							</FieldLabel>
						</Field>
					</FieldSet>
				</Narrow>
			</Demo>
		</Doc>
	);
}

export function RadioGroupDoc() {
	return (
		<Doc
			id="radio-group"
			name="RadioGroup"
			usage={
				<>
					Nothing calls it yet. The game mode is picked from two cards on the
					home screen, not from a radio group: each mode carries a description
					there, which a radio cannot do without becoming a card.
				</>
			}
		>
			<Demo title="Vertical" plain stack>
				<Narrow>
					<RadioGroup defaultValue="daily">
						<Field orientation="horizontal">
							<RadioGroupItem value="daily" id="rg-1" />
							<FieldLabel htmlFor="rg-1" className="font-normal">
								Daily
							</FieldLabel>
						</Field>
						<Field orientation="horizontal">
							<RadioGroupItem value="training" id="rg-2" />
							<FieldLabel htmlFor="rg-2" className="font-normal">
								Training
							</FieldLabel>
						</Field>
						<Field orientation="horizontal" data-disabled>
							<RadioGroupItem value="duel" id="rg-3" disabled />
							<FieldLabel htmlFor="rg-3" className="font-normal">
								Duel, unavailable
							</FieldLabel>
						</Field>
					</RadioGroup>
				</Narrow>
			</Demo>
		</Doc>
	);
}

export function SelectDoc() {
	return (
		<Doc
			id="select"
			name="Select"
			usage={
				<>
					Nothing calls it yet, and it is the wrong tool for track search:{" "}
					<code>docs/ux.md</code> mandates free typing filtered from two
					characters, which a select does not do. Its place would be a setting
					with a short, closed list.
				</>
			}
		>
			<Demo title="With groups" plain stack>
				<Narrow>
					<Select defaultValue="fr">
						<SelectTrigger>
							<SelectValue placeholder="Pick a catalogue" />
						</SelectTrigger>
						<SelectContent>
							<SelectGroup>
								<SelectLabel>By region</SelectLabel>
								<SelectItem value="fr">France</SelectItem>
								<SelectItem value="int">International</SelectItem>
							</SelectGroup>
							<SelectSeparator />
							<SelectGroup>
								<SelectLabel>By decade</SelectLabel>
								<SelectItem value="90">The 1990s</SelectItem>
								<SelectItem value="00">The 2000s</SelectItem>
								<SelectItem value="10" disabled>
									The 2010s, unavailable
								</SelectItem>
							</SelectGroup>
						</SelectContent>
					</Select>
				</Narrow>
			</Demo>

			<Demo title="Disabled" plain stack>
				<Narrow>
					<Select disabled>
						<SelectTrigger>
							<SelectValue placeholder="Unavailable" />
						</SelectTrigger>
						<SelectContent />
					</Select>
				</Narrow>
			</Demo>
		</Doc>
	);
}

export function NativeSelectDoc() {
	return (
		<Doc
			id="native-select"
			name="NativeSelect"
			usage={
				<>
					The system <code>&lt;select&gt;</code>, styled rather than replaced.
					It deserves to be preferred over the previous one on mobile: the
					native iOS and Android picker is faster under a thumb than any rebuilt
					list, and that gap only widens on a small screen.
				</>
			}
		>
			<Demo title="Default" plain stack>
				<Narrow>
					<NativeSelect defaultValue="fr">
						<NativeSelectOption value="fr">France</NativeSelectOption>
						<NativeSelectOption value="int">International</NativeSelectOption>
					</NativeSelect>
					<NativeSelect disabled>
						<NativeSelectOption>Unavailable</NativeSelectOption>
					</NativeSelect>
				</Narrow>
			</Demo>
		</Doc>
	);
}

export function TextareaDoc() {
	return (
		<Doc
			id="textarea"
			name="Textarea"
			usage={
				<>
					Nothing calls it. It stays so that the multiline field, the day one
					becomes necessary, is already on the right tokens rather than being
					pulled in unstyled.
				</>
			}
		>
			<Demo title="States" plain stack>
				<Narrow>
					<Textarea placeholder="A comment" rows={3} />
					<Textarea defaultValue="Text already typed." rows={3} />
					<Textarea placeholder="Disabled" rows={2} disabled />
					<Textarea defaultValue="Rejected value" rows={2} aria-invalid />
				</Narrow>
			</Demo>
		</Doc>
	);
}

export function SliderDoc() {
	return (
		<Doc
			id="slider"
			name="Slider"
			usage={
				<>
					Nothing calls it. A slider is the right control for a value with no
					meaningful exact reading — a volume, an opacity. For anything a reader
					would want to type, it is the wrong one.
				</>
			}
		>
			<Demo title="Values" plain stack>
				<Narrow className="gap-6">
					<Slider defaultValue={[35]} max={100} step={1} />
					<Slider defaultValue={[20, 70]} max={100} step={1} />
					<Slider defaultValue={[50]} max={100} step={1} disabled />
				</Narrow>
			</Demo>
		</Doc>
	);
}

export function InputOTPDoc() {
	return (
		<Doc
			id="input-otp"
			name="InputOTP"
			usage={
				<>
					Nothing calls it. Sign-in goes through Google and a single provider;
					no one-time code is ever sent. It stays in the catalog because a code
					field is the surface where digit spacing shows the most.
				</>
			}
		>
			<Demo title="Six digits" plain stack>
				<InputOTP maxLength={6}>
					<InputOTPGroup>
						<InputOTPSlot index={0} />
						<InputOTPSlot index={1} />
						<InputOTPSlot index={2} />
					</InputOTPGroup>
					<InputOTPSeparator />
					<InputOTPGroup>
						<InputOTPSlot index={3} />
						<InputOTPSlot index={4} />
						<InputOTPSlot index={5} />
					</InputOTPGroup>
				</InputOTP>
			</Demo>
		</Doc>
	);
}

export function InputGroupDoc() {
	return (
		<Doc
			id="input-group"
			name="InputGroup"
			usage={
				<>
					The field with an icon or a button inside it. This is the right answer
					when a control must live within the input — rigging an{" "}
					<code>Input</code> with an absolutely positioned button breaks focus
					and the hit area.
				</>
			}
		>
			<Demo title="With an icon" plain stack>
				<Narrow>
					<InputGroup>
						<InputGroupAddon>
							<MagnifyingGlass weight="fill" />
						</InputGroupAddon>
						<InputGroupInput placeholder="Title or artist" />
					</InputGroup>
				</Narrow>
			</Demo>

			<Demo title="With a button and a suffix" plain stack>
				<Narrow>
					<InputGroup>
						<InputGroupInput placeholder="Guess a track" />
						<InputGroupAddon align="inline-end">
							<InputGroupButton>Submit</InputGroupButton>
						</InputGroupAddon>
					</InputGroup>
					<InputGroup>
						<InputGroupInput defaultValue="4" />
						<InputGroupAddon align="inline-end">
							<InputGroupText>seconds</InputGroupText>
						</InputGroupAddon>
					</InputGroup>
				</Narrow>
			</Demo>
		</Doc>
	);
}

export function FormDoc() {
	return (
		<Doc
			id="form"
			name="Form"
			usage={
				<>
					A wrapper around <code>react-hook-form</code>. A product whose only
					inputs are a sign-in button and one field validated server-side has no
					forms in this sense, and does not need it. It is documented for
					completeness and drags a dependency behind it, so it goes if it stays
					without a caller.
				</>
			}
		>
			<Demo
				title="No demo"
				footer={
					<>
						Mounting a form here would need state and a schema nothing uses. The
						real composition is <code>Field</code>'s, which <code>Form</code>{" "}
						merely feeds from <code>react-hook-form</code>.
					</>
				}
			/>
		</Doc>
	);
}

export function LabelExtraDoc() {
	return (
		<Doc
			id="label-extra"
			name="Label and FieldSet"
			usage="A reminder of the associations that matter to a screen reader."
		>
			<Demo title="Explicit association" plain stack>
				<Narrow>
					<FieldSet>
						<FieldLegend>Catalog</FieldLegend>
						<FieldDescription>
							It decides which tracks are drawn in training.
						</FieldDescription>
						<Field orientation="horizontal">
							<Checkbox id="lx-1" defaultChecked />
							<Label htmlFor="lx-1" className="font-normal">
								France
							</Label>
						</Field>
					</FieldSet>
					<Button variant="secondary">Save</Button>
				</Narrow>
			</Demo>
		</Doc>
	);
}
