import type { ReactNode } from "react";
import { cn } from "../lib/cn";

export type StatusTone = "success" | "failure" | "attention" | "running" | "idle";

const TONES: Record<StatusTone, string> = {
	success: "bg-chorus-up",
	failure: "bg-chorus-down",
	attention: "bg-chorus-attention",
	running: "bg-chorus-running",
	idle: "bg-chorus-idle",
};

export interface StatusProps {
	/** The hue of the dot. The word carries the meaning; the color only rides along. */
	tone?: StatusTone;
	/** A plain word such as "Failed", never a raw state such as `in_progress`. */
	children: ReactNode;
	className?: string;
}

/**
 * A status: an 8px dot ringed in ink, then the word in ink. The ring gives the dot an edge on
 * white, where the up and attention hues are too light to hold one alone.
 */
export function Status({ tone = "idle", children, className }: StatusProps) {
	return (
		<span
			data-slot="status"
			data-tone={tone}
			className={cn(
				"inline-flex items-center gap-2 whitespace-nowrap font-chorus text-sm text-chorus-ink",
				className,
			)}
		>
			<span
				aria-hidden="true"
				className={cn("size-2 shrink-0 rounded-full border border-chorus-ink", TONES[tone])}
			/>
			{children}
		</span>
	);
}
