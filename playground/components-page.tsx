import { useState } from "react";
import {
	Button,
	CheckboxField,
	Dialog,
	DialogActions,
	Facts,
	Notice,
	PageHeader,
	RadioField,
	Section,
	Sections,
	Segmented,
	SelectField,
	Status,
	SwitchField,
	Tag,
	TextAreaField,
	TextField,
	toast,
} from "../src";

export function ComponentsPage() {
	const [open, setOpen] = useState(false);
	const [on, setOn] = useState(true);
	const [agreed, setAgreed] = useState(false);
	const [who, setWho] = useState<"staff" | "everyone">("staff");
	const [view, setView] = useState<"staff" | "clients">("staff");

	return (
		<>
			<PageHeader
				title="Components"
				description="Every form and page part, in one place."
				back={{ label: "Runs", href: "/runs" }}
				actions={<Button onClick={() => setOpen(true)}>Open dialog</Button>}
			/>
			<Sections>
				<Section title="Notices" description="One message about the page, or what just happened.">
					<Notice>Runs start every hour.</Notice>
					<Notice tone="success" onDismiss={() => {}}>
						Saved.
					</Notice>
					<Notice tone="attention">The sync is off here.</Notice>
					<Notice tone="failure">That didn't save. Try again.</Notice>
				</Section>
				<Section title="Toasts" description="That worked. Said once, then gone.">
					<div className="flex gap-2">
						<Button variant="ghost" onClick={() => toast("Access updated.")}>
							Short
						</Button>
						<Button
							variant="ghost"
							onClick={() =>
								toast("Signed out everywhere. Apps that support back-channel logout were told too.")
							}
						>
							Long
						</Button>
					</div>
				</Section>
				<Section title="Fields">
					<div className="flex max-w-md flex-col gap-4">
						<TextField label="Name" placeholder="Checkout" hint="Shown in every list." />
						<TextField label="Email" defaultValue="nope" error="Enter an email address." />
						<TextAreaField label="URLs" hint="One per line." />
						<SelectField
							label="Role"
							options={[
								{ value: "member", label: "Member" },
								{ value: "owner", label: "Owner" },
							]}
						/>
						<SwitchField
							label="Run every night"
							hint="At 2 AM."
							checked={on}
							onCheckedChange={setOn}
						/>
						<CheckboxField
							label="I checked the results"
							checked={agreed}
							onCheckedChange={setAgreed}
						/>
						<RadioField
							legend="Who can see it"
							value={who}
							onValueChange={setWho}
							options={[
								{ value: "staff", label: "Staff" },
								{ value: "everyone", label: "Everyone", hint: "Staff and clients." },
							]}
						/>
					</div>
				</Section>
				<Section title="Facts" actions={<Button variant="ghost">Edit</Button>}>
					<Segmented
						label="People"
						value={view}
						onValueChange={setView}
						options={[
							{ value: "staff", label: "Staff" },
							{ value: "clients", label: "Clients" },
						]}
					/>
					<Facts
						items={[
							{ label: "Status", value: <Status tone="success">Active</Status> },
							{ label: "Type", value: <Tag>Staging</Tag> },
							{ label: "Created", value: "May 4, 2026" },
						]}
					/>
				</Section>
			</Sections>
			<Dialog
				open={open}
				onClose={() => setOpen(false)}
				title="Remove this project?"
				description="Its runs are deleted too."
			>
				<TextField label="Reason" />
				<DialogActions>
					<Button variant="ghost" onClick={() => setOpen(false)}>
						Cancel
					</Button>
					<Button variant="danger" onClick={() => setOpen(false)}>
						Remove project
					</Button>
				</DialogActions>
			</Dialog>
		</>
	);
}
