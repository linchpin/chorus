import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Button } from "./button";
import { LinchpinLogo } from "./linchpin-logo";
import { PageHeader } from "./page-header";

describe("PageHeader", () => {
	it("gives the page its one heading, a sentence, and its actions", () => {
		render(
			<PageHeader
				title="Runs"
				description="Every run in Demo Workspace from the last 7 days, newest first."
				actions={<Button>Run tests</Button>}
			/>,
		);
		expect(screen.getByRole("heading", { level: 1, name: "Runs" })).toBeTruthy();
		expect(screen.getByText(/newest first/)).toBeTruthy();
		expect(screen.getByRole("button", { name: "Run tests" })).toBeTruthy();
	});

	it("draws nothing for actions it was not given", () => {
		const { container } = render(<PageHeader title="Runs" />);
		expect(container.querySelectorAll("p").length).toBe(0);
		expect(container.querySelector('[data-slot="page-header"]')?.children.length).toBe(1);
	});
});

describe("LinchpinLogo", () => {
	it("is hidden from assistive tech when it has no name", () => {
		const { container } = render(<LinchpinLogo />);
		expect(container.querySelector("svg")?.getAttribute("aria-hidden")).toBe("true");
	});

	it("is an image named by its title", () => {
		render(<LinchpinLogo title="Linchpin" />);
		expect(screen.getByRole("img", { name: "Linchpin" })).toBeTruthy();
	});

	it("keeps the ring Linchpin Blue on a dark header", () => {
		const { container } = render(<LinchpinLogo tone="on-dark" />);
		const fills = [...container.querySelectorAll("path")].map((path) => path.getAttribute("class"));
		expect(fills).toContain("fill-white");
		expect(fills).toContain("fill-chorus-blue");
	});

	it("draws the brandmark alone in the mark variant", () => {
		const { container } = render(<LinchpinLogo variant="mark" />);
		expect(container.querySelector("svg")?.getAttribute("viewBox")).toBe("0 0 81 80");
	});
});
