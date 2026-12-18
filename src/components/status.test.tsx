import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Status } from "./status";

afterEach(cleanup);

describe("Status", () => {
	it("says the status in words, with the dot hidden from assistive tech", () => {
		const { container } = render(<Status tone="failure">Failed</Status>);
		expect(screen.getByText("Failed")).toBeTruthy();
		const dot = container.querySelector('[aria-hidden="true"]');
		expect(dot?.className).toContain("bg-chorus-down");
		expect(dot?.className).toContain("border-chorus-ink");
	});

	it("falls back to the idle hue", () => {
		const { container } = render(<Status>Waiting</Status>);
		expect(container.firstElementChild?.getAttribute("data-tone")).toBe("idle");
		expect(container.querySelector('[aria-hidden="true"]')?.className).toContain("bg-chorus-idle");
	});

	it.each([
		["success", "bg-chorus-up"],
		["running", "bg-chorus-running"],
		["attention", "bg-chorus-attention"],
	] as const)("colors a %s dot with %s", (tone, expected) => {
		const { container } = render(<Status tone={tone}>Label</Status>);
		expect(container.querySelector('[aria-hidden="true"]')?.className).toContain(expected);
	});
});
