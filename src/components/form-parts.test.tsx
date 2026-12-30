import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { setStyleNonce } from "../lib/nonce";
import { Button } from "./button";
import { DataTable } from "./data-table/data-table";
import { chorusColumns } from "./data-table/features";
import { Dialog, DialogActions } from "./dialog";
import { CheckboxField, RadioField, SelectField, SwitchField, TextField } from "./field";
import { Notice } from "./notice";
import { PageHeader } from "./page-header";
import { Facts, Section, Sections } from "./section";
import { Segmented } from "./segmented";
import { AdminShell } from "./shell/admin-shell";

/** The text an element points its `aria-describedby` at. */
function describes(element: HTMLElement): string | null | undefined {
	return document.getElementById(element.getAttribute("aria-describedby") ?? "")?.textContent;
}

function Opener({ field = false, onClose = () => {} }: { field?: boolean; onClose?: () => void }) {
	const [open, setOpen] = useState(false);
	return (
		<>
			<Button onClick={() => setOpen(true)}>Open</Button>
			<Dialog
				open={open}
				onClose={() => {
					setOpen(false);
					onClose();
				}}
				title="Remove this domain?"
				description="People there can no longer sign in."
			>
				{field ? <TextField label="Reason" /> : null}
				<DialogActions>
					<Button variant="danger">Remove</Button>
				</DialogActions>
			</Dialog>
		</>
	);
}

describe("Dialog", () => {
	it("names and describes itself, and gives focus back when Escape closes it", async () => {
		const onClose = vi.fn();
		render(<Opener onClose={onClose} />);
		await userEvent.click(screen.getByRole("button", { name: "Open" }));
		const dialog = screen.getByRole("dialog", { name: "Remove this domain?" });
		expect(describes(dialog)).toBe("People there can no longer sign in.");
		// With no field, focus is on the dialog: never on the destructive button.
		expect(document.activeElement).toBe(dialog);
		await userEvent.keyboard("{Escape}");
		expect(onClose).toHaveBeenCalledOnce();
		expect(screen.queryByRole("dialog")).toBeNull();
		await waitFor(() =>
			expect(document.activeElement).toBe(screen.getByRole("button", { name: "Open" })),
		);
	});

	it("starts in the first field", async () => {
		render(<Opener field />);
		await userEvent.click(screen.getByRole("button", { name: "Open" }));
		expect(document.activeElement).toBe(screen.getByLabelText("Reason"));
	});

	it("puts the app's nonce on the style it adds while open", async () => {
		setStyleNonce("abc123");
		render(<Opener />);
		await userEvent.click(screen.getByRole("button", { name: "Open" }));
		const styles = [...document.head.querySelectorAll("style")];
		expect(styles.length).toBeGreaterThan(0);
		expect(styles.every((style) => style.getAttribute("nonce") === "abc123")).toBe(true);
	});
});

describe("fields", () => {
	it("ties the label, the hint and then the error to the input", () => {
		const { rerender } = render(<TextField label="Domain" hint="Such as example.org" />);
		const input = screen.getByLabelText("Domain");
		expect(describes(input)).toBe("Such as example.org");
		expect(input.hasAttribute("aria-invalid")).toBe(false);
		rerender(<TextField label="Domain" hint="Such as example.org" error="Enter a domain" />);
		expect(describes(input)).toBe("Enter a domain");
		expect(input.getAttribute("aria-invalid")).toBe("true");
	});

	it("offers a select's options", async () => {
		const onChange = vi.fn();
		render(
			<SelectField
				label="Role"
				defaultValue="member"
				onChange={(event) => onChange(event.target.value)}
				options={[
					{ value: "member", label: "Member" },
					{ value: "owner", label: "Owner" },
				]}
			/>,
		);
		await userEvent.selectOptions(screen.getByLabelText("Role"), "Owner");
		expect(onChange).toHaveBeenCalledWith("owner");
	});

	it("toggles from the label", async () => {
		const onCheck = vi.fn();
		const onSwitch = vi.fn();
		render(
			<>
				<CheckboxField label="Confirmed" checked={false} onCheckedChange={onCheck} />
				<SwitchField label="Guest access" hint="Off for now" checked onCheckedChange={onSwitch} />
			</>,
		);
		await userEvent.click(screen.getByText("Confirmed"));
		expect(onCheck).toHaveBeenCalledWith(true);
		await userEvent.click(screen.getByText("Guest access"));
		expect(onSwitch).toHaveBeenCalledWith(false);
		expect(describes(screen.getByRole("switch"))).toBe("Off for now");
	});

	it("picks one radio answer", async () => {
		const onValueChange = vi.fn();
		render(
			<RadioField
				legend="Who can sign in"
				value="staff"
				onValueChange={onValueChange}
				options={[
					{ value: "staff", label: "Staff" },
					{ value: "everyone", label: "Everyone", hint: "Staff and clients" },
				]}
			/>,
		);
		expect((screen.getByRole("radio", { name: "Staff" }) as HTMLInputElement).checked).toBe(true);
		await userEvent.click(screen.getByRole("radio", { name: "Everyone" }));
		expect(onValueChange).toHaveBeenCalledWith("everyone");
	});
});

describe("page parts", () => {
	it("interrupts only for a failure", () => {
		render(
			<>
				<Notice tone="success">Saved</Notice>
				<Notice tone="failure">Not saved</Notice>
			</>,
		);
		expect(screen.getByRole("status").textContent).toBe("Saved");
		expect(screen.getByRole("alert").textContent).toBe("Not saved");
	});

	it("names a section by its heading and lists its facts", () => {
		render(
			<Sections>
				<Section title="Details">
					<Facts items={[{ label: "Created", value: "May 4" }]} />
				</Section>
			</Sections>,
		);
		expect(screen.getByRole("region", { name: "Details" })).toBeTruthy();
		expect(screen.getByRole("definition").textContent).toBe("May 4");
	});

	it("marks the chosen segment", async () => {
		const onValueChange = vi.fn();
		render(
			<Segmented
				label="People"
				value="staff"
				onValueChange={onValueChange}
				options={[
					{ value: "staff", label: "Staff" },
					{ value: "client", label: "Clients" },
				]}
			/>,
		);
		expect(screen.getByRole("button", { name: "Staff" }).getAttribute("aria-pressed")).toBe("true");
		await userEvent.click(screen.getByRole("button", { name: "Clients" }));
		expect(onValueChange).toHaveBeenCalledWith("client");
	});

	it("shows a property's own logo after Linchpin's, its environment and a back link through the app's router", () => {
		render(
			<AdminShell
				appName="Identity"
				logo={<svg data-testid="own-logo" aria-hidden="true" />}
				environment="Staging"
				navigation={[]}
				linkComponent={({ href, ...props }) => <a href={href} data-router="yes" {...props} />}
			>
				<PageHeader title="Acme" back={{ label: "Clients", href: "/clients" }} />
			</AdminShell>,
		);
		expect(screen.getByTestId("own-logo")).toBeTruthy();
		// Linchpin's logo still leads.
		const linchpin = document.querySelector("[data-slot=linchpin-logo]") as Element;
		const own = screen.getByTestId("own-logo");
		expect(linchpin.compareDocumentPosition(own) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
		expect(screen.getByText("Staging")).toBeTruthy();
		expect(screen.getByRole("link", { name: "Clients" }).getAttribute("data-router")).toBe("yes");
	});
});

describe("DataTable in a page", () => {
	const column = chorusColumns<{ id: string; name: string }>();
	const columns = column.columns([
		column.accessor("name", { header: "Name" }),
		column.display({ id: "edit", cell: () => <button type="button">Edit</button> }),
	]);

	it("opens a row on click, but not from a button inside it", async () => {
		const onRowClick = vi.fn();
		render(
			<DataTable
				label="Sites"
				data={[{ id: "1", name: "Demo" }]}
				columns={columns}
				onRowClick={onRowClick}
				hideColumnsMenu
			/>,
		);
		expect(screen.queryByRole("button", { name: "Columns" })).toBeNull();
		await userEvent.click(screen.getByRole("button", { name: "Edit" }));
		expect(onRowClick).not.toHaveBeenCalled();
		await userEvent.click(screen.getByText("Demo"));
		expect(onRowClick).toHaveBeenCalledWith({ id: "1", name: "Demo" });
	});

	it("shows every row, with no paging of its own, when the server does the paging", () => {
		const data = Array.from({ length: 60 }, (_, i) => ({ id: String(i), name: `Row ${i}` }));
		const { rerender } = render(
			<DataTable label="Sites" data={data} columns={columns} paged={false} />,
		);
		expect(screen.getByText("Row 59")).toBeTruthy();
		expect(screen.getByText("60 rows")).toBeTruthy();
		expect(screen.queryByRole("button", { name: "Next page" })).toBeNull();
		rerender(
			<DataTable
				label="Sites"
				data={[...data, { id: "60", name: "Row 60" }]}
				columns={columns}
				paged={false}
			/>,
		);
		expect(screen.getByText("Row 60")).toBeTruthy();
	});
});
