import { describe, expect, it } from "vitest";
import { isCurrent } from "./context";

describe("isCurrent", () => {
	it("matches a menu item's own page and the pages under it", () => {
		expect(isCurrent({ href: "/runs" }, "/runs")).toBe(true);
		expect(isCurrent({ href: "/runs" }, "/runs/abc123")).toBe(true);
		expect(isCurrent({ href: "/runs/" }, "/runs/abc123")).toBe(true);
	});

	it("does not match a page that only shares a prefix", () => {
		expect(isCurrent({ href: "/runs" }, "/runset")).toBe(false);
	});

	it("matches home, and an item marked end, exactly", () => {
		expect(isCurrent({ href: "/" }, "/runs")).toBe(false);
		expect(isCurrent({ href: "/" }, "/")).toBe(true);
		expect(isCurrent({ href: "/w/acme", end: true }, "/w/acme/runs")).toBe(false);
	});

	it("lets an explicit flag win, and matches nothing without a path", () => {
		expect(isCurrent({ href: "/runs", current: false }, "/runs")).toBe(false);
		expect(isCurrent({ href: "/elsewhere", current: true }, "/runs")).toBe(true);
		expect(isCurrent({ href: "/runs" })).toBe(false);
	});
});
