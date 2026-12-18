import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import {
	Boxes,
	Globe,
	LayoutDashboard,
	ListChecks,
	LogOut,
	Play,
	Settings,
	ShieldCheck,
} from "lucide-react";
import { createContext, type MouseEvent, StrictMode, useContext, useState } from "react";
import { createRoot } from "react-dom/client";
import {
	AdminShell,
	Button,
	defineBrand,
	type NavGroup,
	PageHeader,
	type ShellLinkProps,
	Status,
	WorkspaceButton,
} from "../src";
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

const RUNS = [
	{
		project: "Marketing site",
		env: "Production",
		tone: "failure",
		word: "Failed",
		tests: "12 of 14 passed",
	},
	{
		project: "Client portal",
		env: "Staging",
		tone: "running",
		word: "Running",
		tests: "6 of 20 done",
	},
	{ project: "Shop", env: "Production", tone: "success", word: "Passed", tests: "31 of 31 passed" },
	{ project: "Docs", env: "Staging", tone: "idle", word: "Cancelled", tests: "4 of 9 run" },
] as const;

// Query flags put the playground in a state to look at: ?collapsed=1 folds the sidebar.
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
	const [path, setPath] = useState("/runs");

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
				}
				footerNote="Signed in through Cloudflare Access"
			>
				<PageHeader
					title="Runs"
					description="Every run in Demo Workspace from the last 7 days, newest first."
					actions={
						<Button>
							<Play aria-hidden="true" />
							Run tests
						</Button>
					}
				/>
				<div className="flex flex-wrap gap-2">
					<Button variant="ghost" size="sm">
						Columns
					</Button>
					<Button variant="plain" size="sm">
						Clear filters
					</Button>
					<Button variant="danger" size="sm">
						Delete
					</Button>
					<Button size="sm" disabled>
						Disabled
					</Button>
				</div>
				<ul className="m-0 flex list-none flex-col divide-y divide-chorus-line rounded-chorus-lg border border-chorus-line p-0">
					{RUNS.map((run) => (
						<li key={run.project} className="flex items-center gap-6 px-4 py-3 text-sm">
							<span className="w-40 font-bold">{run.project}</span>
							<span className="w-28">
								<Status tone={run.tone}>{run.word}</Status>
							</span>
							<span className="text-chorus-muted">{run.tests}</span>
							<span className="ml-auto rounded-full border border-chorus-line px-2 text-xs font-medium">
								{run.env}
							</span>
						</li>
					))}
				</ul>
				<p className="m-0 text-sm text-chorus-muted">Showing the {path} page.</p>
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
