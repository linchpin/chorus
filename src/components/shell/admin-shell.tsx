import * as Dialog from "@radix-ui/react-dialog";
import * as Tooltip from "@radix-ui/react-tooltip";
import { X } from "lucide-react";
import { useCallback, useId, useMemo, useState } from "react";
import { brandStyle, DEFAULT_BRAND } from "../../brand";
import { cn } from "../../lib/cn";
import { Toaster } from "../toast";
import { DefaultLink, ShellContext, type ShellContextValue, useCollapsedState } from "./context";
import { ShellHeader, ShellPanel } from "./header";
import { SidebarContent } from "./sidebar";
import type { AdminShellProps, FooterLink } from "./types";

const DEFAULT_FOOTER_LINKS: FooterLink[] = [
	{ label: "Linchpin", href: "https://linchpin.com" },
	{ label: "Platform status", href: "https://status.linchpin.com" },
];

function storageKeyFor(appName: string): string {
	return `chorus:sidebar-collapsed:${appName.trim().toLowerCase().replace(/\s+/g, "-")}`;
}

/**
 * The frame every Linchpin admin renders in, after my.linchpin.com: a header in the
 * property's own color, a sidebar that folds to an icon rail, and the page on a white panel
 * over a gray ground, with a footer beneath.
 *
 * Below 1024px the sidebar leaves the page and opens as a sheet from the header's menu
 * button. Every link goes through `linkComponent`, so the shell works with any router.
 */
export function AdminShell({
	appName,
	version,
	logo,
	environment,
	homeHref = "/",
	brand = DEFAULT_BRAND,
	navigation,
	currentPath,
	sidebarHeader,
	collapsePosition,
	user,
	accountMenu,
	footerLinks = DEFAULT_FOOTER_LINKS,
	footerNote,
	linkComponent = DefaultLink,
	collapsedStorageKey,
	children,
}: AdminShellProps) {
	const [collapsed, toggleCollapsed] = useCollapsedState(
		collapsedStorageKey ?? storageKeyFor(appName),
	);
	const [sheetOpen, setSheetOpen] = useState(false);
	const closeSheet = useCallback(() => setSheetOpen(false), []);
	const sidebarId = useId();
	const mainId = useId();

	const desktop = useMemo<ShellContextValue>(
		() => ({
			collapsed,
			toggleCollapsed,
			inSheet: false,
			closeSheet: () => {},
			Link: linkComponent,
		}),
		[collapsed, toggleCollapsed, linkComponent],
	);
	const sheet = useMemo<ShellContextValue>(
		() => ({ collapsed: false, toggleCollapsed, inSheet: true, closeSheet, Link: linkComponent }),
		[toggleCollapsed, closeSheet, linkComponent],
	);
	const Link = linkComponent;

	return (
		<ShellContext.Provider value={desktop}>
			<Tooltip.Provider delayDuration={200}>
				<div
					data-slot="admin-shell"
					data-sidebar={collapsed ? "collapsed" : "expanded"}
					style={brandStyle(brand)}
					className="flex min-h-screen flex-col bg-chorus-ground font-chorus font-[425] text-chorus-ink antialiased"
				>
					<a
						href={`#${mainId}`}
						className="sr-only z-50 rounded-full bg-chorus-black px-4 py-2 text-sm font-bold text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
					>
						Skip to content
					</a>

					<ShellHeader
						appName={appName}
						version={version}
						logo={logo}
						environment={environment}
						homeHref={homeHref}
						user={user}
						accountMenu={accountMenu}
						onOpenSheet={() => setSheetOpen(true)}
					/>

					<div className="flex flex-1">
						<aside
							id={sidebarId}
							aria-label="Sidebar"
							className={cn(
								"sticky top-16 hidden h-[calc(100vh-4rem)] shrink-0 flex-col p-4 transition-[width] duration-200 ease-out motion-reduce:transition-none lg:flex",
								collapsed ? "w-[72px] px-3" : "w-64",
							)}
						>
							<SidebarContent
								navigation={navigation}
								currentPath={currentPath}
								header={sidebarHeader}
								collapsePosition={collapsePosition}
								controlsId={sidebarId}
							/>
						</aside>

						<div className="flex min-w-0 flex-1 flex-col gap-4 p-4 lg:pl-0">
							<main id={mainId} tabIndex={-1} className="flex min-w-0 flex-1 flex-col outline-none">
								<ShellPanel>{children}</ShellPanel>
							</main>
							<footer className="flex flex-wrap items-center gap-x-6 gap-y-2 px-1 text-xs font-medium leading-4 text-chorus-muted">
								{version ? (
									<span>
										{appName} {version}
									</span>
								) : null}
								{footerLinks.map((link) => (
									<Link
										key={link.href}
										href={link.href}
										className="text-chorus-muted underline underline-offset-[3px] hover:text-chorus-ink hover:decoration-2"
									>
										{link.label}
									</Link>
								))}
								{footerNote ? <span className="sm:ml-auto">{footerNote}</span> : null}
							</footer>
						</div>
					</div>

					<Dialog.Root open={sheetOpen} onOpenChange={setSheetOpen}>
						<Dialog.Portal>
							<Dialog.Overlay className="fixed inset-0 z-50 bg-chorus-scrim lg:hidden" />
							<Dialog.Content
								style={brandStyle(brand)}
								className="fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85vw] flex-col bg-chorus-ground p-4 font-chorus text-chorus-ink outline-none lg:hidden"
							>
								<div className="mb-4 flex items-center justify-between">
									<Dialog.Title className="text-base font-bold">{appName}</Dialog.Title>
									<Dialog.Close
										aria-label="Close navigation"
										className="flex size-9 items-center justify-center rounded-chorus-md text-chorus-muted hover:bg-chorus-hover hover:text-chorus-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-chorus-focus"
									>
										<X aria-hidden="true" className="size-[18px]" />
									</Dialog.Close>
								</div>
								<Dialog.Description className="sr-only">The {appName} menu.</Dialog.Description>
								<ShellContext.Provider value={sheet}>
									<SidebarContent
										navigation={navigation}
										currentPath={currentPath}
										header={sidebarHeader}
									/>
								</ShellContext.Provider>
							</Dialog.Content>
						</Dialog.Portal>
					</Dialog.Root>
					<Toaster />
				</div>
			</Tooltip.Provider>
		</ShellContext.Provider>
	);
}
