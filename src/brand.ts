import type { CSSProperties } from "react";

/**
 * A property's own color: the two stops of its header gradient. Only the header and the
 * selected menu row take it. Buttons, focus and statuses stay on the shared standard, so
 * every Linchpin admin reads as one family with a voice of its own.
 */
export interface BrandInput {
	/** The header's left stop, and the selected menu row. */
	deep: string;
	/** The header's right stop. Defaults to `deep`, for a flat header. */
	deepEnd?: string;
}

export interface Brand {
	readonly deep: string;
	readonly deepEnd: string;
}

const HEX = /^#[0-9a-f]{6}$/i;

/** The 4.5:1 floor for text: the header's app name and menu labels are white on the brand. */
const TEXT_FLOOR = 4.5;

function luminance(hex: string): number {
	const channel = (offset: number) => {
		const value = Number.parseInt(hex.slice(offset, offset + 2), 16) / 255;
		return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
	};
	return 0.2126 * channel(1) + 0.7152 * channel(3) + 0.0722 * channel(5);
}

/** The WCAG contrast ratio between two six-digit hex colors, from 1 to 21. */
export function contrastRatio(a: string, b: string): number {
	const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
	return (light + 0.05) / (dark + 0.05);
}

/**
 * Check and freeze a property's brand. White text sits on both stops, so each must hold it
 * at 4.5:1. A stop that cannot is refused here, where the color is chosen, rather than
 * discovered in a header nobody can read.
 */
export function defineBrand(input: BrandInput): Brand {
	const brand = { deep: input.deep, deepEnd: input.deepEnd ?? input.deep };

	for (const [key, value] of Object.entries(brand)) {
		if (typeof value !== "string" || !HEX.test(value)) {
			throw new TypeError(
				`Chorus brand: ${key} must be a six-digit hex color such as #14164A, got ${String(value)}.`,
			);
		}

		const ratio = contrastRatio("#ffffff", value);
		if (ratio < TEXT_FLOOR) {
			throw new RangeError(
				`Chorus brand: white text on ${key} ${value} measures ${ratio.toFixed(2)}:1, under the ${TEXT_FLOOR}:1 a header needs. Choose a darker shade.`,
			);
		}
	}

	return Object.freeze(brand);
}

/** my.linchpin.com's header: Night Harbor into Narragansett Navy. */
export const DEFAULT_BRAND: Brand = defineBrand({ deep: "#0A123E", deepEnd: "#1B4475" });

/** The custom properties that carry a brand, for the shell's `style` or the document root. */
export function brandStyle(brand: Brand): CSSProperties {
	return {
		"--chorus-brand-deep": brand.deep,
		"--chorus-brand-deep-end": brand.deepEnd,
	} as CSSProperties;
}
