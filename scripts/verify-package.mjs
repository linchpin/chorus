// What ships is dist/, so prove dist/ is complete and importable rather than trusting that
// the build exited zero. Runs before every pack and publish.
import { existsSync, readFileSync } from "node:fs";

const required = ["dist/index.js", "dist/index.d.ts", "dist/theme.css"];
const missing = required.filter((file) => !existsSync(file));
if (missing.length) {
	console.error(`Missing from the package: ${missing.join(", ")}`);
	process.exit(1);
}

if (!readFileSync("dist/theme.css", "utf8").includes('@source "./"')) {
	console.error(
		"dist/theme.css lost its @source line, so apps would not generate Chorus's classes.",
	);
	process.exit(1);
}

const api = await import(new URL("../dist/index.js", import.meta.url));
const exportsExpected = [
	"AdminShell",
	"Button",
	"Checkbox",
	"CheckboxField",
	"DEFAULT_BRAND",
	"DataTable",
	"Dialog",
	"DialogActions",
	"Facts",
	"LinchpinLogo",
	"Notice",
	"PageHeader",
	"PillSelect",
	"RadioField",
	"Section",
	"Sections",
	"Segmented",
	"SelectField",
	"StatTile",
	"StatTiles",
	"Status",
	"SwitchField",
	"Tag",
	"TextAreaField",
	"TextField",
	"WorkspaceButton",
	"brandStyle",
	"buttonVariants",
	"chorusColumns",
	"chorusFeatures",
	"cn",
	"contrastRatio",
	"defineBrand",
	"setStyleNonce",
	"useSidebar",
];
const absent = exportsExpected.filter((name) => !(name in api));
if (absent.length) {
	console.error(`dist/index.js does not export: ${absent.join(", ")}`);
	process.exit(1);
}

console.log(
	`Package surface verified: ${required.length} files, ${exportsExpected.length} exports.`,
);
