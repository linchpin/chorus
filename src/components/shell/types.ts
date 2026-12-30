import type { AnchorHTMLAttributes, ComponentType, ReactNode } from "react";
import type { Brand } from "../../brand";

/** A Lucide icon, or any component that takes a `className` and draws an icon. */
export type IconComponent = ComponentType<{ className?: string }>;

/**
 * What the shell hands a link. Chorus does not know the app's router, so every link it
 * draws goes through the app's own `linkComponent`. For React Router:
 *
 *   const Link: LinkComponent = ({ href, ...props }) => <RouterLink to={href} {...props} />;
 */
export interface ShellLinkProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> {
	href: string;
}

export type LinkComponent = ComponentType<ShellLinkProps>;

export interface NavItem {
	label: string;
	href: string;
	icon?: IconComponent;
	/** Marks the item as the page being shown. Overrides the match against `currentPath`. */
	current?: boolean;
	/** Match `currentPath` exactly, rather than also matching the pages under `href`. */
	end?: boolean;
}

export interface NavGroup {
	/** Shown in uppercase above the group. Omit it for a first group that needs no label. */
	label?: string;
	items: NavItem[];
}

export interface ShellUser {
	name: string;
	/** A square image. Without one, the pill shows the name's initials. */
	avatarUrl?: string;
}

export type AccountMenuEntry =
	| {
			label: string;
			icon?: IconComponent;
			/** A page to go to. */
			href?: string;
			/** Or something to do, such as signing out. */
			onSelect?: () => void;
	  }
	| { type: "separator" };

export interface FooterLink {
	label: string;
	href: string;
}

export interface AdminShellProps {
	/** The property's name, beside the logo: "QA", "API Admin". */
	appName: string;
	/** Shown in the header's version pill and in the footer. */
	version?: string;
	/** The property's header color, from `defineBrand()`. Defaults to my.linchpin.com's. */
	brand?: Brand;
	/**
	 * The property's own logo, after Linchpin's and before the name. Linchpin's always leads.
	 * Draw it for a dark ground, about 24px tall and hidden from assistive tech: the link
	 * around it already names the app.
	 */
	logo?: ReactNode;
	/** Which copy this is, such as "Staging". Leave it out in production. */
	environment?: string;
	/** Where the logo goes. Defaults to "/". */
	homeHref?: string;
	navigation: NavGroup[];
	/** The path of the page being shown, to mark its menu item. */
	currentPath?: string;
	/** The top of the sidebar: usually a `WorkspaceButton`. */
	sidebarHeader?: ReactNode;
	/**
	 * Where the collapse button sits: an icon beside `sidebarHeader`, or a labelled row at the
	 * sidebar's foot. Defaults to the top with a `sidebarHeader` and the bottom without one.
	 */
	collapsePosition?: "top" | "bottom";
	user?: ShellUser;
	accountMenu?: AccountMenuEntry[];
	/** Links in the footer, after the version. Defaults to Linchpin and Platform status. */
	footerLinks?: FooterLink[];
	/** A line at the footer's end, such as how the person is signed in. */
	footerNote?: ReactNode;
	linkComponent?: LinkComponent;
	/** Where the sidebar remembers being collapsed. Defaults to one key per `appName`. */
	collapsedStorageKey?: string;
	children: ReactNode;
}
