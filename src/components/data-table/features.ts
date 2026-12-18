import {
	type CellData,
	type ColumnDef,
	type ColumnHelper,
	columnFacetingFeature,
	columnFilteringFeature,
	columnVisibilityFeature,
	createColumnHelper,
	createExpandedRowModel,
	createFacetedRowModel,
	createFacetedUniqueValues,
	createFilteredRowModel,
	createPaginatedRowModel,
	createSortedRowModel,
	globalFilteringFeature,
	type RowData,
	rowExpandingFeature,
	rowPaginationFeature,
	rowSelectionFeature,
	rowSortingFeature,
	sortFn_alphanumeric,
	sortFn_basic,
	sortFn_datetime,
	sortFn_text,
	type TableFeatures,
	tableFeatures,
} from "@tanstack/react-table";

/**
 * Every feature a Chorus table uses. TanStack Table v9 exposes an API only when its feature
 * is registered here, and the sort functions a column picks by default ("auto") resolve only
 * from this list: without `text` and `alphanumeric`, names would sort case-sensitively.
 */
export const chorusFeatures = tableFeatures({
	columnFilteringFeature,
	globalFilteringFeature,
	columnFacetingFeature,
	columnVisibilityFeature,
	rowSortingFeature,
	rowExpandingFeature,
	rowPaginationFeature,
	rowSelectionFeature,
	filteredRowModel: createFilteredRowModel(),
	facetedRowModel: createFacetedRowModel(),
	facetedUniqueValues: createFacetedUniqueValues(),
	sortedRowModel: createSortedRowModel(),
	expandedRowModel: createExpandedRowModel(),
	paginatedRowModel: createPaginatedRowModel(),
	sortFns: {
		alphanumeric: sortFn_alphanumeric,
		basic: sortFn_basic,
		datetime: sortFn_datetime,
		text: sortFn_text,
	},
});

export type ChorusFeatures = typeof chorusFeatures;

/**
 * A column of a Chorus table. A table's columns hold values of every type, so the value type
 * is open here; `chorusColumns()` keeps each column's own type while you write it.
 */
// biome-ignore lint/suspicious/noExplicitAny: one table holds columns of every value type.
export type ChorusColumnDef<TData extends RowData> = ColumnDef<ChorusFeatures, TData, any>;

/**
 * TanStack's column helper, typed to Chorus's features:
 *
 *   const column = chorusColumns<Run>();
 *   const columns = column.columns([
 *     column.accessor("projectName", { header: "Project" }),
 *     column.accessor("queuedAt", { header: "Started", meta: { sortLabels: { desc: "Newest first", asc: "Oldest first" } } }),
 *   ]);
 */
export function chorusColumns<TData extends RowData>(): ColumnHelper<ChorusFeatures, TData> {
	return createColumnHelper<ChorusFeatures, TData>();
}

declare module "@tanstack/table-core" {
	// The type parameters must match TanStack's declaration exactly for the two to merge.
	interface ColumnMeta<
		in out TFeatures extends TableFeatures,
		in out TData extends RowData,
		TValue extends CellData = CellData,
	> {
		/** Names the column in the Columns menu, the CSV header and the grid's sort menu. Defaults to a text header. */
		label?: string;
		/** `right` for numbers, so a column of counts or durations lines up. */
		align?: "left" | "right";
		/** Extra classes for the column's cells and head. */
		className?: string;
		/** How the grid's sort menu words each direction, such as `{ desc: "Newest first", asc: "Oldest first" }`. */
		sortLabels?: { asc?: string; desc?: string };
	}
}
