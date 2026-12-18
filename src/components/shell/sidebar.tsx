import * as Tooltip from "@radix-ui/react-tooltip";
import { PanelLeft } from "lucide-react";
import { type ComponentProps, type ReactNode, useContext, useId } from "react";
import { cn } from "../../lib/cn";
import { isCurrent, ShellContext } from "./context";
import type { NavGroup, NavItem } from "./types";

/**
 * The menu's rows are rounded rectangles, the one place in Chorus that is not a pill: a
 * pill-shaped row reads as a button. The selected row takes the property's deep color.
 */
const ROW = "flex h-10 items-center gap-3 rounded-chorus-md px-3 text-sm transition-colors";

function NavLink({ item, currentPath }: { item: NavItem; currentPath?: string }) {
	const { collapsed, inSheet, closeSheet, Link } = useContext(ShellContext);
	const current = isCurrent(item, currentPath);
	const Icon = item.icon;
	const folded = collapsed && !inSheet;

	const link = (
		<Link
			href={item.href}
			aria-current={current ? "page" : undefined}
			onClick={closeSheet}
			className={cn(
				ROW,
				"focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-chorus-focus",
				current
					? "bg-chorus-brand-deep font-bold text-white"
					: "text-chorus-ink hover:bg-chorus-hover",
				folded && "justify-center px-0",
			)}
		>
			{Icon ? <Icon className="size-4 shrink-0" /> : null}
			{/* Folded, the word stays for screen readers and the tooltip shows it to everyone else. */}
			<span className={cn("truncate", folded && "sr-only")}>{item.label}</span>
		</Link>
	);

	if (!folded) return link;

	return (
		<Tooltip.Root>
			<Tooltip.Trigger asChild>{link}</Tooltip.Trigger>
			<Tooltip.Portal>
				<Tooltip.Content
					side="right"
					sideOffset={8}
					className="z-50 rounded-chorus-md bg-chorus-ink px-2 py-1 font-chorus text-xs font-bold text-white"
				>
					{item.label}
				</Tooltip.Content>
			</Tooltip.Portal>
		</Tooltip.Root>
	);
}

function Group({ group, currentPath }: { group: NavGroup; currentPath?: string }) {
	const { collapsed, inSheet } = useContext(ShellContext);
	const labelId = useId();
	const folded = collapsed && !inSheet;

	return (
		<div className="flex flex-col gap-1">
			{group.label ? (
				<p
					id={labelId}
					className={cn(
						"mb-1 px-3 text-xs font-bold uppercase leading-4 tracking-[0.08em] text-chorus-muted",
						folded && "sr-only",
					)}
				>
					{group.label}
				</p>
			) : null}
			<ul
				aria-labelledby={group.label ? labelId : undefined}
				className="m-0 flex list-none flex-col gap-1 p-0"
			>
				{group.items.map((item) => (
					<li key={item.href}>
						<NavLink item={item} currentPath={currentPath} />
					</li>
				))}
			</ul>
		</div>
	);
}

export function SidebarContent({
	navigation,
	currentPath,
	header,
	controlsId,
}: {
	navigation: NavGroup[];
	currentPath?: string;
	header?: ReactNode;
	/** The id of the element the collapse button folds, for `aria-controls`. */
	controlsId?: string;
}) {
	const { collapsed, toggleCollapsed, inSheet } = useContext(ShellContext);
	const folded = collapsed && !inSheet;

	return (
		<div className="flex min-h-0 flex-1 flex-col gap-4">
			<div className={cn("flex items-center gap-2", folded && "flex-col gap-3")}>
				<div className={cn("min-w-0 flex-1", folded && "flex w-full justify-center")}>{header}</div>
				{inSheet ? null : (
					<button
						type="button"
						onClick={toggleCollapsed}
						aria-expanded={!collapsed}
						aria-controls={controlsId}
						aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
						title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
						className="flex size-9 shrink-0 items-center justify-center rounded-chorus-md text-chorus-muted transition-colors hover:bg-chorus-hover hover:text-chorus-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-chorus-focus"
					>
						<PanelLeft className="size-[18px]" aria-hidden="true" />
					</button>
				)}
			</div>
			<div aria-hidden="true" className="h-px shrink-0 bg-chorus-line" />
			<nav aria-label="Main" className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto">
				{navigation.map((group, index) => (
					<Group key={group.label ?? index} group={group} currentPath={currentPath} />
				))}
			</nav>
		</div>
	);
}

export interface WorkspaceButtonProps extends ComponentProps<"button"> {
	/** The workspace, client or account the screens below belong to. */
	name: string;
	/** A second line, such as the client's name. */
	detail?: string;
	/** What the badge shows. Defaults to the name's first letter. */
	initial?: string;
}

/**
 * The sidebar's top row: which workspace the screens below belong to. Folded, it keeps
 * only its badge. It renders a plain button so an app can make it a menu's trigger:
 *
 *   <DropdownMenu.Trigger asChild><WorkspaceButton name="Demo Workspace" /></DropdownMenu.Trigger>
 */
export function WorkspaceButton({
	name,
	detail,
	initial,
	className,
	...props
}: WorkspaceButtonProps) {
	const { collapsed, inSheet } = useContext(ShellContext);
	const folded = collapsed && !inSheet;

	return (
		<button
			type="button"
			aria-label={props["aria-label"] ?? `Workspace: ${name}${detail ? `, ${detail}` : ""}`}
			className={cn(
				"flex min-h-12 w-full min-w-0 items-center gap-2.5 rounded-chorus-md px-2 py-1 text-left transition-colors hover:bg-chorus-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-chorus-focus",
				folded && "w-auto justify-center px-1",
				className,
			)}
			{...props}
		>
			<span
				aria-hidden="true"
				className="flex size-8 shrink-0 items-center justify-center rounded-chorus-md bg-chorus-brand-deep text-sm font-extrabold text-white"
			>
				{(initial ?? name.trim().charAt(0)).toUpperCase()}
			</span>
			{folded ? null : (
				<span className="flex min-w-0 flex-1 flex-col">
					<span className="truncate text-sm font-bold leading-5 text-chorus-ink">{name}</span>
					{detail ? (
						<span className="truncate text-xs font-medium leading-4 text-chorus-muted">
							{detail}
						</span>
					) : null}
				</span>
			)}
		</button>
	);
}
