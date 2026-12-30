import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import {
	type ColumnFiltersState,
	type ColumnVisibilityState,
	type ExpandedState,
	flexRender,
	type PaginationState,
	type Row,
	type RowData,
	type RowSelectionState,
	type SortingState,
	type Updater,
	useTable,
} from "@tanstack/react-table";
import {
	ArrowDown,
	ArrowUp,
	ArrowUpDown,
	Check,
	ChevronDown,
	ChevronLeft,
	ChevronRight,
	Columns3,
	Download,
	LayoutGrid,
	Rows3,
	Search,
	X,
} from "lucide-react";
import {
	Fragment,
	type MouseEvent,
	type ReactNode,
	useCallback,
	useEffect,
	useMemo,
	useRef,
	useState,
} from "react";
import { cn } from "../../lib/cn";
import { Button } from "../button";
import { Checkbox } from "../checkbox";
import { PillSelect } from "../pill-select";
import { Segmented } from "../segmented";
import { downloadCsv, toCsv } from "./csv";
import { type DataTableFacet, FacetPills, FacetSelect, formatCount, labelOf } from "./facets";
import { type ChorusColumnDef, chorusFeatures } from "./features";

export type DataTableView = "table" | "grid";

/** Filters by column id, each a list of values a row's value must be one of. */
export type DataTableFilters = Record<string, string[]>;

const PAGE_SIZES = [25, 50, 100];

export interface DataTableProps<TData extends RowData> {
	data: TData[];
	columns: ChorusColumnDef<TData>[];
	/** A stable id per row, so selection and expansion survive a refetch. */
	getRowId?: (row: TData, index: number) => string;
	initialSorting?: SortingState;
	/** The text the search box matches. Without it, there is no search box. */
	searchText?: (row: TData) => string;
	/** Also match a query's letters in order, so "lnchpn" finds "linchpin.com". */
	fuzzySearch?: boolean;
	searchPlaceholder?: string;
	/** The search box's text, when the page owns it: to keep it in the URL, say. */
	search?: string;
	onSearchChange?: (search: string) => void;
	/** Faceted columns, in toolbar order. */
	facets?: DataTableFacet[];
	/** Where the facets start, and where Reset returns them. */
	initialFilters?: DataTableFilters;
	/** The facets' selection, when the page owns it: for stat tiles that filter the table. */
	filters?: DataTableFilters;
	onFiltersChange?: (filters: DataTableFilters) => void;
	/** Columns hidden at first, by id. The reader can show them from the Columns menu. */
	initialColumnVisibility?: ColumnVisibilityState;
	/** Hide the Columns menu, for a short table inside a page. */
	hideColumnsMenu?: boolean;
	/**
	 * What clicking a row does, such as opening its page. Links, buttons and fields inside a row
	 * still act on their own. Give the row a real link or button too, for the keyboard.
	 */
	onRowClick?: (row: TData) => void;
	/** A drill-down under a row, opened by clicking the row. */
	renderExpanded?: (row: TData) => ReactNode;
	/** Opens a row on the reader's behalf when it is the only row this matches, once. */
	autoExpand?: (row: TData) => boolean;
	rowClassName?: (row: TData) => string | undefined;
	/** A checkbox per row, for `renderBulkActions`. Only offered when a bulk action exists. */
	selectable?: boolean;
	selectLabel?: (row: TData) => string;
	/** Actions on the selected rows. It is only ever given rows that are showing. */
	renderBulkActions?: (rows: TData[], clear: () => void) => ReactNode;
	/** A card per row. Given one, the table offers a grid view beside the table. */
	renderCard?: (row: TData) => ReactNode;
	view?: DataTableView;
	defaultView?: DataTableView;
	onViewChange?: (view: DataTableView) => void;
	/** The narrowest a grid card gets before the grid drops a column. Defaults to 18rem. */
	cardMinWidth?: string;
	/** The page's own controls, after the search and select facets. */
	toolbar?: ReactNode;
	/** Whether the page's own toolbar controls hold a filter, so Clear filters shows. */
	filtersActive?: boolean;
	onClearFilters?: () => void;
	/** The CSV file's name stem. Omit it to hide the CSV button. */
	exportName?: string;
	pageSize?: number;
	/** False shows every row, for a list whose server does the paging ("Load older"). */
	paged?: boolean;
	/** The first fetch is in flight. */
	loading?: boolean;
	/** A refetch is in flight: the rows dim and stop taking clicks until it lands. */
	busy?: boolean;
	emptyMessage?: ReactNode;
	noMatchMessage?: ReactNode;
	/** Names the table for assistive tech. */
	label?: string;
}

/** Whether `query` is in `text`, or failing that, whether its letters appear in order. */
function fuzzyIncludes(text: string, query: string): boolean {
	if (text.includes(query)) return true;
	let matched = 0;
	for (const char of text) {
		if (char === query[matched]) matched += 1;
		if (matched === query.length) return true;
	}
	return false;
}

/** Keep rows whose value is one of the selected values. An empty selection keeps every row. */
function inSet(row: { getValue: (id: string) => unknown }, columnId: string, selected: unknown) {
	return (
		!Array.isArray(selected) ||
		selected.length === 0 ||
		selected.includes(String(row.getValue(columnId) ?? ""))
	);
}
inSet.autoRemove = (value: unknown) => !Array.isArray(value) || value.length === 0;

const toState = (filters: DataTableFilters): ColumnFiltersState =>
	Object.entries(filters)
		.filter(([, value]) => value.length > 0)
		.map(([id, value]) => ({ id, value }));

const toRecord = (state: ColumnFiltersState): DataTableFilters =>
	Object.fromEntries(
		state.map(({ id, value }) => [id, Array.isArray(value) ? value.map(String) : [String(value)]]),
	);

function resolve<T>(updater: Updater<T>, current: T): T {
	return typeof updater === "function" ? (updater as (old: T) => T)(current) : updater;
}

/**
 * Toggle a row from its checkbox, extending a range on shift-click. The checkbox is a button,
 * so the handler TanStack builds for a native input is handed the state the click asks for.
 */
function toggleRow<TData extends RowData>(
	row: Row<typeof chorusFeatures, TData>,
	event: MouseEvent,
) {
	if (event.shiftKey) window.getSelection()?.removeAllRanges();
	row.getToggleSelectedHandler()({
		shiftKey: event.shiftKey,
		target: { checked: !row.getIsSelected() },
	});
}

const TOOLBAR_BUTTON = "h-8 px-3 text-[13px]";

/**
 * The table every Chorus list renders through.
 *
 * Sorting, search, facets and paging happen here, over the rows the page fetched, so they are
 * instant and cost no requests. What the API was asked for is the page's business (its
 * filters go in `toolbar`); what the reader then narrows and rearranges is decided here.
 *
 * Columns follow TanStack's definitions (use `chorusColumns()` to type them). A sortable
 * column with a text header gets a sort button. `meta.label` names a column in menus and the
 * CSV, `meta.align: "right"` lines up numbers, and `meta.className` styles its cells.
 */
export function DataTable<TData extends RowData>({
	data,
	columns,
	getRowId,
	initialSorting = [],
	searchText,
	fuzzySearch = false,
	searchPlaceholder = "Search…",
	search,
	onSearchChange,
	facets = [],
	initialFilters,
	filters,
	onFiltersChange,
	initialColumnVisibility = {},
	hideColumnsMenu = false,
	onRowClick,
	renderExpanded,
	autoExpand,
	rowClassName,
	selectable = false,
	selectLabel,
	renderBulkActions,
	renderCard,
	view: controlledView,
	defaultView = "table",
	onViewChange,
	cardMinWidth = "18rem",
	toolbar,
	filtersActive = false,
	onClearFilters,
	exportName,
	pageSize = 25,
	paged = true,
	loading = false,
	busy = false,
	emptyMessage = "Nothing here yet.",
	noMatchMessage = "Nothing matches the search or the filters.",
	label,
}: DataTableProps<TData>) {
	const [sorting, setSorting] = useState<SortingState>(initialSorting);
	// The page can own the search text, as it can the facets.
	const [ownSearch, setOwnSearch] = useState("");
	const globalFilter = search ?? ownSearch;
	const setGlobalFilter = useCallback(
		(updater: Updater<string>) => {
			const next = resolve(updater, globalFilter);
			if (search !== undefined) onSearchChange?.(next);
			else setOwnSearch(next);
		},
		[globalFilter, search, onSearchChange],
	);
	const [startingFilters] = useState<ColumnFiltersState>(() => toState(initialFilters ?? {}));
	const [ownFilters, setOwnFilters] = useState<ColumnFiltersState>(startingFilters);
	const [columnVisibility, setColumnVisibility] =
		useState<ColumnVisibilityState>(initialColumnVisibility);
	const [expanded, setExpanded] = useState<ExpandedState>({});
	const [pagination, setPagination] = useState<PaginationState>({
		pageIndex: 0,
		pageSize: paged ? pageSize : Number.MAX_SAFE_INTEGER,
	});
	const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
	const [ownView, setOwnView] = useState<DataTableView>(defaultView);

	const gridAvailable = typeof renderCard === "function";
	const view: DataTableView = gridAvailable ? (controlledView ?? ownView) : "table";
	const setView = (next: DataTableView) => {
		setOwnView(next);
		onViewChange?.(next);
	};

	// The page can own the facets' selection, so a stat tile can set it.
	const controlled = filters !== undefined;
	const columnFilters = useMemo(
		() => (controlled ? toState(filters) : ownFilters),
		[controlled, filters, ownFilters],
	);
	const setColumnFilters = useCallback(
		(updater: Updater<ColumnFiltersState>) => {
			const next = resolve(updater, columnFilters);
			if (controlled) onFiltersChange?.(toRecord(next));
			else setOwnFilters(next);
		},
		[columnFilters, controlled, onFiltersChange],
	);

	const expandable = typeof renderExpanded === "function";
	const rowIdOf = useCallback(
		(row: TData, index: number) =>
			getRowId ? getRowId(row, index) : String((row as { id?: unknown }).id ?? index),
		[getRowId],
	);

	// Rows opened on the reader's behalf, so collapsing one keeps it closed.
	const autoExpanded = useRef(new Set<string>());
	useEffect(() => {
		if (!expandable || !autoExpand) return;
		const matches = data.filter(autoExpand);
		if (matches.length !== 1 || matches[0] === undefined) return;
		const id = rowIdOf(matches[0], data.indexOf(matches[0]));
		if (autoExpanded.current.has(id)) return;
		autoExpanded.current.add(id);
		setExpanded((current) => (current === true ? current : { ...current, [id]: true }));
	}, [data, expandable, autoExpand, rowIdOf]);

	const table = useTable({
		features: chorusFeatures,
		data,
		columns,
		getRowId: rowIdOf,
		state: {
			sorting,
			globalFilter,
			columnFilters,
			columnVisibility,
			expanded,
			pagination,
			rowSelection,
		},
		defaultColumn: { filterFn: inSet },
		onSortingChange: setSorting,
		onGlobalFilterChange: setGlobalFilter,
		onColumnFiltersChange: setColumnFilters,
		onColumnVisibilityChange: setColumnVisibility,
		onExpandedChange: setExpanded,
		onPaginationChange: setPagination,
		onRowSelectionChange: setRowSelection,
		enableRowSelection: selectable,
		// Every word must appear somewhere in the row's text, so "acme staging" narrows.
		globalFilterFn: (row, _columnId, query) => {
			const words = String(query ?? "")
				.trim()
				.toLowerCase()
				.split(/\s+/)
				.filter(Boolean);
			if (!words.length) return true;
			const text = (searchText ? searchText(row.original) : "").toLowerCase();
			return words.every((word) => (fuzzySearch ? fuzzyIncludes(text, word) : text.includes(word)));
		},
		getRowCanExpand: () => expandable,
		// The page is reset below, by what the reader asked for, not by every new `data`: a
		// list that refreshes itself every few seconds must not throw the reader back to page 1.
		autoResetPageIndex: false,
		autoResetExpanded: false,
	});

	// A new search, sort or filter is a different list, so it starts on its first page.
	const listKey = JSON.stringify([sorting, globalFilter, columnFilters]);
	const [pagedListKey, setPagedListKey] = useState(listKey);
	if (pagedListKey !== listKey) {
		setPagedListKey(listKey);
		if (pagination.pageIndex !== 0) setPagination({ ...pagination, pageIndex: 0 });
	}
	// Fewer rows than before (the page's own filters, or a refresh): stay on the last page
	// that still exists rather than showing an empty one.
	const lastPage = Math.max(0, table.getPageCount() - 1);
	if (pagination.pageIndex > lastPage) setPagination({ ...pagination, pageIndex: lastPage });

	const rows = table.getRowModel().rows;
	const filteredCount = table.getPrePaginatedRowModel().rows.length;
	const { pageIndex } = pagination;
	const first = filteredCount ? pageIndex * pagination.pageSize + 1 : 0;
	const last = Math.min((pageIndex + 1) * pagination.pageSize, filteredCount);
	const pageSizes = [...new Set([pageSize, ...PAGE_SIZES])].sort((a, b) => a - b);
	const hideable = table.getAllLeafColumns().filter((column) => column.getCanHide());
	const columnCount =
		table.getVisibleLeafColumns().length + (expandable ? 1 : 0) + (selectable ? 1 : 0);
	const selected = selectable
		? table.getFilteredSelectedRowModel().rows.map((row) => row.original)
		: [];
	const allSelected = selectable && table.getIsAllRowsSelected();
	const facetColumns = facets.flatMap((facet) => {
		const column = table.getColumn(facet.columnId);
		return column ? [{ facet, column }] : [];
	});
	const pillFacets = facetColumns.filter(({ facet }) => facet.variant !== "select");
	const selectFacets = facetColumns.filter(({ facet }) => facet.variant === "select");
	const filtersMoved = JSON.stringify(columnFilters) !== JSON.stringify(startingFilters);
	const anyFilter = Boolean(globalFilter) || filtersMoved || filtersActive;

	const clearSelection = () => setRowSelection({});
	const clearFilters = () => {
		setGlobalFilter("");
		setColumnFilters(startingFilters);
		onClearFilters?.();
	};

	const exportCsv = () => {
		const exported = table.getVisibleLeafColumns().filter((column) => column.accessorFn);
		const csvRows = table
			.getPrePaginatedRowModel()
			.rows.map((row) => exported.map((column) => row.getValue(column.id)));
		downloadCsv(exportName ?? "export", toCsv(exported.map(labelOf), csvRows));
	};

	// The grid's sort menu: each sortable column, both ways, worded by `meta.sortLabels`.
	const sortOptions = table
		.getAllLeafColumns()
		.filter((column) => column.getCanSort())
		.flatMap((column) => {
			const name = labelOf(column);
			const words = column.columnDef.meta?.sortLabels;
			return [
				{ value: `${column.id}:desc`, label: words?.desc ?? `${name}, descending` },
				{ value: `${column.id}:asc`, label: words?.asc ?? `${name}, ascending` },
			];
		});
	const sortValue = sorting[0] ? `${sorting[0].id}:${sorting[0].desc ? "desc" : "asc"}` : "none";

	const rowClickable = expandable || Boolean(onRowClick);
	const showColumnsMenu = hideable.length > 0 && !hideColumnsMenu;
	const showToolbar = Boolean(
		searchText ||
			selectFacets.length ||
			toolbar ||
			anyFilter ||
			gridAvailable ||
			showColumnsMenu ||
			exportName,
	);

	const pageLabel = view === "grid" ? "Cards" : "Rows";

	return (
		<div
			data-slot="data-table"
			className="flex w-full min-w-0 flex-col gap-3 font-chorus text-chorus-ink"
		>
			{showToolbar ? (
				<div className="flex flex-wrap items-center gap-2">
					{searchText ? (
						<label className="relative flex min-w-48 flex-1 items-center sm:max-w-xs">
							<span className="sr-only">{searchPlaceholder.replace(/…$/, "")}</span>
							<Search
								aria-hidden="true"
								className="pointer-events-none absolute left-3 size-3.5 text-chorus-muted"
							/>
							<input
								type="search"
								value={globalFilter}
								onChange={(event) => setGlobalFilter(event.target.value)}
								placeholder={searchPlaceholder}
								className="h-8 w-full rounded-full border border-chorus-field-line bg-chorus-surface pr-3 pl-8 text-sm text-chorus-ink placeholder:text-chorus-muted hover:border-chorus-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-chorus-focus"
							/>
						</label>
					) : null}
					{selectFacets.map(({ facet, column }) => (
						<FacetSelect key={facet.columnId} column={column} facet={facet} />
					))}
					{toolbar}
					{anyFilter ? (
						<Button variant="plain" size="sm" className={TOOLBAR_BUTTON} onClick={clearFilters}>
							<X aria-hidden="true" />
							{startingFilters.length ? "Reset filters" : "Clear filters"}
						</Button>
					) : null}
					<div className="ml-auto flex flex-wrap items-center gap-2">
						{gridAvailable ? (
							<Segmented
								label="View"
								value={view}
								onValueChange={setView}
								options={[
									{ value: "table", label: "Table", icon: Rows3 },
									{ value: "grid", label: "Grid", icon: LayoutGrid },
								]}
							/>
						) : null}
						{view === "grid" && sortOptions.length ? (
							<PillSelect
								label="Sort cards"
								value={sortValue}
								onValueChange={(value) => {
									if (value === "none") return setSorting([]);
									const [id, direction] = value.split(":");
									setSorting([{ id: id ?? "", desc: direction === "desc" }]);
								}}
								options={[{ value: "none", label: "Default order" }, ...sortOptions]}
							/>
						) : null}
						{view === "table" && showColumnsMenu ? (
							<DropdownMenu.Root>
								<DropdownMenu.Trigger asChild>
									<Button variant="ghost" size="sm" className={TOOLBAR_BUTTON}>
										<Columns3 aria-hidden="true" />
										Columns
									</Button>
								</DropdownMenu.Trigger>
								<DropdownMenu.Portal>
									<DropdownMenu.Content
										align="end"
										sideOffset={6}
										className="z-50 min-w-48 rounded-chorus-lg border border-chorus-line bg-chorus-surface p-1.5 font-chorus text-sm text-chorus-ink"
									>
										<DropdownMenu.Label className="px-3 py-1.5 text-xs font-bold uppercase tracking-[0.04em] text-chorus-muted">
											Show columns
										</DropdownMenu.Label>
										{hideable.map((column) => (
											<DropdownMenu.CheckboxItem
												key={column.id}
												checked={column.getIsVisible()}
												onCheckedChange={(value) => column.toggleVisibility(Boolean(value))}
												onSelect={(event) => event.preventDefault()}
												className="relative flex h-9 cursor-pointer select-none items-center rounded-chorus-md pr-3 pl-8 outline-none data-[highlighted]:bg-chorus-hover"
											>
												<DropdownMenu.ItemIndicator className="absolute left-3">
													<Check aria-hidden="true" className="size-3.5" />
												</DropdownMenu.ItemIndicator>
												{labelOf(column)}
											</DropdownMenu.CheckboxItem>
										))}
									</DropdownMenu.Content>
								</DropdownMenu.Portal>
							</DropdownMenu.Root>
						) : null}
						{exportName ? (
							<Button
								variant="ghost"
								size="sm"
								className={TOOLBAR_BUTTON}
								disabled={!filteredCount}
								onClick={exportCsv}
							>
								<Download aria-hidden="true" />
								CSV
							</Button>
						) : null}
					</div>
				</div>
			) : null}

			{pillFacets.length ? (
				<div className="flex flex-wrap items-center gap-x-6 gap-y-2">
					{pillFacets.map(({ facet, column }) => (
						<FacetPills key={facet.columnId} column={column} facet={facet} />
					))}
				</div>
			) : null}

			{selected.length ? (
				<div className="flex flex-wrap items-center gap-2 rounded-chorus-lg border border-chorus-line bg-chorus-ground px-3 py-2">
					<span className="text-[13px] font-bold tabular-nums">
						{formatCount(selected.length)} selected
					</span>
					{renderBulkActions?.(selected, clearSelection)}
					<Button
						variant="plain"
						size="sm"
						className={cn(TOOLBAR_BUTTON, "ml-auto")}
						onClick={clearSelection}
					>
						<X aria-hidden="true" />
						Clear selection
					</Button>
				</div>
			) : null}

			{view === "grid" ? (
				<div
					aria-busy={busy || undefined}
					className={cn("transition-opacity", busy && "pointer-events-none opacity-50")}
				>
					{rows.length ? (
						<ul
							aria-label={label}
							style={{ "--chorus-card-min": cardMinWidth } as React.CSSProperties}
							className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(min(var(--chorus-card-min),100%),1fr))] gap-4 p-0"
						>
							{rows.map((row) => (
								<li key={row.id} className="flex min-w-0">
									{renderCard?.(row.original)}
								</li>
							))}
						</ul>
					) : (
						<p className="m-0 rounded-chorus-lg border border-chorus-line px-4 py-10 text-center text-sm text-chorus-muted">
							{loading && !data.length ? "Loading…" : data.length ? noMatchMessage : emptyMessage}
						</p>
					)}
				</div>
			) : (
				<div
					aria-busy={busy || undefined}
					className={cn(
						// `relative` keeps visually hidden text in the cells inside the scroll area.
						"relative overflow-x-auto rounded-chorus-lg border border-chorus-line bg-chorus-surface transition-opacity",
						busy && "pointer-events-none opacity-50",
					)}
				>
					<table aria-label={label} className="w-full border-collapse text-sm tabular-nums">
						<thead className="bg-chorus-row-hover">
							{table.getHeaderGroups().map((group) => (
								<tr key={group.id} className="border-b border-chorus-line">
									{selectable ? (
										<th className="w-10 pl-4 align-middle">
											<Checkbox
												checked={allSelected ? true : selected.length ? "indeterminate" : false}
												onCheckedChange={() => table.toggleAllRowsSelected(!allSelected)}
												disabled={!filteredCount}
												aria-label={
													allSelected
														? "Deselect all rows"
														: `Select all ${formatCount(filteredCount)} rows`
												}
											/>
										</th>
									) : null}
									{expandable ? (
										<th className="w-8">
											<span className="sr-only">Expand</span>
										</th>
									) : null}
									{group.headers.map((header) => {
										const { column } = header;
										const sortable = column.getCanSort();
										const sorted = column.getIsSorted();
										const title = column.columnDef.header;
										const right = column.columnDef.meta?.align === "right";
										const Arrow =
											sorted === "asc" ? ArrowUp : sorted === "desc" ? ArrowDown : ArrowUpDown;
										return (
											<th
												key={header.id}
												scope="col"
												aria-sort={
													sortable
														? sorted === "asc"
															? "ascending"
															: sorted === "desc"
																? "descending"
																: "none"
														: undefined
												}
												className={cn(
													"h-10 whitespace-nowrap px-4 text-left align-middle text-xs font-bold uppercase tracking-[0.04em] text-chorus-muted",
													right && "text-right",
													column.columnDef.meta?.className,
												)}
											>
												{header.isPlaceholder ? null : sortable && typeof title === "string" ? (
													<button
														type="button"
														onClick={column.getToggleSortingHandler()}
														className={cn(
															"inline-flex items-center gap-1 rounded-chorus-sm uppercase tracking-[0.04em] transition-colors hover:text-chorus-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-chorus-focus",
															sorted && "text-chorus-ink",
															right && "flex-row-reverse",
														)}
													>
														{title}
														<Arrow
															aria-hidden="true"
															className={cn("size-3", !sorted && "opacity-50")}
														/>
													</button>
												) : (
													flexRender(title, header.getContext())
												)}
											</th>
										);
									})}
								</tr>
							))}
						</thead>
						<tbody>
							{rows.map((row) => {
								const open = row.getIsExpanded();
								return (
									<Fragment key={row.id}>
										<tr
											onClick={
												rowClickable
													? (event) => {
															// Buttons, links and fields inside a row act on their own.
															if (
																!(event.target as HTMLElement).closest(
																	"button, a, input, [role=menuitem]",
																)
															) {
																if (expandable) row.toggleExpanded();
																else onRowClick?.(row.original);
															}
														}
													: undefined
											}
											className={cn(
												"border-b border-chorus-line transition-colors last:border-0 hover:bg-chorus-row-hover",
												rowClickable && "cursor-pointer",
												open && "bg-chorus-ground",
												row.getIsSelected() && "bg-chorus-ground",
												rowClassName?.(row.original),
											)}
										>
											{selectable ? (
												<td
													className={cn(
														"w-10 pl-4",
														expandable ? "pt-3 align-top" : "align-middle",
													)}
												>
													<Checkbox
														checked={row.getIsSelected()}
														onClick={(event) => toggleRow(row, event)}
														aria-label={
															selectLabel ? `Select ${selectLabel(row.original)}` : "Select row"
														}
													/>
												</td>
											) : null}
											{expandable ? (
												<td className="pl-2 align-top">
													<button
														type="button"
														onClick={() => row.toggleExpanded()}
														aria-expanded={open}
														aria-label={open ? "Collapse row" : "Expand row"}
														className="mt-2 rounded-chorus-sm p-0.5 text-chorus-muted hover:text-chorus-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-chorus-focus"
													>
														{open ? (
															<ChevronDown aria-hidden="true" className="size-4" />
														) : (
															<ChevronRight aria-hidden="true" className="size-4" />
														)}
													</button>
												</td>
											) : null}
											{row.getVisibleCells().map((cell) => (
												<td
													key={cell.id}
													className={cn(
														"px-4 py-2.5 align-middle leading-5",
														expandable && "align-top",
														cell.column.columnDef.meta?.align === "right" && "text-right",
														cell.column.columnDef.meta?.className,
													)}
												>
													{flexRender(cell.column.columnDef.cell, cell.getContext())}
												</td>
											))}
										</tr>
										{open && renderExpanded ? (
											<tr className="border-b border-chorus-line bg-chorus-ground last:border-0">
												<td colSpan={columnCount} className="px-4 py-4">
													{renderExpanded(row.original)}
												</td>
											</tr>
										) : null}
									</Fragment>
								);
							})}
							{rows.length ? null : (
								<tr>
									<td
										colSpan={columnCount}
										className="px-4 py-10 text-center text-sm text-chorus-muted"
									>
										{loading && !data.length
											? "Loading…"
											: data.length
												? noMatchMessage
												: emptyMessage}
									</td>
								</tr>
							)}
						</tbody>
					</table>
				</div>
			)}

			{filteredCount > 0 ? (
				<div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-chorus-muted">
					<span className="tabular-nums">
						{filteredCount > pagination.pageSize
							? `${formatCount(first)} to ${formatCount(last)} of ${formatCount(filteredCount)}`
							: `${formatCount(filteredCount)} ${view === "grid" ? (filteredCount === 1 ? "card" : "cards") : filteredCount === 1 ? "row" : "rows"}`}
						{filteredCount !== data.length ? `, filtered from ${formatCount(data.length)}` : ""}
					</span>
					{paged && filteredCount > (pageSizes[0] ?? 0) ? (
						<div className="flex items-center gap-2">
							<label className="flex items-center gap-1.5">
								{pageLabel}
								<select
									value={pagination.pageSize}
									onChange={(event) => table.setPageSize(Number(event.target.value))}
									className="h-8 rounded-full border border-chorus-field-line bg-chorus-surface px-2 text-xs text-chorus-ink hover:border-chorus-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-chorus-focus"
								>
									{pageSizes.map((size) => (
										<option key={size} value={size}>
											{size}
										</option>
									))}
								</select>
							</label>
							<Button
								variant="ghost"
								size="icon-sm"
								onClick={() => table.previousPage()}
								disabled={!table.getCanPreviousPage()}
								aria-label="Previous page"
							>
								<ChevronLeft aria-hidden="true" />
							</Button>
							<Button
								variant="ghost"
								size="icon-sm"
								onClick={() => table.nextPage()}
								disabled={!table.getCanNextPage()}
								aria-label="Next page"
							>
								<ChevronRight aria-hidden="true" />
							</Button>
						</div>
					) : null}
				</div>
			) : null}
		</div>
	);
}
