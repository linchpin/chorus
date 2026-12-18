import { Play } from "lucide-react";
import { useState } from "react";
import {
	Button,
	chorusColumns,
	DataTable,
	type DataTableFilters,
	type DataTableView,
	PageHeader,
	StatTile,
	StatTiles,
	Status,
	type StatusTone,
} from "../src";

interface Run {
	id: string;
	project: string;
	environment: "Production" | "Staging";
	status: "Failed" | "Running" | "Passed" | "Cancelled";
	tests: string;
	failed: number;
	trigger: "Deploy" | "Manual" | "Schedule" | "API";
	detail: string;
	started: number;
	startedLabel: string;
	duration: number | null;
	failure?: string;
}

const TONE: Record<Run["status"], StatusTone> = {
	Failed: "failure",
	Running: "running",
	Passed: "success",
	Cancelled: "idle",
};

const RUNS: Run[] = [
	{
		id: "1",
		project: "Marketing site",
		environment: "Production",
		status: "Failed",
		tests: "12 of 14 passed",
		failed: 2,
		trigger: "Deploy",
		detail: "main · 6823850",
		started: 10,
		startedLabel: "4 min ago",
		duration: 112,
		failure: "qa/home.yaml: screenshot differs by 4.2%",
	},
	{
		id: "2",
		project: "Client portal",
		environment: "Staging",
		status: "Running",
		tests: "6 of 20 done",
		failed: 0,
		trigger: "Manual",
		detail: "by Aaron Ware",
		started: 9,
		startedLabel: "6 min ago",
		duration: null,
	},
	{
		id: "3",
		project: "Shop",
		environment: "Production",
		status: "Passed",
		tests: "31 of 31 passed",
		failed: 0,
		trigger: "Schedule",
		detail: "Daily at 06:00",
		started: 8,
		startedLabel: "4 hours ago",
		duration: 188,
	},
	{
		id: "4",
		project: "Marketing site",
		environment: "Staging",
		status: "Passed",
		tests: "14 of 14 passed",
		failed: 0,
		trigger: "Deploy",
		detail: "staging · 1a2b3c4",
		started: 7,
		startedLabel: "5 hours ago",
		duration: 100,
	},
	{
		id: "5",
		project: "Docs",
		environment: "Production",
		status: "Passed",
		tests: "9 of 9 passed",
		failed: 0,
		trigger: "Schedule",
		detail: "Daily at 05:00",
		started: 6,
		startedLabel: "5 hours ago",
		duration: 58,
	},
	{
		id: "6",
		project: "Client portal",
		environment: "Production",
		status: "Failed",
		tests: "18 of 20 passed",
		failed: 2,
		trigger: "API",
		detail: "Token “ci-release”",
		started: 5,
		startedLabel: "Yesterday",
		duration: 151,
		failure: "qa/login.yaml: step 3, element not found",
	},
	{
		id: "7",
		project: "Shop",
		environment: "Staging",
		status: "Cancelled",
		tests: "4 of 31 run",
		failed: 0,
		trigger: "Manual",
		detail: "by Sam Rivera",
		started: 4,
		startedLabel: "Yesterday",
		duration: null,
	},
	{
		id: "8",
		project: "Marketing site",
		environment: "Production",
		status: "Passed",
		tests: "14 of 14 passed",
		failed: 0,
		trigger: "Schedule",
		detail: "Daily at 06:00",
		started: 3,
		startedLabel: "Yesterday",
		duration: 107,
	},
	{
		id: "9",
		project: "Docs",
		environment: "Staging",
		status: "Passed",
		tests: "9 of 9 passed",
		failed: 0,
		trigger: "Deploy",
		detail: "main · 9f8e7d6",
		started: 2,
		startedLabel: "2 days ago",
		duration: 62,
	},
];

const minutes = (seconds: number | null) =>
	seconds === null ? "—" : `${Math.floor(seconds / 60)}m ${String(seconds % 60).padStart(2, "0")}s`;

function Pill({ children }: { children: string }) {
	return (
		<span className="inline-flex h-5 items-center rounded-full border border-chorus-line px-2 text-xs font-medium">
			{children}
		</span>
	);
}

const column = chorusColumns<Run>();
const COLUMNS = column.columns([
	column.accessor("project", {
		header: "Project",
		cell: ({ row }) => (
			<div className="flex flex-col items-start gap-1">
				<a href="#run" className="font-bold text-chorus-ink underline underline-offset-[3px]">
					{row.original.project}
				</a>
				<Pill>{row.original.environment}</Pill>
			</div>
		),
	}),
	column.accessor("environment", { header: "Environment" }),
	column.accessor("status", {
		header: "Status",
		cell: ({ row }) => <Status tone={TONE[row.original.status]}>{row.original.status}</Status>,
	}),
	column.accessor("tests", {
		header: "Tests",
		enableSorting: false,
		cell: ({ row }) => (
			<div>
				<div>{row.original.tests}</div>
				{row.original.failed ? (
					<div className="text-xs font-bold text-chorus-danger">{row.original.failed} failed</div>
				) : null}
			</div>
		),
	}),
	column.accessor("trigger", {
		header: "Trigger",
		cell: ({ row }) => (
			<div>
				<div>{row.original.trigger}</div>
				<div className="text-xs font-medium text-chorus-muted">{row.original.detail}</div>
			</div>
		),
	}),
	column.accessor("started", {
		header: "Started",
		meta: { sortLabels: { desc: "Newest first", asc: "Oldest first" } },
		cell: ({ row }) => row.original.startedLabel,
	}),
	column.accessor("duration", {
		header: "Duration",
		meta: { align: "right", sortLabels: { desc: "Slowest first", asc: "Fastest first" } },
		cell: ({ row }) => minutes(row.original.duration),
	}),
]);

function RunCard({ run }: { run: Run }) {
	return (
		<a
			href="#run"
			className="group flex w-full flex-col overflow-hidden rounded-chorus-lg border border-chorus-line bg-chorus-surface text-chorus-ink no-underline transition-colors hover:border-chorus-ink"
		>
			<div className="relative aspect-[16/10] border-b border-chorus-line bg-chorus-hover">
				<div className="absolute inset-3 flex flex-col gap-2">
					<div className="h-3 rounded-sm bg-chorus-surface" />
					<div className="flex-1 rounded-sm bg-chorus-brand-deep/90" />
					<div className="grid h-1/4 grid-cols-3 gap-2">
						<div className="rounded-sm bg-chorus-surface" />
						<div className="rounded-sm bg-chorus-surface" />
						<div className="rounded-sm bg-chorus-surface" />
					</div>
				</div>
				{run.failure ? (
					<span className="absolute bottom-2.5 left-2.5 rounded-full bg-chorus-danger px-2 text-xs font-bold leading-5 text-white">
						Failed
					</span>
				) : null}
			</div>
			<div className="flex flex-1 flex-col gap-2 p-4">
				<div className="flex items-center justify-between gap-2">
					<Status tone={TONE[run.status]}>{run.status}</Status>
					<Pill>{run.environment}</Pill>
				</div>
				<span className="text-base font-bold leading-6 group-hover:underline">{run.project}</span>
				<span className="text-sm text-chorus-muted">{run.tests}</span>
				{run.failure ? (
					<span className="rounded-chorus-md border border-chorus-down/40 bg-chorus-down/10 px-3 py-2 text-xs font-medium">
						{run.failure}
					</span>
				) : null}
				<span className="mt-auto text-xs font-medium text-chorus-muted">
					{run.trigger} · {run.startedLabel} · {minutes(run.duration)}
				</span>
			</div>
		</a>
	);
}

const params = new URLSearchParams(window.location.search);

export function RunsPage() {
	const [filters, setFilters] = useState<DataTableFilters>({});
	const [view, setView] = useState<DataTableView>(params.get("view") === "grid" ? "grid" : "table");
	const only = (status: Run["status"]) =>
		filters.status?.length === 1 && filters.status[0] === status;
	const toggle = (status: Run["status"]) => setFilters(only(status) ? {} : { status: [status] });

	return (
		<>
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
			<StatTiles>
				<StatTile
					label="Failed"
					tone="failure"
					value={2}
					detail="Show the failed runs"
					pressed={only("Failed")}
					onClick={() => toggle("Failed")}
				/>
				<StatTile
					label="Running"
					tone="running"
					value={1}
					detail="Right now"
					pressed={only("Running")}
					onClick={() => toggle("Running")}
				/>
				<StatTile label="Pass rate" value="87%" detail="20 of 23 finished runs" />
				<StatTile label="Median duration" value="1m 50s" detail="Queued to finished" />
			</StatTiles>
			<DataTable
				label="Runs"
				data={RUNS}
				columns={COLUMNS}
				initialSorting={[{ id: "started", desc: true }]}
				initialColumnVisibility={{ environment: false }}
				searchText={(run) => `${run.project} ${run.environment} ${run.detail}`}
				searchPlaceholder="Search runs…"
				facets={[
					{ columnId: "status", label: "Status" },
					{ columnId: "project", label: "Project", allLabel: "All projects", variant: "select" },
					{
						columnId: "environment",
						label: "Environment",
						allLabel: "All environments",
						variant: "select",
					},
				]}
				filters={filters}
				onFiltersChange={setFilters}
				renderCard={(run) => <RunCard run={run} />}
				view={view}
				onViewChange={setView}
				cardMinWidth="20rem"
				exportName="runs"
			/>
		</>
	);
}
