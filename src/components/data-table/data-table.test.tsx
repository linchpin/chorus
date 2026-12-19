import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { StatTile, StatTiles } from "../stat-tile";
import { DataTable, type DataTableFilters, type DataTableProps } from "./data-table";
import { chorusColumns } from "./features";

interface Run {
	id: string;
	project: string;
	environment: string;
	status: string;
	duration: number;
}

const RUNS: Run[] = [
	{
		id: "r1",
		project: "Marketing site",
		environment: "Production",
		status: "Failed",
		duration: 112,
	},
	{ id: "r2", project: "Client portal", environment: "Staging", status: "Running", duration: 48 },
	{ id: "r3", project: "Shop", environment: "Production", status: "Passed", duration: 188 },
	{ id: "r4", project: "Docs", environment: "Staging", status: "Passed", duration: 58 },
	{ id: "r5", project: "acme admin", environment: "Production", status: "Failed", duration: 151 },
];

const column = chorusColumns<Run>();
const COLUMNS = column.columns([
	column.accessor("project", { header: "Project" }),
	column.accessor("environment", { header: "Environment" }),
	column.accessor("status", { header: "Status" }),
	column.accessor("duration", {
		header: "Duration",
		meta: { align: "right", sortLabels: { desc: "Slowest first", asc: "Fastest first" } },
	}),
]);

function renderTable(props: Partial<DataTableProps<Run>> = {}) {
	return render(
		<DataTable
			label="Runs"
			data={RUNS}
			columns={COLUMNS}
			searchText={(run) => `${run.project} ${run.environment}`}
			searchPlaceholder="Search runs…"
			{...props}
		/>,
	);
}

/** The first column's text, row by row: the order the table shows. */
function projects() {
	const table = screen.getByRole("table", { name: "Runs" });
	return within(table)
		.getAllByRole("row")
		.slice(1)
		.map((row) => within(row).getAllByRole("cell")[0]?.textContent);
}

/** A page that keeps the table's search text itself, as one holding it in the URL would. */
function SearchOwner({ seen }: { seen: string[] }) {
	const [search, setSearch] = useState("shop");
	return (
		<DataTable
			label="Runs"
			data={RUNS}
			columns={COLUMNS}
			searchText={(run) => run.project}
			searchPlaceholder="Search runs"
			search={search}
			onSearchChange={(next) => {
				seen.push(next);
				setSearch(next);
			}}
		/>
	);
}

describe("DataTable", () => {
	it("shows every row with uppercase, sortable column heads", () => {
		renderTable();
		expect(projects()).toEqual(["Marketing site", "Client portal", "Shop", "Docs", "acme admin"]);
		const head = screen.getByRole("columnheader", { name: /Project/ });
		expect(head.getAttribute("aria-sort")).toBe("none");
		expect(head.className).toContain("uppercase");
	});

	it("sorts by a column, case-insensitively, and says which way", async () => {
		const user = userEvent.setup();
		renderTable();
		await user.click(screen.getByRole("button", { name: "Project" }));
		expect(screen.getByRole("columnheader", { name: /Project/ }).getAttribute("aria-sort")).toBe(
			"ascending",
		);
		expect(projects()).toEqual(["acme admin", "Client portal", "Docs", "Marketing site", "Shop"]);

		await user.click(screen.getByRole("button", { name: "Project" }));
		expect(screen.getByRole("columnheader", { name: /Project/ }).getAttribute("aria-sort")).toBe(
			"descending",
		);
		expect(projects()[0]).toBe("Shop");
	});

	it("aligns numbers right and sorts them as numbers, largest first", async () => {
		const user = userEvent.setup();
		renderTable();
		const cell = within(screen.getAllByRole("row")[1] as HTMLElement).getAllByRole("cell")[3];
		expect(cell?.className).toContain("text-right");

		// TanStack sorts a number column largest first on the first click.
		await user.click(screen.getByRole("button", { name: "Duration" }));
		expect(projects()).toEqual(["Shop", "acme admin", "Marketing site", "Docs", "Client portal"]);
		await user.click(screen.getByRole("button", { name: "Duration" }));
		expect(projects()[0]).toBe("Client portal");
	});

	it("starts from an initial sort", () => {
		renderTable({ initialSorting: [{ id: "duration", desc: false }] });
		expect(projects()).toEqual(["Client portal", "Docs", "Marketing site", "acme admin", "Shop"]);
	});

	it("searches every word, so a second word narrows", async () => {
		const user = userEvent.setup();
		renderTable();
		const search = screen.getByRole("searchbox", { name: "Search runs" });
		await user.type(search, "production");
		expect(projects()).toEqual(["Marketing site", "Shop", "acme admin"]);
		await user.type(search, " acme");
		expect(projects()).toEqual(["acme admin"]);
		expect(screen.getByText(/1 row, filtered from 5/)).toBeTruthy();
	});

	it("matches letters in order when fuzzy search is on", async () => {
		const user = userEvent.setup();
		renderTable({ fuzzySearch: true });
		await user.type(screen.getByRole("searchbox", { name: "Search runs" }), "mktg");
		expect(projects()).toEqual(["Marketing site"]);
	});

	it("filters by a facet's pills, with counts, and combines them on shift-click", async () => {
		const user = userEvent.setup();
		renderTable({ facets: [{ columnId: "status", label: "Status" }] });
		const facet = screen.getByRole("group", { name: "Status" });
		expect(within(facet).getByRole("button", { name: "All 5" }).getAttribute("aria-pressed")).toBe(
			"true",
		);

		await user.click(within(facet).getByRole("button", { name: "Failed 2" }));
		expect(projects()).toEqual(["Marketing site", "acme admin"]);

		await user.keyboard("{Shift>}");
		await user.click(within(facet).getByRole("button", { name: "Running 1" }));
		await user.keyboard("{/Shift}");
		expect(projects()).toEqual(["Marketing site", "Client portal", "acme admin"]);

		await user.click(screen.getByRole("button", { name: "Clear filters" }));
		expect(projects()).toHaveLength(5);
	});

	it("resets to its starting filters rather than clearing them", async () => {
		const user = userEvent.setup();
		renderTable({
			facets: [{ columnId: "status", label: "Status" }],
			initialFilters: { status: ["Failed"] },
		});
		expect(projects()).toEqual(["Marketing site", "acme admin"]);
		await user.click(
			within(screen.getByRole("group", { name: "Status" })).getByRole("button", { name: /^All/ }),
		);
		expect(projects()).toHaveLength(5);
		await user.click(screen.getByRole("button", { name: "Reset filters" }));
		expect(projects()).toEqual(["Marketing site", "acme admin"]);
	});

	it("pages, saying the range in words", async () => {
		const user = userEvent.setup();
		const many = Array.from({ length: 30 }, (_, index) => ({
			...RUNS[0],
			id: `run-${index}`,
			project: `Project ${String(index + 1).padStart(2, "0")}`,
		})) as Run[];
		renderTable({ data: many });
		expect(screen.getByText("1 to 25 of 30")).toBeTruthy();
		expect(screen.getByRole("button", { name: "Previous page" })).toHaveProperty("disabled", true);

		await user.click(screen.getByRole("button", { name: "Next page" }));
		expect(screen.getByText("26 to 30 of 30")).toBeTruthy();
		expect(projects()[0]).toBe("Project 26");

		await user.selectOptions(screen.getByRole("combobox", { name: "Rows" }), "50");
		expect(screen.getByText("30 rows")).toBeTruthy();
	});

	it("keeps the reader's page when the rows refresh, and steps back when they shrink", async () => {
		const user = userEvent.setup();
		const many = (count: number) =>
			Array.from({ length: count }, (_, index) => ({
				...RUNS[0],
				id: `run-${index}`,
				project: `Project ${String(index + 1).padStart(2, "0")}`,
			})) as Run[];
		const { rerender } = renderTable({ data: many(60) });
		await user.click(screen.getByRole("button", { name: "Next page" }));
		await user.click(screen.getByRole("button", { name: "Next page" }));
		expect(screen.getByText("51 to 60 of 60")).toBeTruthy();

		// A refetch hands the table new objects with the same rows.
		rerender(<DataTable label="Runs" data={many(60)} columns={COLUMNS} />);
		expect(screen.getByText("51 to 60 of 60")).toBeTruthy();

		// The list shrank below page 3, so the table shows the last page there is.
		rerender(<DataTable label="Runs" data={many(40)} columns={COLUMNS} />);
		expect(screen.getByText("26 to 40 of 40")).toBeTruthy();
	});

	it("lets the page own the search text, to keep it in the URL", async () => {
		const user = userEvent.setup();
		const seen: string[] = [];
		render(<SearchOwner seen={seen} />);
		const box = screen.getByRole("searchbox", { name: "Search runs" });
		expect((box as HTMLInputElement).value).toBe("shop");
		expect(projects()).toEqual(["Shop"]);

		await user.clear(box);
		await user.type(box, "docs");
		expect(projects()).toEqual(["Docs"]);
		expect(seen.at(-1)).toBe("docs");

		await user.click(screen.getByRole("button", { name: "Clear filters" }));
		expect(seen.at(-1)).toBe("");
		expect(projects()).toHaveLength(RUNS.length);
	});

	it("goes back to the first page for a new search", async () => {
		const user = userEvent.setup();
		const many = Array.from({ length: 30 }, (_, index) => ({
			...RUNS[0],
			id: `run-${index}`,
			project: `Project ${String(index + 1).padStart(2, "0")}`,
		})) as Run[];
		renderTable({ data: many });
		await user.click(screen.getByRole("button", { name: "Next page" }));
		expect(screen.getByText("26 to 30 of 30")).toBeTruthy();

		await user.type(screen.getByRole("searchbox", { name: "Search runs" }), "project");
		expect(screen.getByText("1 to 25 of 30")).toBeTruthy();
	});

	it("hides a column from the Columns menu", async () => {
		const user = userEvent.setup();
		renderTable();
		await user.click(screen.getByRole("button", { name: "Columns" }));
		await user.click(await screen.findByRole("menuitemcheckbox", { name: "Environment" }));
		expect(screen.queryByRole("columnheader", { name: /Environment/ })).toBeNull();
	});

	it("exports the rows in view, filtered and sorted, as CSV", async () => {
		const user = userEvent.setup();
		const blobs: Blob[] = [];
		const createObjectURL = vi.fn((blob: Blob) => {
			blobs.push(blob);
			return "blob:csv";
		});
		Object.assign(URL, { createObjectURL, revokeObjectURL: vi.fn() });
		const click = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});

		renderTable({ exportName: "runs" });
		await user.type(screen.getByRole("searchbox", { name: "Search runs" }), "staging");
		await user.click(screen.getByRole("button", { name: "CSV" }));

		expect(click).toHaveBeenCalledOnce();
		expect(await blobs[0]?.text()).toBe(
			"Project,Environment,Status,Duration\nClient portal,Staging,Running,48\nDocs,Staging,Passed,58",
		);
		click.mockRestore();
	});

	it("opens a row's drill-down by clicking the row", async () => {
		const user = userEvent.setup();
		renderTable({ renderExpanded: (run) => <p>Steps for {run.project}</p> });
		await user.click(screen.getByText("Shop"));
		expect(screen.getByText("Steps for Shop")).toBeTruthy();
		await user.click(screen.getAllByRole("button", { name: "Collapse row" })[0] as HTMLElement);
		expect(screen.queryByText("Steps for Shop")).toBeNull();
	});

	it("opens the one row a link points at, once", () => {
		renderTable({
			renderExpanded: (run) => <p>Steps for {run.project}</p>,
			autoExpand: (run) => run.id === "r3",
		});
		expect(screen.getByText("Steps for Shop")).toBeTruthy();
	});

	it("acts only on selected rows that are showing", async () => {
		const user = userEvent.setup();
		const act = vi.fn();
		renderTable({
			selectable: true,
			selectLabel: (run) => run.project,
			renderBulkActions: (rows) => (
				<button type="button" onClick={() => act(rows.map((row) => row.project))}>
					Rerun
				</button>
			),
		});
		await user.click(screen.getByRole("checkbox", { name: "Select Shop" }));
		await user.click(screen.getByRole("checkbox", { name: "Select Docs" }));
		expect(screen.getByText("2 selected")).toBeTruthy();

		await user.type(screen.getByRole("searchbox", { name: "Search runs" }), "shop");
		await user.click(screen.getByRole("button", { name: "Rerun" }));
		expect(act).toHaveBeenCalledWith(["Shop"]);
	});

	it("says why the table is empty", async () => {
		const user = userEvent.setup();
		const { unmount } = renderTable({ data: [], emptyMessage: "No runs yet." });
		expect(screen.getByText("No runs yet.")).toBeTruthy();
		unmount();
		renderTable();
		await user.type(screen.getByRole("searchbox", { name: "Search runs" }), "zzz");
		expect(screen.getByText("Nothing matches the search or the filters.")).toBeTruthy();
	});
});

describe("DataTable grid view", () => {
	const card = (run: Run) => (
		<article aria-label={run.project}>
			<h3>{run.project}</h3>
		</article>
	);

	it("offers a grid only when it can draw cards", () => {
		renderTable();
		expect(screen.queryByRole("group", { name: "View" })).toBeNull();
	});

	it("switches between the table and cards, keeping search and filters", async () => {
		const user = userEvent.setup();
		const onViewChange = vi.fn();
		renderTable({ renderCard: card, onViewChange });
		await user.type(screen.getByRole("searchbox", { name: "Search runs" }), "staging");

		const view = screen.getByRole("group", { name: "View" });
		await user.click(within(view).getByRole("button", { name: "Grid" }));

		expect(onViewChange).toHaveBeenCalledWith("grid");
		expect(within(view).getByRole("button", { name: "Grid" }).getAttribute("aria-pressed")).toBe(
			"true",
		);
		expect(screen.queryByRole("table")).toBeNull();
		const cards = within(screen.getByRole("list", { name: "Runs" })).getAllByRole("article");
		expect(cards.map((one) => one.getAttribute("aria-label"))).toEqual(["Client portal", "Docs"]);
		// The Columns menu belongs to the table; the grid sorts from its own menu instead.
		expect(screen.queryByRole("button", { name: "Columns" })).toBeNull();
		expect(screen.getByRole("combobox", { name: "Sort cards" })).toBeTruthy();
	});

	it("can open in the grid", () => {
		renderTable({ renderCard: card, defaultView: "grid" });
		expect(screen.getByRole("list", { name: "Runs" })).toBeTruthy();
	});
});

/** A page that owns the table's filters, so a stat tile can set them. */
function RunsPage() {
	const [filters, setFilters] = useState<DataTableFilters>({});
	const failed = filters.status?.length === 1 && filters.status[0] === "Failed";
	return (
		<>
			<StatTiles>
				<StatTile
					label="Failed"
					tone="failure"
					value={2}
					detail="Show the failed runs"
					pressed={failed}
					onClick={() => setFilters(failed ? {} : { status: ["Failed"] })}
				/>
				<StatTile label="Pass rate" value="87%" detail="Last 7 days" />
			</StatTiles>
			<DataTable
				label="Runs"
				data={RUNS}
				columns={COLUMNS}
				facets={[{ columnId: "status", label: "Status" }]}
				filters={filters}
				onFiltersChange={setFilters}
			/>
		</>
	);
}

describe("StatTile filtering a DataTable", () => {
	it("sets the table's filter from the tile, and the pills follow", async () => {
		const user = userEvent.setup();
		render(<RunsPage />);
		const tile = screen.getByRole("button", { name: /Failed 2 Show the failed runs/ });
		expect(tile.getAttribute("aria-pressed")).toBe("false");

		await user.click(tile);
		expect(tile.getAttribute("aria-pressed")).toBe("true");
		expect(projects()).toEqual(["Marketing site", "acme admin"]);
		const facet = screen.getByRole("group", { name: "Status" });
		expect(
			within(facet).getByRole("button", { name: "Failed 2" }).getAttribute("aria-pressed"),
		).toBe("true");

		// And a pill moves the tile back.
		await user.click(within(facet).getByRole("button", { name: /^All/ }));
		expect(tile.getAttribute("aria-pressed")).toBe("false");
		expect(projects()).toHaveLength(5);
	});
});
