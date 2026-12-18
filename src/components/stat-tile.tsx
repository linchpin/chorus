import { ChevronRight } from "lucide-react";
import { type ReactNode, useContext } from "react";
import { cn } from "../lib/cn";
import { ShellContext } from "./shell/context";
import type { StatusTone } from "./status";

const DOTS: Record<StatusTone, string> = {
	success: "bg-chorus-up",
	failure: "bg-chorus-down",
	attention: "bg-chorus-attention",
	running: "bg-chorus-running",
	idle: "bg-chorus-idle",
};

export interface StatTileProps {
	label: ReactNode;
	/** The count or figure itself. One size for every tile on every screen. */
	value: ReactNode;
	/** One line under the figure: what it counts, or what clicking shows. */
	detail?: ReactNode;
	/** A ringed status dot before the label, for a count of failures, say. */
	tone?: StatusTone;
	/** Make the tile a filter: a count is usually a question ("which two failed?"). */
	onClick?: () => void;
	/** Marks the tile whose filter is applied. Only for tiles with `onClick`. */
	pressed?: boolean;
	/** Or make it a link to the page that answers it. */
	href?: string;
	/** The figure is still loading. */
	loading?: boolean;
	className?: string;
}

/**
 * A headline figure above a list. A tile with `onClick` is a filter for the list beneath it,
 * and one with `href` goes to the page that answers it; a tile with neither is a plain fact.
 * Tiles never lift or cast a shadow: hover and the applied filter darken the border.
 */
export function StatTile({
	label,
	value,
	detail,
	tone,
	onClick,
	pressed,
	href,
	loading = false,
	className,
}: StatTileProps) {
	const { Link } = useContext(ShellContext);
	const interactive = Boolean(onClick || href);

	const body = (
		<>
			<span className="flex items-center gap-2 text-sm font-medium text-chorus-muted">
				{tone ? (
					<span
						aria-hidden="true"
						className={cn("size-2 shrink-0 rounded-full border border-chorus-ink", DOTS[tone])}
					/>
				) : null}
				{label}
			</span>
			{/* Spaces between the parts, so the tile's name reads "Failed 2 Show the failed runs". */}{" "}
			{loading ? (
				<span
					aria-hidden="true"
					className="my-1 block h-6 w-16 rounded-chorus-sm bg-chorus-hover"
				/>
			) : (
				<span className="text-2xl font-bold leading-8 tabular-nums text-chorus-ink">{value}</span>
			)}{" "}
			{detail || interactive ? (
				<span className="flex items-center gap-1 text-xs font-medium text-chorus-muted">
					{detail ? <span className="truncate">{detail}</span> : null}
					{href ? <ChevronRight aria-hidden="true" className="size-3.5 shrink-0" /> : null}
				</span>
			) : null}
			{loading ? <span className="sr-only">Loading</span> : null}
		</>
	);

	const classes = cn(
		"flex h-full w-full flex-col gap-1 rounded-chorus-lg border bg-chorus-surface p-4 text-left font-chorus no-underline transition-colors",
		pressed ? "border-chorus-ink bg-chorus-row-hover" : "border-chorus-line",
		interactive &&
			"cursor-pointer hover:border-chorus-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-chorus-focus",
		className,
	);

	if (href) {
		return (
			<Link href={href} data-slot="stat-tile" className={classes}>
				{body}
			</Link>
		);
	}
	if (onClick) {
		return (
			<button
				type="button"
				data-slot="stat-tile"
				aria-pressed={pressed ?? false}
				onClick={onClick}
				className={classes}
			>
				{body}
			</button>
		);
	}
	return (
		<div data-slot="stat-tile" className={classes}>
			{body}
		</div>
	);
}

/** A row of tiles that wraps on narrow screens: two across on a phone, up to as many as fit. */
export function StatTiles({ children, className }: { children: ReactNode; className?: string }) {
	return (
		<div
			data-slot="stat-tiles"
			className={cn(
				"grid grid-cols-[repeat(auto-fit,minmax(min(9rem,100%),1fr))] gap-4",
				className,
			)}
		>
			{children}
		</div>
	);
}
