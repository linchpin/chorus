import type { Column, RowData } from "@tanstack/react-table";
import type { MouseEvent } from "react";
import { cn } from "../../lib/cn";
import { PillSelect } from "../pill-select";
import type { ChorusFeatures } from "./features";

export interface DataTableFacetOption {
	value: string;
	label: string;
	title?: string;
}

/** A quick pick of several values at once, such as "To fix" for failed and cancelled. */
export interface DataTableFacetPreset {
	label: string;
	value: string[];
	title?: string;
}

/**
 * Filters one column to the values the reader picks, showing how many rows carry each.
 * Values are compared as strings. Without `options`, the facet offers every value the column
 * holds, busiest first. `variant: "select"` suits a column with too many values for pills.
 */
export interface DataTableFacet {
	columnId: string;
	label?: string;
	options?: DataTableFacetOption[];
	allLabel?: string;
	presets?: DataTableFacetPreset[];
	variant?: "pills" | "select";
}

type ChorusColumn<TData extends RowData> = Column<ChorusFeatures, TData, unknown>;

export const formatCount = (value: number): string =>
	Number(value || 0).toLocaleString(undefined, { maximumFractionDigits: 0 });

/** A column's name, for menus, the CSV and the sort list: `meta.label`, else a text header. */
export function labelOf<TData extends RowData>(column: ChorusColumn<TData>): string {
	const header = column.columnDef.header;
	return column.columnDef.meta?.label ?? (typeof header === "string" ? header : column.id);
}

/** Facet counts keyed by each value's string form, because a selection holds strings. */
function countsOf<TData extends RowData>(column: ChorusColumn<TData>): Map<string, number> {
	const counts = new Map<string, number>();
	for (const [value, count] of column.getFacetedUniqueValues()) {
		const key = String(value ?? "");
		counts.set(key, (counts.get(key) ?? 0) + count);
	}
	return counts;
}

function selectedOf<TData extends RowData>(column: ChorusColumn<TData>): string[] {
	const value = column.getFilterValue();
	return Array.isArray(value) ? value.map(String) : [];
}

/**
 * The values a facet offers: its own options in their order, or every value the column holds,
 * busiest first. A value no row carries is offered only while it is selected, so a filter
 * never lists a dead end.
 */
function facetValues(
	facet: DataTableFacet,
	counts: Map<string, number>,
	selected: string[],
): DataTableFacetOption[] {
	const options =
		facet.options ??
		[...counts.keys()]
			.map((value) => ({ value, label: value || "Not recorded" }))
			.sort((a, b) => (counts.get(b.value) ?? 0) - (counts.get(a.value) ?? 0));
	return options.filter((option) => counts.has(option.value) || selected.includes(option.value));
}

const sameSet = (a: string[], b: string[]) =>
	a.length === b.length && a.every((value) => b.includes(value));

function pill(active: boolean) {
	return cn(
		"inline-flex h-7 items-center rounded-full border px-3 text-[13px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-chorus-focus",
		active
			? "border-chorus-ink bg-chorus-ink text-white"
			: "border-chorus-line bg-chorus-surface text-chorus-ink hover:border-chorus-ink",
	);
}

function Count({ value, active }: { value: number; active: boolean }) {
	return (
		<span className={cn("ml-1 tabular-nums", active ? "text-white/80" : "text-chorus-muted")}>
			{formatCount(value)}
		</span>
	);
}

/** A facet as pills, for a column with a handful of values. */
export function FacetPills<TData extends RowData>({
	column,
	facet,
}: {
	column: ChorusColumn<TData>;
	facet: DataTableFacet;
}) {
	const counts = countsOf(column);
	const selected = selectedOf(column);
	const presets = facet.presets ?? [];
	const presetActive = presets.some((preset) => sameSet(selected, preset.value));
	// A value a preset selected would just be an empty pill lit up.
	const values = facetValues(facet, counts, presetActive ? [] : selected);

	/**
	 * A click shows that value alone, which is what the pills read as. Shift, Cmd or Ctrl adds
	 * or removes it instead, to combine values. Clicking the only selected value clears it.
	 */
	const select = (event: MouseEvent, value: string) => {
		if (event.shiftKey || event.metaKey || event.ctrlKey) {
			column.setFilterValue(
				selected.includes(value) ? selected.filter((one) => one !== value) : [...selected, value],
			);
			return;
		}
		column.setFilterValue(selected.length === 1 && selected[0] === value ? undefined : [value]);
	};

	return (
		<fieldset className="m-0 flex min-w-0 flex-wrap gap-1.5 border-0 p-0">
			<legend className="sr-only">{facet.label ?? labelOf(column)}</legend>
			{presets.map((preset) => {
				const active = sameSet(selected, preset.value);
				const count = preset.value.reduce((sum, value) => sum + (counts.get(value) ?? 0), 0);
				return (
					<button
						key={preset.label}
						type="button"
						title={preset.title}
						aria-pressed={active}
						onClick={() => column.setFilterValue(preset.value)}
						className={pill(active)}
					>
						{preset.label} <Count value={count} active={active} />
					</button>
				);
			})}
			<button
				type="button"
				aria-pressed={selected.length === 0}
				onClick={() => column.setFilterValue(undefined)}
				className={pill(selected.length === 0)}
			>
				{facet.allLabel ?? "All"}{" "}
				<Count
					value={[...counts.values()].reduce((a, b) => a + b, 0)}
					active={selected.length === 0}
				/>
			</button>
			{values.map((option) => {
				const active = selected.includes(option.value);
				return (
					<button
						key={option.value}
						type="button"
						title={`${option.title ? `${option.title} ` : ""}Shift-click to combine.`}
						aria-pressed={active}
						onClick={(event) => select(event, option.value)}
						className={pill(active)}
					>
						{option.label} <Count value={counts.get(option.value) ?? 0} active={active} />
					</button>
				);
			})}
		</fieldset>
	);
}

const ALL = "__all";

/** A facet as a select, for a column with too many values for pills. It picks one at a time. */
export function FacetSelect<TData extends RowData>({
	column,
	facet,
}: {
	column: ChorusColumn<TData>;
	facet: DataTableFacet;
}) {
	const counts = countsOf(column);
	const selected = selectedOf(column);
	const allLabel = facet.allLabel ?? "All";

	return (
		<PillSelect
			label={facet.label ?? labelOf(column)}
			value={selected[0] ?? ALL}
			onValueChange={(value) => column.setFilterValue(value === ALL ? undefined : [value])}
			options={[
				{ value: ALL, label: allLabel },
				...facetValues(facet, counts, selected).map((option) => ({
					value: option.value,
					label: option.label,
					hint: formatCount(counts.get(option.value) ?? 0),
				})),
			]}
		/>
	);
}
