import { type ReactNode, useId } from "react";
import { cn } from "../lib/cn";

export interface SectionProps {
	/** The section's `<h2>`. */
	title: ReactNode;
	/** One sentence on what the section is for. */
	description?: ReactNode;
	/** The section's own verbs. The page's main action belongs in `PageHeader`. */
	actions?: ReactNode;
	children?: ReactNode;
	className?: string;
}

/**
 * A titled part of a page, flat on the shell's white panel. The panel is already the surface,
 * so a section has no box of its own: stack them in `Sections`, which rules between them.
 */
export function Section({ title, description, actions, children, className }: SectionProps) {
	const titleId = useId();
	return (
		<section
			data-slot="section"
			aria-labelledby={titleId}
			className={cn("flex min-w-0 flex-col gap-4 font-chorus", className)}
		>
			<div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
				<div className="flex min-w-0 flex-col gap-1">
					<h2 id={titleId} className="m-0 text-xl font-extrabold leading-7 text-chorus-ink">
						{title}
					</h2>
					{description ? (
						<p className="m-0 max-w-[72ch] text-sm leading-5 text-chorus-muted">{description}</p>
					) : null}
				</div>
				{actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
			</div>
			{children}
		</section>
	);
}

/** Sections in a column, 32px apart with a hairline between. */
export function Sections({ children, className }: { children: ReactNode; className?: string }) {
	return (
		<div
			data-slot="sections"
			className={cn(
				"flex min-w-0 flex-col gap-8 [&>*+*]:border-t [&>*+*]:border-chorus-line [&>*+*]:pt-8",
				className,
			)}
		>
			{children}
		</div>
	);
}

export interface FactsProps {
	items: { label: string; value: ReactNode }[];
	className?: string;
}

/** Read-only facts as label and value pairs. In a narrow column the labels sit on top. */
export function Facts({ items, className }: FactsProps) {
	return (
		<div data-slot="facts" className={cn("@container font-chorus", className)}>
			<dl className="m-0 grid gap-x-6 text-sm leading-5 @xs:grid-cols-[max-content_1fr] @xs:gap-y-3">
				{items.map((item) => (
					<div key={item.label} className="contents">
						<dt className="font-medium text-chorus-muted">{item.label}</dt>
						<dd className="m-0 mb-3 min-w-0 break-words text-chorus-ink @xs:mb-0">{item.value}</dd>
					</div>
				))}
			</dl>
		</div>
	);
}
