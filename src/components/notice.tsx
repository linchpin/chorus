import { CircleAlert, CircleCheck, Info, TriangleAlert, X } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "../lib/cn";

export type NoticeTone = "info" | "success" | "attention" | "failure";

/** A bar in the tone's color holds the icon, and the border matches it. The words stay in ink. */
const TONES = {
	info: {
		border: "border-chorus-notice",
		bar: "bg-chorus-notice text-white",
		icon: Info,
	},
	success: {
		border: "border-chorus-notice",
		bar: "bg-chorus-notice text-white",
		icon: CircleCheck,
	},
	attention: {
		border: "border-chorus-attention",
		bar: "bg-chorus-attention text-chorus-ink",
		icon: TriangleAlert,
	},
	failure: {
		border: "border-chorus-flare",
		bar: "bg-chorus-flare text-white",
		icon: CircleAlert,
	},
} as const;

export interface NoticeProps {
	tone?: NoticeTone;
	children: ReactNode;
	/** Shows a dismiss button. */
	onDismiss?: () => void;
	className?: string;
}

/**
 * One message about the page or what the reader just did. A failure interrupts a screen
 * reader; anything else waits its turn.
 */
export function Notice({ tone = "info", children, onDismiss, className }: NoticeProps) {
	const { border, bar, icon: Icon } = TONES[tone];
	return (
		<div
			data-slot="notice"
			data-tone={tone}
			role={tone === "failure" ? "alert" : "status"}
			className={cn(
				"flex overflow-hidden rounded-chorus-sm border-2 bg-chorus-surface font-chorus text-sm leading-5 text-chorus-ink",
				border,
				className,
			)}
		>
			<span className={cn("flex w-10 shrink-0 justify-center py-3", bar)}>
				<Icon aria-hidden="true" className="size-5" />
			</span>
			<div className="min-w-0 flex-1 break-words px-4 py-3">{children}</div>
			{onDismiss ? (
				<button
					type="button"
					onClick={onDismiss}
					aria-label="Dismiss"
					className="mt-2 mr-2 flex size-7 shrink-0 items-center justify-center rounded-full text-chorus-muted transition-colors hover:bg-chorus-hover hover:text-chorus-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-chorus-focus"
				>
					<X aria-hidden="true" className="size-4" />
				</button>
			) : null}
		</div>
	);
}
