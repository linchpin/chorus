/** Quote one CSV field when it holds a comma, a quote or a line break. */
export function csvField(value: unknown): string {
	const text = value === null || value === undefined ? "" : String(value);
	return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

/** A CSV document from a header row and value rows. */
export function toCsv(header: unknown[], rows: unknown[][]): string {
	return [header, ...rows].map((line) => line.map(csvField).join(",")).join("\n");
}

/** Download text as a file named `<stem>-<yyyy-mm-dd>.csv`. */
export function downloadCsv(stem: string, csv: string, today: Date = new Date()): void {
	const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
	const link = document.createElement("a");
	link.href = url;
	link.download = `${stem}-${today.toISOString().slice(0, 10)}.csv`;
	link.click();
	URL.revokeObjectURL(url);
}
