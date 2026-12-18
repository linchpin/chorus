import type { SVGProps } from "react";
import { LOCKUP, MARK } from "../brand/logo-artwork";
import { cn } from "../lib/cn";

/**
 * The brand file's styles. Every tone shares one set of geometry and differs only in how
 * the ink and the ring are filled. `primary` and `on-dark` keep the ring in Linchpin Blue;
 * `white` and `black` are the single-color treatments for a surface that cannot carry it.
 */
const TONES = {
	primary: { ink: "fill-chorus-ink", accent: "fill-chorus-blue" },
	"on-dark": { ink: "fill-white", accent: "fill-chorus-blue" },
	white: { ink: "fill-white", accent: "fill-white" },
	black: { ink: "fill-chorus-ink", accent: "fill-chorus-ink" },
} as const;

export type LinchpinLogoTone = keyof typeof TONES;

export interface LinchpinLogoProps extends Omit<SVGProps<SVGSVGElement>, "children"> {
	/** `full` is the lockup, wordmark and mark; `mark` is the brandmark alone. */
	variant?: "full" | "mark";
	tone?: LinchpinLogoTone;
	/** The accessible name. Omit it when the logo sits inside a link that names itself. */
	title?: string;
}

/**
 * The Linchpin logo. Its colors come from the brand, never from the app: there is
 * deliberately no prop to repaint it, because a recolored mark misattributes the work.
 */
export function LinchpinLogo({
	variant = "full",
	tone = "primary",
	title,
	className,
	...props
}: LinchpinLogoProps) {
	const artwork = variant === "mark" ? MARK : LOCKUP;
	const colors = TONES[tone];

	return (
		<svg
			data-slot="linchpin-logo"
			viewBox={artwork.viewBox}
			xmlns="http://www.w3.org/2000/svg"
			role={title ? "img" : undefined}
			aria-label={title}
			aria-hidden={title ? undefined : true}
			focusable="false"
			className={cn("block h-6 w-auto shrink-0", className)}
			{...props}
		>
			{artwork.ink.map((d) => (
				<path key={d.slice(0, 24)} d={d} className={colors.ink} />
			))}
			{artwork.accent.map((d) => (
				<path key={d.slice(0, 24)} d={d} className={colors.accent} />
			))}
		</svg>
	);
}
