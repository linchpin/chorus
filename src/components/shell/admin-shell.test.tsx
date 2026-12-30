import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Boxes, Globe, LayoutDashboard, ListChecks, LogOut, Settings } from "lucide-react";
import { describe, expect, it, vi } from "vitest";
import { defineBrand } from "../../brand";
import { AdminShell } from "./admin-shell";
import { WorkspaceButton } from "./sidebar";
import type { AdminShellProps, NavGroup, ShellLinkProps } from "./types";

const NAVIGATION: NavGroup[] = [
	{
		label: "General",
		items: [
			{ label: "Dashboard", href: "/", icon: LayoutDashboard },
			{ label: "Projects", href: "/projects", icon: Globe },
		],
	},
	{
		label: "Testing",
		items: [
			{ label: "Runs", href: "/runs", icon: ListChecks },
			{ label: "Components", href: "/components", icon: Boxes },
		],
	},
];

function renderShell(props: Partial<AdminShellProps> = {}) {
	return render(
		<AdminShell
			appName="QA"
			version="0.1.68"
			navigation={NAVIGATION}
			currentPath="/runs/abc123"
			sidebarHeader={<WorkspaceButton name="Demo Workspace" detail="Acme Inc." />}
			user={{ name: "Aaron Ware" }}
			{...props}
		>
			{props.children ?? <p>Page body</p>}
		</AdminShell>,
	);
}

/** Stands in for a router's link, marking what it draws. */
const RouterLink = ({ href, ...props }: ShellLinkProps) => (
	<a href={href} data-router="yes" {...props} />
);

/** The desktop sidebar; the phone sheet holds a second copy of the menu. */
function sidebar() {
	return screen.getByRole("complementary", { name: "Sidebar" });
}

describe("AdminShell header", () => {
	it("names the property beside the logo, links home, and shows the version", () => {
		renderShell();
		const home = screen.getByRole("link", { name: "QA home" });
		expect(home.getAttribute("href")).toBe("/");
		expect(within(home).getByText("QA")).toBeTruthy();
		expect(screen.getAllByText("v0.1.68").length).toBe(1);
	});

	it("paints the header from the property's brand", () => {
		const { container } = renderShell({
			brand: defineBrand({ deep: "#14164A", deepEnd: "#2E2F8A" }),
		});
		const shell = container.querySelector<HTMLElement>('[data-slot="admin-shell"]');
		expect(shell?.style.getPropertyValue("--chorus-brand-deep")).toBe("#14164A");
		expect(shell?.style.getPropertyValue("--chorus-brand-deep-end")).toBe("#2E2F8A");
	});

	it("opens the account menu from the pill and runs an item's action", async () => {
		const user = userEvent.setup();
		const signOut = vi.fn();
		renderShell({
			accountMenu: [
				{ label: "Workspace settings", href: "/settings", icon: Settings },
				{ type: "separator" },
				{ label: "Sign out", icon: LogOut, onSelect: signOut },
			],
		});

		const pill = screen.getByRole("button", { name: "Account: Aaron Ware" });
		expect(within(pill).getByText("AW")).toBeTruthy();
		pill.focus();
		await user.keyboard("{Enter}");

		const menu = await screen.findByRole("menu");
		expect(
			within(menu).getByRole("menuitem", { name: "Workspace settings" }).getAttribute("href"),
		).toBe("/settings");
		expect(within(menu).getByRole("separator")).toBeTruthy();

		await user.click(within(menu).getByRole("menuitem", { name: "Sign out" }));
		expect(signOut).toHaveBeenCalledOnce();
	});

	it("shows no account pill when there is no user", () => {
		renderShell({ user: undefined });
		expect(screen.queryByRole("button", { name: /^Account:/ })).toBeNull();
	});
});

describe("AdminShell sidebar", () => {
	it("marks the page being shown, matching the pages under a menu item", () => {
		renderShell({ currentPath: "/runs/abc123" });
		const runs = within(sidebar()).getByRole("link", { name: "Runs" });
		expect(runs.getAttribute("aria-current")).toBe("page");
		expect(runs.className).toContain("bg-chorus-brand-deep");
		expect(
			within(sidebar()).getByRole("link", { name: "Dashboard" }).getAttribute("aria-current"),
		).toBeNull();
	});

	it("matches the home item only on the home page", () => {
		renderShell({ currentPath: "/" });
		expect(
			within(sidebar()).getByRole("link", { name: "Dashboard" }).getAttribute("aria-current"),
		).toBe("page");
		expect(
			within(sidebar()).getByRole("link", { name: "Runs" }).getAttribute("aria-current"),
		).toBeNull();
	});

	it("labels each group's list with its uppercase heading", () => {
		renderShell();
		expect(within(sidebar()).getByRole("list", { name: "Testing" })).toBeTruthy();
	});

	it("folds to an icon rail and back, keeping every name for assistive tech", async () => {
		const user = userEvent.setup();
		const { container } = renderShell();
		const shell = container.querySelector('[data-slot="admin-shell"]');
		const toggle = within(sidebar()).getByRole("button", { name: "Collapse sidebar" });
		expect(toggle.getAttribute("aria-expanded")).toBe("true");

		await user.click(toggle);

		expect(shell?.getAttribute("data-sidebar")).toBe("collapsed");
		expect(toggle.getAttribute("aria-expanded")).toBe("false");
		expect(toggle.getAttribute("aria-label")).toBe("Expand sidebar");
		// The word is visually hidden, not removed.
		const runs = within(sidebar()).getByRole("link", { name: "Runs" });
		expect(within(runs).getByText("Runs").className).toContain("sr-only");
		// Folded, the workspace keeps only its badge.
		expect(within(sidebar()).queryByText("Acme Inc.")).toBeNull();

		await user.click(toggle);
		expect(shell?.getAttribute("data-sidebar")).toBe("expanded");
	});

	it("puts the collapse button beside the sidebar's header", () => {
		renderShell();
		const toggle = within(sidebar()).getByRole("button", { name: "Collapse sidebar" });
		const nav = within(sidebar()).getByRole("navigation", { name: "Main" });
		expect(toggle.compareDocumentPosition(nav) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
		expect(toggle.textContent).toBe("");
	});

	it("moves the collapse button to the foot, with a label, when there is no header", async () => {
		const user = userEvent.setup();
		renderShell({ sidebarHeader: undefined });
		const toggle = within(sidebar()).getByRole("button", { name: "Collapse sidebar" });
		const nav = within(sidebar()).getByRole("navigation", { name: "Main" });
		expect(toggle.compareDocumentPosition(nav) & Node.DOCUMENT_POSITION_PRECEDING).toBeTruthy();
		expect(toggle.textContent).toBe("Collapse");

		await user.click(toggle);
		// The same button, or focus would be lost.
		const folded = within(sidebar()).getByRole("button", { name: "Expand sidebar" });
		expect(folded.textContent).toBe("");
		expect(document.activeElement).toBe(folded);
	});

	it("lets the app choose where the collapse button sits", () => {
		renderShell({ collapsePosition: "bottom" });
		expect(within(sidebar()).getByRole("button", { name: "Collapse sidebar" }).textContent).toBe(
			"Collapse",
		);
	});

	it("remembers being folded, per app", async () => {
		const user = userEvent.setup();
		const first = renderShell();
		await user.click(within(sidebar()).getByRole("button", { name: "Collapse sidebar" }));
		expect(window.localStorage.getItem("chorus:sidebar-collapsed:qa")).toBe("1");
		first.unmount();

		const { container } = renderShell();
		expect(container.querySelector('[data-slot="admin-shell"]')?.getAttribute("data-sidebar")).toBe(
			"collapsed",
		);
	});

	it("folds with Cmd+B or Ctrl+B, but not while someone is typing", async () => {
		const user = userEvent.setup();
		const { container } = renderShell({
			children: <input aria-label="Search runs" />,
		});
		const shell = container.querySelector('[data-slot="admin-shell"]');

		await user.keyboard("{Meta>}b{/Meta}");
		expect(shell?.getAttribute("data-sidebar")).toBe("collapsed");
		await user.keyboard("{Control>}b{/Control}");
		expect(shell?.getAttribute("data-sidebar")).toBe("expanded");

		await user.click(screen.getByRole("textbox", { name: "Search runs" }));
		await user.keyboard("{Meta>}b{/Meta}");
		expect(shell?.getAttribute("data-sidebar")).toBe("expanded");
	});

	it("draws every link through the app's link component", () => {
		renderShell({ linkComponent: RouterLink });
		expect(within(sidebar()).getByRole("link", { name: "Runs" }).getAttribute("data-router")).toBe(
			"yes",
		);
		expect(screen.getByRole("link", { name: "QA home" }).getAttribute("data-router")).toBe("yes");
	});
});

describe("AdminShell on a phone", () => {
	it("opens the menu as a sheet, and closes it when a link is followed", async () => {
		const user = userEvent.setup();
		renderShell();

		await user.click(screen.getByRole("button", { name: "Open navigation" }));
		const sheet = await screen.findByRole("dialog", { name: "QA" });
		// The sheet never folds, so it has no collapse button.
		expect(within(sheet).queryByRole("button", { name: /sidebar/ })).toBeNull();
		const runs = within(sheet).getByRole("link", { name: "Runs" });
		expect(runs.getAttribute("aria-current")).toBe("page");

		// Follow the link without letting jsdom navigate.
		runs.addEventListener("click", (event) => event.preventDefault());
		await user.click(runs);
		expect(screen.queryByRole("dialog")).toBeNull();
	});
});

describe("AdminShell page frame", () => {
	it("puts the page in the main landmark and offers a skip link to it", () => {
		renderShell();
		const main = screen.getByRole("main");
		expect(within(main).getByText("Page body")).toBeTruthy();
		const skip = screen.getByRole("link", { name: "Skip to content" });
		expect(skip.getAttribute("href")).toBe(`#${main.id}`);
	});

	it("closes with the version, the standard links and a note", () => {
		renderShell({ footerNote: "Signed in through Cloudflare Access" });
		const footer = screen.getByRole("contentinfo");
		expect(within(footer).getByText("QA 0.1.68")).toBeTruthy();
		expect(within(footer).getByRole("link", { name: "Linchpin" }).getAttribute("href")).toBe(
			"https://linchpin.com",
		);
		expect(within(footer).getByRole("link", { name: "Platform status" })).toBeTruthy();
		expect(within(footer).getByText("Signed in through Cloudflare Access")).toBeTruthy();
	});

	it("never casts a shadow, blurs or lifts anywhere in the frame", () => {
		const { container } = renderShell();
		act(() => {});
		expect(container.innerHTML).not.toMatch(/shadow-|backdrop-blur|translate-y/);
	});
});
