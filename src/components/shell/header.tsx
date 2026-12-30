import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { ChevronDown, Menu } from "lucide-react";
import { type ReactNode, useContext } from "react";
import { cn } from "../../lib/cn";
import { LinchpinLogo } from "../linchpin-logo";
import { ShellContext } from "./context";
import type { AccountMenuEntry, IconComponent, ShellUser } from "./types";

function initials(name: string): string {
	const parts = name.trim().split(/\s+/).filter(Boolean);
	const letters = parts.length > 1 ? [parts[0], parts[parts.length - 1]] : parts;
	return (
		letters
			.map((part) => part?.charAt(0) ?? "")
			.join("")
			.toUpperCase() || "?"
	);
}

function MenuIcon({ icon: Icon }: { icon?: IconComponent }) {
	return Icon ? <Icon className="size-[18px] shrink-0" /> : null;
}

/** Stable keys: an item by its label, a separator by the item before it. */
function keyed(entries: AccountMenuEntry[]): { entry: AccountMenuEntry; key: string }[] {
	let previous = "start";
	return entries.map((entry) => {
		if ("type" in entry) return { entry, key: `separator-after-${previous}` };
		previous = entry.label;
		return { entry, key: entry.label };
	});
}

const MENU_ITEM =
	"flex h-10 cursor-pointer select-none items-center gap-3 rounded-chorus-md px-3 text-sm text-chorus-ink outline-none data-[highlighted]:bg-chorus-hover";

function AccountMenu({ user, entries }: { user: ShellUser; entries: AccountMenuEntry[] }) {
	const { Link } = useContext(ShellContext);

	return (
		<DropdownMenu.Root>
			<DropdownMenu.Trigger
				aria-label={`Account: ${user.name}`}
				className="group flex h-11 items-center gap-2.5 rounded-full border border-white/25 bg-white/10 py-0 pr-3.5 pl-1.5 text-white transition-colors hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-chorus-focus data-[state=open]:bg-white/15"
			>
				{user.avatarUrl ? (
					<img src={user.avatarUrl} alt="" className="size-8 rounded-full object-cover" />
				) : (
					<span
						aria-hidden="true"
						className="flex size-8 items-center justify-center rounded-full bg-white/20 text-xs font-bold"
					>
						{initials(user.name)}
					</span>
				)}
				<span className="hidden text-[15px] font-medium sm:inline">{user.name}</span>
				<ChevronDown
					aria-hidden="true"
					className="size-4 transition-transform group-data-[state=open]:rotate-180 motion-reduce:transition-none"
				/>
			</DropdownMenu.Trigger>
			<DropdownMenu.Portal>
				<DropdownMenu.Content
					align="end"
					sideOffset={8}
					className="z-50 flex min-w-64 flex-col gap-0.5 rounded-chorus-lg border border-chorus-line bg-chorus-surface p-2 font-chorus text-chorus-ink"
				>
					{keyed(entries).map(({ entry, key }) => {
						if ("type" in entry) {
							return <DropdownMenu.Separator key={key} className="my-1 h-px bg-chorus-line" />;
						}
						return entry.href ? (
							<DropdownMenu.Item key={key} asChild className={MENU_ITEM} onSelect={entry.onSelect}>
								<Link href={entry.href}>
									<MenuIcon icon={entry.icon} />
									{entry.label}
								</Link>
							</DropdownMenu.Item>
						) : (
							<DropdownMenu.Item key={key} className={MENU_ITEM} onSelect={entry.onSelect}>
								<MenuIcon icon={entry.icon} />
								{entry.label}
							</DropdownMenu.Item>
						);
					})}
				</DropdownMenu.Content>
			</DropdownMenu.Portal>
		</DropdownMenu.Root>
	);
}

export function ShellHeader({
	appName,
	version,
	logo,
	environment,
	homeHref,
	user,
	accountMenu,
	onOpenSheet,
}: {
	appName: string;
	version?: string;
	logo?: ReactNode;
	environment?: string;
	homeHref: string;
	user?: ShellUser;
	accountMenu?: AccountMenuEntry[];
	onOpenSheet: () => void;
}) {
	const { Link } = useContext(ShellContext);

	return (
		<header
			data-slot="shell-header"
			className="sticky top-0 z-40 flex h-16 shrink-0 items-center justify-between gap-4 bg-linear-to-r from-chorus-brand-deep to-chorus-brand-deep-end px-4 text-white sm:px-6"
		>
			<div className="flex min-w-0 items-center gap-2 sm:gap-3">
				<button
					type="button"
					onClick={onOpenSheet}
					aria-label="Open navigation"
					className="-ml-2 flex size-10 items-center justify-center rounded-full transition-colors hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-chorus-focus lg:hidden"
				>
					<Menu aria-hidden="true" className="size-5" />
				</button>
				<Link
					href={homeHref}
					aria-label={`${appName} home`}
					className="flex min-w-0 items-center gap-2 rounded-chorus-md text-white no-underline sm:gap-3 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-chorus-focus"
				>
					{/* Linchpin always leads. Beside an app's own logo, a phone has room only for its mark. */}
					<LinchpinLogo tone="on-dark" className={cn("h-6", logo && "hidden sm:block")} />
					{logo ? <LinchpinLogo variant="mark" tone="on-dark" className="h-6 sm:hidden" /> : null}
					<span aria-hidden="true" className="h-6 w-px shrink-0 bg-white/25" />
					<span className="flex min-w-0 items-center gap-2">
						{logo}
						<span className="truncate text-base font-bold leading-6">{appName}</span>
					</span>
				</Link>
				{version ? (
					<span className="hidden rounded-full border border-white/30 bg-white/5 px-2.5 py-0.5 font-mono text-xs leading-4 sm:inline">
						v{version}
					</span>
				) : null}
				{environment ? (
					<span className="rounded-full bg-chorus-attention px-2.5 py-0.5 text-xs font-bold leading-4 text-chorus-ink">
						{environment}
					</span>
				) : null}
			</div>
			{user ? <AccountMenu user={user} entries={accountMenu ?? []} /> : null}
		</header>
	);
}

/** The shell's main column: a white panel on the gray ground, then the footer. */
export function ShellPanel({ children, className }: { children: ReactNode; className?: string }) {
	return (
		<div
			data-slot="shell-panel"
			className={cn(
				"flex min-w-0 flex-1 flex-col gap-6 rounded-chorus-lg border border-chorus-line bg-chorus-surface p-4 sm:p-8",
				className,
			)}
		>
			{children}
		</div>
	);
}
