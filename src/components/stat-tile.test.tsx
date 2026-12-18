import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { toCsv } from "./data-table/csv";
import { StatTile } from "./stat-tile";

describe("StatTile", () => {
	it("is a plain fact without an action", () => {
		const { container } = render(<StatTile label="Pass rate" value="87%" detail="Last 7 days" />);
		expect(screen.queryByRole("button")).toBeNull();
		expect(screen.queryByRole("link")).toBeNull();
		expect(container.textContent).toContain("87%");
	});

	it("is a link to the page that answers it", () => {
		render(<StatTile label="Failed" value={2} href="/runs?status=failed" />);
		expect(screen.getByRole("link", { name: /Failed 2/ }).getAttribute("href")).toBe(
			"/runs?status=failed",
		);
	});

	it("shows a ringed dot for its tone", () => {
		const { container } = render(<StatTile label="Failed" value={2} tone="failure" />);
		const dot = container.querySelector('[aria-hidden="true"]');
		expect(dot?.className).toContain("bg-chorus-down");
		expect(dot?.className).toContain("border-chorus-ink");
	});

	it("says it is loading instead of showing a stale figure", () => {
		render(<StatTile label="Runs" value={212} loading />);
		expect(screen.queryByText("212")).toBeNull();
		expect(screen.getByText("Loading")).toBeTruthy();
	});

	it("never lifts or casts a shadow", () => {
		const { container } = render(<StatTile label="Failed" value={2} onClick={() => {}} />);
		expect(container.innerHTML).not.toMatch(/shadow-|translate-y|backdrop-blur/);
	});
});

describe("toCsv", () => {
	it("quotes only the fields that need it", () => {
		expect(
			toCsv(
				["Name", "Note"],
				[
					["Shop", 'Says "hi", twice'],
					["Docs", null],
				],
			),
		).toBe('Name,Note\nShop,"Says ""hi"", twice"\nDocs,');
	});
});
