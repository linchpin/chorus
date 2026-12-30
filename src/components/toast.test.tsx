import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AdminShell } from "./shell/admin-shell";
import { toast } from "./toast";

const shown = () =>
	[...document.querySelectorAll('[data-slot="toast"]')].map((element) => element.textContent);

describe("toast", () => {
	beforeEach(() => {
		vi.useFakeTimers();
		render(
			<AdminShell appName="QA" navigation={[]}>
				Page
			</AdminShell>,
		);
	});
	afterEach(() => {
		act(() => vi.advanceTimersByTime(60_000));
		vi.useRealTimers();
	});

	it("shows in the shell, then leaves", () => {
		act(() => toast("Saved."));
		expect(shown()).toEqual(["Saved."]);
		act(() => vi.advanceTimersByTime(4900));
		expect(shown()).toEqual(["Saved."]);
		act(() => vi.advanceTimersByTime(200));
		expect(shown()).toEqual([]);
	});

	it("keeps a long message up for longer", () => {
		act(() => toast("a".repeat(100)));
		act(() => vi.advanceTimersByTime(8000));
		expect(shown().length).toBe(1);
	});

	it("leaves when dismissed", () => {
		act(() => toast("Saved."));
		fireEvent.click(screen.getByRole("button", { name: "Dismiss" }));
		expect(shown()).toEqual([]);
	});

	it("shows the newest three", () => {
		act(() => {
			for (const text of ["One", "Two", "Three", "Four"]) toast(text);
		});
		expect(shown()).toEqual(["Two", "Three", "Four"]);
	});
});
