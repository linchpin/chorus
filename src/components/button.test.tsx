import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Button } from "./button";

afterEach(cleanup);

describe("Button", () => {
	it("is a pill primary button of type button by default", () => {
		render(<Button>Run tests</Button>);
		const button = screen.getByRole("button", { name: "Run tests" });
		expect(button.getAttribute("type")).toBe("button");
		expect(button.className).toContain("rounded-full");
		expect(button.className).toContain("bg-chorus-black");
		expect(button.className).toContain("h-10");
	});

	it("keeps a submit type when one is given", () => {
		render(<Button type="submit">Save</Button>);
		expect(screen.getByRole("button", { name: "Save" }).getAttribute("type")).toBe("submit");
	});

	it("draws the ghost variant with a 2px ink border", () => {
		render(
			<Button variant="ghost" size="sm">
				Columns
			</Button>,
		);
		const button = screen.getByRole("button", { name: "Columns" });
		expect(button.className).toContain("border-2");
		expect(button.className).toContain("border-chorus-ink");
		expect(button.className).toContain("h-8");
	});

	it("never lifts or casts a shadow", () => {
		render(<Button>Run tests</Button>);
		const { className } = screen.getByRole("button");
		expect(className).not.toMatch(/shadow|translate|backdrop-blur/);
	});

	it("renders its child with the button's look when asChild is set", () => {
		render(
			<Button asChild variant="ghost">
				<a href="/runs">All runs</a>
			</Button>,
		);
		const link = screen.getByRole("link", { name: "All runs" });
		expect(link.getAttribute("href")).toBe("/runs");
		expect(link.getAttribute("type")).toBeNull();
		expect(link.className).toContain("rounded-full");
	});

	it("lets the app add classes", () => {
		render(<Button className="w-full">Wide</Button>);
		expect(screen.getByRole("button").className).toContain("w-full");
	});
});
