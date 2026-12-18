import { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { LinkComponent, ShellLinkProps } from "./types";

export function DefaultLink(props: ShellLinkProps) {
	return <a {...props} />;
}

export interface ShellContextValue {
	/** Whether the desktop sidebar is folded to its icon rail. */
	collapsed: boolean;
	toggleCollapsed: () => void;
	/** True inside the phone sheet, which never collapses. */
	inSheet: boolean;
	/** Closes the phone sheet; a no-op elsewhere. Links call it as they navigate. */
	closeSheet: () => void;
	Link: LinkComponent;
}

export const ShellContext = createContext<ShellContextValue>({
	collapsed: false,
	toggleCollapsed: () => {},
	inSheet: false,
	closeSheet: () => {},
	Link: DefaultLink,
});

/**
 * The sidebar's state, for anything rendered inside the shell: a workspace switcher that
 * shows less when the rail is folded, say.
 */
export function useSidebar(): Pick<ShellContextValue, "collapsed" | "toggleCollapsed" | "inSheet"> {
	const { collapsed, toggleCollapsed, inSheet } = useContext(ShellContext);
	return { collapsed, toggleCollapsed, inSheet };
}

function isEditable(target: EventTarget | null): boolean {
	if (!(target instanceof HTMLElement)) return false;
	return target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName);
}

/**
 * Collapsed or not, remembered per app across visits, and toggled by Cmd+B or Ctrl+B as in
 * shadcn's sidebar. The shortcut stands down while someone is typing, where Cmd+B means bold.
 */
export function useCollapsedState(storageKey: string): [boolean, () => void] {
	const [collapsed, setCollapsed] = useState(false);

	// Read after mount, so the first render matches a server render and storage that throws
	// (a locked-down browser) leaves the sidebar open rather than breaking the page.
	useEffect(() => {
		try {
			setCollapsed(window.localStorage.getItem(storageKey) === "1");
		} catch {
			// Nothing remembered; stay expanded.
		}
	}, [storageKey]);

	const toggle = useCallback(() => {
		setCollapsed((current) => {
			const next = !current;
			try {
				window.localStorage.setItem(storageKey, next ? "1" : "0");
			} catch {
				// Not remembered, but still toggled.
			}
			return next;
		});
	}, [storageKey]);

	useEffect(() => {
		const onKeyDown = (event: KeyboardEvent) => {
			if (event.key.toLowerCase() !== "b" || !(event.metaKey || event.ctrlKey)) return;
			if (event.altKey || event.shiftKey || isEditable(event.target)) return;
			event.preventDefault();
			toggle();
		};
		window.addEventListener("keydown", onKeyDown);
		return () => window.removeEventListener("keydown", onKeyDown);
	}, [toggle]);

	return [collapsed, toggle];
}

/** Whether a menu item is the page being shown. */
export function isCurrent(
	item: { href: string; current?: boolean; end?: boolean },
	currentPath?: string,
): boolean {
	if (item.current !== undefined) return item.current;
	if (currentPath === undefined) return false;
	if (item.end || item.href === "/") return currentPath === item.href;
	const base = item.href.endsWith("/") ? item.href.slice(0, -1) : item.href;
	return currentPath === base || currentPath.startsWith(`${base}/`);
}
