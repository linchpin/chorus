import { describe, expect, it } from "vitest";
import { brandStyle, contrastRatio, DEFAULT_BRAND, defineBrand } from "./brand";

describe("contrastRatio", () => {
	it("measures black on white at 21:1 and a color on itself at 1:1", () => {
		expect(contrastRatio("#ffffff", "#000000")).toBeCloseTo(21, 5);
		expect(contrastRatio("#14164A", "#14164A")).toBeCloseTo(1, 5);
	});

	it("is the same whichever color comes first", () => {
		expect(contrastRatio("#3fc1d0", "#ffffff")).toBeCloseTo(
			contrastRatio("#ffffff", "#3fc1d0"),
			10,
		);
	});

	it("matches the measured value for Linchpin Blue on white", () => {
		expect(contrastRatio("#ffffff", "#3fc1d0")).toBeCloseTo(2.15, 2);
	});
});

describe("defineBrand", () => {
	it("keeps both stops of a gradient", () => {
		expect(defineBrand({ deep: "#14164A", deepEnd: "#2E2F8A" })).toEqual({
			deep: "#14164A",
			deepEnd: "#2E2F8A",
		});
	});

	it("gives a single stop a flat header", () => {
		expect(defineBrand({ deep: "#0A123E" })).toEqual({ deep: "#0A123E", deepEnd: "#0A123E" });
	});

	it("freezes the brand so a screen cannot repaint another's", () => {
		expect(Object.isFrozen(defineBrand({ deep: "#0A123E" }))).toBe(true);
	});

	it("refuses a value that is not a six-digit hex color", () => {
		expect(() => defineBrand({ deep: "indigo" })).toThrow(/deep must be a six-digit hex color/);
		expect(() => defineBrand({ deep: "#123" })).toThrow(TypeError);
	});

	it("refuses a stop too light to carry white text, and says by how much", () => {
		expect(() => defineBrand({ deep: "#14164A", deepEnd: "#3FC1D0" })).toThrow(
			/white text on deepEnd #3FC1D0 measures 2\.15:1/,
		);
	});

	it("defaults to my.linchpin.com's header", () => {
		expect(DEFAULT_BRAND).toEqual({ deep: "#0A123E", deepEnd: "#1B4475" });
	});
});

describe("brandStyle", () => {
	it("publishes the stops as the custom properties the theme reads", () => {
		expect(brandStyle(defineBrand({ deep: "#14164A", deepEnd: "#2E2F8A" }))).toEqual({
			"--chorus-brand-deep": "#14164A",
			"--chorus-brand-deep-end": "#2E2F8A",
		});
	});
});
