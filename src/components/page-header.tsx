import { ArrowLeft } from "lucide-react";
import { type ReactNode, useContext } from "react";
import { cn } from "../lib/cn";
import { ShellContext } from "./shell/context";

export interface PageHeaderProps {
	/** The page's one `<h1>`. */
	title: ReactNode;
	/** One sentence on what the page is for. */
	description?: ReactNode;
	/** The list a detail page came from, linked above the title. */
	back?: { label: string; href: string };
	/** The page's verbs, right-aligned: at most one primary Button. */
	actions?: ReactNode;
	className?: string;
}

/**
 * The top of every page: the title, a sentence beneath it, and the page's actions on the
 * right. The header owns the verbs, so the page's body never opens with a toolbar of its own.
 */
export function PageHeader({ title, description, back, actions, className }: PageHeaderProps) {
	const { Link } = useContext(ShellContext);
	return (
		<div
			data-slot="page-header"
			className={cn("flex flex-wrap items-start justify-between gap-4", className)}
		>
			<div className="flex min-w-0 flex-col gap-1">
				{back ? (
					<Link
						href={back.href}
						className="mb-1 inline-flex items-center gap-1.5 self-start rounded-chorus-sm text-sm font-bold text-chorus-muted no-underline hover:text-chorus-ink hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-chorus-focus"
					>
						<ArrowLeft aria-hidden="true" className="size-4" />
						{back.label}
					</Link>
				) : null}
				<h1 className="m-0 text-[32px] font-extrabold leading-10 tracking-normal text-chorus-ink">
					{title}
				</h1>
				{description ? (
					<p className="m-0 max-w-[72ch] text-sm leading-5 text-chorus-muted">{description}</p>
				) : null}
			</div>
			{actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
		</div>
	);
}
