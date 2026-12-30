import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import {
	Boxes,
	Globe,
	LayoutDashboard,
	ListChecks,
	LogOut,
	Settings,
	ShieldCheck,
} from "lucide-react";
import { createContext, type MouseEvent, StrictMode, useContext, useState } from "react";
import { createRoot } from "react-dom/client";
import {
	AdminShell,
	defineBrand,
	type NavGroup,
	type ShellLinkProps,
	WorkspaceButton,
} from "../src";
import { ComponentsPage } from "./components-page";
import { RunsPage } from "./runs-page";
import "./styles.css";

const QA = defineBrand({ deep: "#14164A", deepEnd: "#2E2F8A" });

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
	{ label: "Workspace", items: [{ label: "Settings", href: "/settings", icon: Settings }] },
];

// Query flags put the playground in a state to look at: ?collapsed=1 folds the sidebar,
// ?no-workspace=1 leaves out the workspace button.
const params = new URLSearchParams(window.location.search);
if (params.has("collapsed")) {
	window.localStorage.setItem(
		"chorus:sidebar-collapsed:qa",
		params.get("collapsed") === "1" ? "1" : "0",
	);
}

// A stand-in router: links change the page in place.
const Navigate = createContext<(href: string) => void>(() => {});

function Link({ href, onClick, ...props }: ShellLinkProps) {
	const navigate = useContext(Navigate);
	return (
		<a
			href={href}
			{...props}
			onClick={(event: MouseEvent<HTMLAnchorElement>) => {
				onClick?.(event);
				if (href.startsWith("/")) {
					event.preventDefault();
					navigate(href);
				}
			}}
		/>
	);
}

function Playground() {
	const [path, setPath] = useState(params.get("page") ?? "/runs");

	return (
		<Navigate.Provider value={setPath}>
			<AdminShell
				appName="QA"
				version="0.1.68"
				brand={QA}
				navigation={NAVIGATION}
				currentPath={path}
				linkComponent={Link}
				user={{ name: "Aaron Ware" }}
				accountMenu={[
					{ label: "Workspace settings", href: "/settings", icon: Settings },
					{ label: "Administration", href: "/admin", icon: ShieldCheck },
					{ type: "separator" },
					{ label: "Sign out", icon: LogOut, onSelect: () => {} },
				]}
				sidebarHeader={
					params.has("no-workspace") ? undefined : (
						<DropdownMenu.Root>
							<DropdownMenu.Trigger asChild>
								<WorkspaceButton name="Demo Workspace" detail="Acme Inc." />
							</DropdownMenu.Trigger>
							<DropdownMenu.Portal>
								<DropdownMenu.Content
									align="start"
									sideOffset={6}
									className="z-50 min-w-56 rounded-chorus-lg border border-chorus-line bg-chorus-surface p-2 font-chorus text-sm"
								>
									<DropdownMenu.Item className="flex h-10 items-center rounded-chorus-md px-3 outline-none data-[highlighted]:bg-chorus-hover">
										Demo Workspace
									</DropdownMenu.Item>
									<DropdownMenu.Item className="flex h-10 items-center rounded-chorus-md px-3 outline-none data-[highlighted]:bg-chorus-hover">
										Acme Co
									</DropdownMenu.Item>
								</DropdownMenu.Content>
							</DropdownMenu.Portal>
						</DropdownMenu.Root>
					)
				}
				footerNote="Signed in through Cloudflare Access"
			>
				{path === "/components" ? <ComponentsPage /> : <RunsPage />}
			</AdminShell>
		</Navigate.Provider>
	);
}

const root = document.getElementById("root");
if (root) {
	createRoot(root).render(
		<StrictMode>
			<Playground />
		</StrictMode>,
	);
}
