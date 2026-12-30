import type { ReactNode } from "react";
import { cn } from "../lib/cn";

/**
 * A short label for what something is: a type, a role, a scope. It has one look on purpose.
 * How something is doing is a `Status`, whose dot carries the color.
 */
export function Tag({ children, className }: { children: ReactNode; className?: string }) {
	return (
		<span
			data-slot="tag"
			className={cn(
				"inline-flex items-center whitespace-nowrap rounded-full bg-chorus-hover px-2.5 py-0.5 font-chorus text-xs font-bold leading-4 text-chorus-ink",
				className,
			)}
		>
			{children}
		</span>
	);
}
