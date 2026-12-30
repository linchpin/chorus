# Chorus

Linchpin's shared React admin library: one shell, one table, every property in its own color.

Every non-WordPress admin Linchpin builds (the api admin, status.linchpin.com's admin, QA) renders in the same shell and lists its records in the same table. Each property keeps one voice of its own, its header color, and they all sing the same song. Chorus is to these React apps what [`@linchpinagency/ui`](https://github.com/linchpin/ui) is to WordPress plugin screens.

It is built on [shadcn/ui](https://ui.shadcn.com) conventions, Radix primitives, Tailwind CSS v4 and TanStack Table v9.

> **Status:** early. Chorus carries the theme, the brand contract, the shell, `PageHeader` and `Section`, the data table with its grid view and stat tiles, `Dialog`, form fields, `Notice`, `toast`, `Button`, `PillSelect`, `Segmented`, `Status` and `Tag`.

## Install

```bash
npm install @linchpinagency/chorus
```

Chorus expects React 19 and Tailwind CSS v4 in the app.

## Set up the theme

Import the theme once, after Tailwind, in the app's main stylesheet:

```css
@import "tailwindcss";
@import "@linchpinagency/chorus/theme.css";
```

That does two things. It adds Chorus's tokens, every one namespaced `chorus-` (`bg-chorus-ink`, `rounded-chorus-lg`, `font-chorus`), so nothing the app already uses changes. And it points Tailwind at Chorus's compiled components, so the classes they use are generated.

### Mozaic

Chorus sets type in Mozaic GEO but does not ship it: the face is licensed, so each app self-hosts the files and declares the family once.

```css
@font-face {
	font-family: "Mozaic-GEO-Variable";
	src: url("/fonts/Mozaic-GEO-Variable.woff2") format("woff2");
	font-weight: 100 900;
	font-display: swap;
}
```

Copy the files from the parent theme (`linchpin/linchpin.com`, `themes/linchpin/assets/fonts/`). Without them, Chorus falls back to the system stack.

## Your property's color

Each property gets a header of its own: a gradient between two deep stops of its offering color. The header and the selected menu row take the brand. Nothing else does: buttons, focus and statuses stay on the shared standard.

```tsx
import { brandStyle, defineBrand } from "@linchpinagency/chorus";

// QA's indigo.
export const BRAND = defineBrand({ deep: "#14164A", deepEnd: "#2E2F8A" });

<div style={brandStyle(BRAND)}>{/* the app */}</div>;
```

`defineBrand` refuses a color that is not a six-digit hex value, and a stop too light to carry white text at 4.5:1, with the measured ratio in the message. Give only `deep` for a flat header. `DEFAULT_BRAND` is my.linchpin.com's: Night Harbor (`#0A123E`) into Narragansett Navy (`#1B4475`).

## The shell

`AdminShell` is the frame every admin renders in, after my.linchpin.com:

- a 64px header in the property's own color, with the Linchpin logo, the app's name, a version pill and an account pill that opens a menu
- a sidebar of grouped links that folds to an icon rail
- the page on a white panel over a gray ground, with a footer beneath

```tsx
import { Link as RouterLink, useLocation } from "react-router";
import { ListChecks, LogOut, Settings } from "lucide-react";
import {
	AdminShell,
	Button,
	defineBrand,
	type LinkComponent,
	PageHeader,
	WorkspaceButton,
} from "@linchpinagency/chorus";

const BRAND = defineBrand({ deep: "#14164A", deepEnd: "#2E2F8A" });

// Chorus doesn't know the app's router, so every link it draws goes through this.
const Link: LinkComponent = ({ href, ...props }) => <RouterLink to={href} {...props} />;

export function Layout({ children }: { children: React.ReactNode }) {
	const { pathname } = useLocation();
	return (
		<AdminShell
			appName="QA"
			version="0.1.68"
			brand={BRAND}
			linkComponent={Link}
			currentPath={pathname}
			navigation={[
				{ label: "Testing", items: [{ label: "Runs", href: "/runs", icon: ListChecks }] },
			]}
			sidebarHeader={<WorkspaceButton name="Demo Workspace" detail="Acme Inc." />}
			user={{ name: "Aaron Ware" }}
			accountMenu={[
				{ label: "Workspace settings", href: "/settings", icon: Settings },
				{ type: "separator" },
				{ label: "Sign out", icon: LogOut, onSelect: signOut },
			]}
			footerNote="Signed in through Cloudflare Access"
		>
			{children}
		</AdminShell>
	);
}
```

| Prop                        | What it does                                                                                                                                                                                                |
| --------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `appName`                   | The property's name beside the logo. Also names the sidebar's remembered state.                                                                                                                             |
| `version`                   | Shown in the header's pill and in the footer.                                                                                                                                                               |
| `brand`                     | The header color, from `defineBrand()`. Defaults to my.linchpin.com's.                                                                                                                                      |
| `logo`                      | The property's own logo, after Linchpin's, which always leads. Draw it for a dark ground, about 24px tall.                                                                                                  |
| `environment`               | Which copy this is, such as "Staging", as a yellow pill in the header. Leave it out in production.                                                                                                          |
| `homeHref`                  | Where the logo goes. Defaults to `/`.                                                                                                                                                                       |
| `navigation`                | Groups of `{ label, href, icon?, current?, end? }`. A group's `label` shows in uppercase above it.                                                                                                          |
| `currentPath`               | Marks the menu item for the page being shown: an item matches its own path and the paths under it. `end` makes it match exactly, and `current` overrides the match.                                         |
| `sidebarHeader`             | The sidebar's top row. Usually a `WorkspaceButton`.                                                                                                                                                         |
| `collapsePosition`          | `top` puts the collapse button beside `sidebarHeader`, as an icon. `bottom` puts it at the sidebar's foot, as a row labelled "Collapse". Defaults to `top` with a `sidebarHeader` and `bottom` without one. |
| `user`, `accountMenu`       | The account pill (name, initials or `avatarUrl`) and its menu: links (`href`), actions (`onSelect`) and `{ type: "separator" }`.                                                                            |
| `footerLinks`, `footerNote` | The footer's links (default: Linchpin and Platform status) and a closing note.                                                                                                                              |
| `linkComponent`             | The app's link. Defaults to a plain `<a>`.                                                                                                                                                                  |
| `collapsedStorageKey`       | Where the folded state is remembered. Defaults to one key per `appName`.                                                                                                                                    |

How it behaves:

- **Folding.** The collapse button sits in the sidebar, never in the header: beside the `sidebarHeader`, or at the foot with a label when there is none. Folded, the rail keeps icons and the selected row, and a tooltip names each link. The choice is remembered per app, and Cmd+B or Ctrl+B toggles it, except while someone is typing.
- **Phones.** Below 1024px the sidebar leaves the page and opens as a sheet from the header's menu button. Following a link closes it.
- **The selected row** takes the brand's deep color, as on my.linchpin.com. Rows are rounded rectangles, the one place in Chorus that is not a pill.
- **Accessibility.** There's a skip link to the page, a `main` landmark, and a labelled `nav` whose groups are lists named by their headings. The current link carries `aria-current="page"`. Folded links keep their names for screen readers.

### WorkspaceButton and useSidebar

`WorkspaceButton` shows which workspace the screens below belong to: a badge, the name and a second line. Folded, it keeps only the badge. It renders a plain button, so it can be a menu's trigger:

```tsx
<DropdownMenu.Trigger asChild>
	<WorkspaceButton name="Demo Workspace" detail="Acme Inc." />
</DropdownMenu.Trigger>;
```

`useSidebar()` gives anything inside the shell `{ collapsed, toggleCollapsed, inSheet }`, for a sidebar header of the app's own that should show less when the rail is folded.

### PageHeader

The top of every page: the page's one `<h1>`, a sentence on what the page is for, and its actions on the right. The header owns the verbs, so the page body never opens with a toolbar of its own.

```tsx
<PageHeader
	title="Runs"
	description="Every run in Demo Workspace from the last 7 days, newest first."
	actions={<Button>Run tests</Button>}
/>;
```

Give a detail page `back={{ label: "Runs", href: "/runs" }}` for a link to its list, above the title.

### Section, Sections and Facts

The panel is already the surface, so the parts of a page sit flat on it, never in boxes of their own. `Section` is an `<h2>`, a sentence and its own actions. `Sections` stacks them with a rule between. `Facts` lists read-only labels and values.

```tsx
<Sections>
	<Section title="Details">
		<Facts items={[{ label: "Created", value: "May 4" }]} />
	</Section>
	<Section title="Domains" actions={<Button variant="ghost">Add domain</Button>}>
		…
	</Section>
</Sections>;
```

### LinchpinLogo

The logo, drawn from the same brand-file geometry as linchpin/ui. `variant` is `full` (the lockup) or `mark`; `tone` is `primary`, `on-dark`, `white` or `black`. There is deliberately no way to recolor it.

## Lists

### DataTable

The table every Chorus list renders through, ported from linchpin/api's admin. Sorting, search, facets and paging happen over the rows the page fetched, so they are instant and cost no requests. What the API was asked for is the page's business; what the reader then narrows and rearranges is the table's.

```tsx
import { chorusColumns, DataTable, Status } from "@linchpinagency/chorus";

const column = chorusColumns<Run>();
const columns = column.columns([
	column.accessor("projectName", { header: "Project" }),
	column.accessor("status", {
		header: "Status",
		cell: ({ row }) => <Status tone={toneOf(row.original)}>{row.original.status}</Status>,
	}),
	column.accessor("queuedAt", {
		header: "Started",
		meta: { sortLabels: { desc: "Newest first", asc: "Oldest first" } },
	}),
	column.accessor("durationMs", { header: "Duration", meta: { align: "right" } }),
]);

<DataTable
	label="Runs"
	data={runs}
	columns={columns}
	initialSorting={[{ id: "queuedAt", desc: true }]}
	searchText={(run) => `${run.projectName} ${run.ref}`}
	searchPlaceholder="Search runs…"
	facets={[
		{ columnId: "status", label: "Status" },
		{ columnId: "projectName", label: "Project", allLabel: "All projects", variant: "select" },
	]}
	renderCard={(run) => <RunCard run={run} />}
	exportName="runs"
/>;
```

- **Columns** are TanStack's. `chorusColumns<Row>()` types them to Chorus's features. A sortable column with a text header gets a sort button with `aria-sort`; number columns sort largest first on the first click. `meta.label` names a column in menus and the CSV, `meta.align: "right"` lines up numbers, `meta.sortLabels` words the grid's sort menu, and `meta.className` styles its cells.
- **Search** matches every word of the query against `searchText(row)`, so a second word narrows. `fuzzySearch` also matches letters in order. To keep the query in the URL, the page owns it through `search` and `onSearchChange`, as it can the facets.
- **Facets** filter one column to the values the reader picks, with counts. Pills suit a handful of values: a click shows that value alone, and shift-click combines. `variant: "select"` suits many. `options` fixes their order and wording, and `presets` offer several values at once. `initialFilters` sets where the facets start, and the Reset button returns there.
- **Grid view.** Give `renderCard` and the toolbar offers Table and Grid. The grid keeps the search, facets and paging, and sorts from its own menu. `view`, `defaultView` and `onViewChange` control which shows, and `cardMinWidth` (default `18rem`) sets the narrowest card.
- **Also:** a Columns menu (`initialColumnVisibility` hides columns at first), a CSV of the filtered and sorted rows (`exportName`), paging with the range in words ("26 to 50 of 212"), drill-downs (`renderExpanded`, `autoExpand`), bulk actions (`selectable`, `renderBulkActions`, only ever given rows that are showing), and the page's own controls in `toolbar`.

- **Rows that open something:** `onRowClick`. Links and buttons in the row still act on their own, and the row needs one of them for the keyboard.
- **Short tables inside a page:** `hideColumnsMenu` drops the Columns menu, and a table with no controls has no toolbar.
- **Lists the server pages:** `paged={false}` shows every row it's given, so a "Load older" button is the only paging.

### StatTile and StatTiles

The figures above a list. A count is usually a question ("which two failed?"), so a tile with `onClick` filters the list beneath it, and one with `href` goes to the page that answers it. A tile with neither is a plain fact.

To let a tile filter the table, the page owns the facets' selection through `filters` and `onFiltersChange`. The tile and the pills then stay in step:

```tsx
const [filters, setFilters] = useState<DataTableFilters>({});
const failedOnly = filters.status?.length === 1 && filters.status[0] === "Failed";

<StatTiles>
	<StatTile
		label="Failed"
		tone="failure"
		value={2}
		detail="Show the failed runs"
		pressed={failedOnly}
		onClick={() => setFilters(failedOnly ? {} : { status: ["Failed"] })}
	/>
	<StatTile label="Pass rate" value="87%" detail="20 of 23 finished runs" />
</StatTiles>
<DataTable filters={filters} onFiltersChange={setFilters} /* … */ />;
```

`StatTiles` wraps to two across on a phone. `loading` swaps the figure for a placeholder until it arrives.

### Checkbox and PillSelect

`Checkbox` is 16px with a 4px radius, so it never reads as a radio button, and it fills with ink when checked. `PillSelect` is a 32px pill for one choice from a short list, such as a filter, a sort or a page size. The pill names the choice, and counts belong in the open list (`hint`).

## Components

### Button

Every button is a pill with a bold uppercase label. Nothing lifts or casts a shadow on hover: a button changes its fill. Disabled is a fill of its own, not a fade.

| Variant             | Use                                                                      |
| ------------------- | ------------------------------------------------------------------------ |
| `primary` (default) | The screen's main action. One per screen. True Black.                    |
| `ghost`             | Every secondary action. White with a 2px ink border; fills ink on hover. |
| `danger`            | Only inside a confirmation that names what is lost.                      |
| `plain`             | A quiet action beside others, such as clearing filters.                  |

Sizes: `md` (40px, default), `sm` (32px, table toolbars), `icon` (40px round) and `icon-sm` (32px round).

```tsx
import { Button } from "@linchpinagency/chorus";

<Button>Run tests</Button>
<Button variant="ghost" size="sm">Columns</Button>
<Button asChild variant="ghost">
	<a href="/runs">All runs</a>
</Button>
```

### Status

A status is a word in ink with an 8px dot ringed in ink beside it. The word carries the meaning; the color rides along, so it never depends on color alone.

```tsx
import { Status } from "@linchpinagency/chorus";

<Status tone="failure">Failed</Status>
<Status tone="running">Running</Status>
```

Tones: `success`, `failure`, `attention`, `running`, `idle` (default). Pass a plain word, never a raw state such as `in_progress`.

### `cn`

`cn(...classes)` joins class names and lets a later Tailwind class win over an earlier one it conflicts with, so an app can adjust any Chorus component through `className`.

## The rules Chorus keeps

- Buttons are pills. The left menu's rows are the one place rows are rounded rectangles.
- No soft shadows, backdrop blur, hover lifts or gradient glows behind a page. Depth comes from tone and hairlines.
- Linchpin Blue (`#3FC1D0`) is the focus ring and a status hue. It is never text: it measures 2.15:1 on white.
- Status is always a word as well as a color.
- Color comes from a `chorus-*` token, never a stock palette class or an arbitrary hex.

## Development

```bash
npm install
npm run check          # types, Biome, Vitest: the gate
npm run build          # dist/: ES module, declarations, theme.css
npm run verify:package # proves dist/ is complete and importable
```

Commits follow the house convention, `type(TASK-KEY): Sentence case subject`, enforced by commitlint.

## Releasing

[release-please](https://github.com/googleapis/release-please) owns the version and `CHANGELOG.md`; never set either by hand. Merging its release PR tags the release, and the Release workflow publishes to npm with trusted publishing (OIDC), so there is no long-lived token.

The very first publish cannot use trusted publishing, because npm keeps the trusted publisher on the package and the package does not exist yet. For that one release, add an `NPM_TOKEN` secret with write access to the `@linchpinagency` scope, run the Release workflow by hand with the release tag and `bootstrap` set, then register the trusted publisher and delete the secret:

```bash
npm trust github @linchpinagency/chorus --repo linchpin/chorus --file release-please.yml --allow-publish
```

## License

GPL-2.0-or-later. © Linchpin.

### Dialog

A modal on Radix's dialog. Focus starts on the first field, or on the dialog itself when it has none, and returns where it came from. End it with `DialogActions`.

```tsx
<Dialog
	open={open}
	onClose={close}
	title="Remove this domain?"
	description="People there can no longer sign in."
>
	<DialogActions>
		<Button variant="ghost" onClick={close}>
			Cancel
		</Button>
		<Button variant="danger" onClick={remove}>
			Remove domain
		</Button>
	</DialogActions>
</Dialog>;
```

### Form fields

`TextField`, `TextAreaField` and `SelectField` take a `label`, a `hint` and an `error`, and otherwise the native element's props. `CheckboxField`, `SwitchField` and `RadioField` take `checked` or `value` with `onCheckedChange` or `onValueChange`. Use a switch for a setting that is on or off, and a checkbox to agree to something or to pick from a list.

### Toast

`toast("Access updated.")` says that what the reader just did worked, then leaves. `AdminShell` shows it at the bottom right, so call it from anywhere; it outlives a change of page. It waits while the pointer or focus is on it, and F8 moves focus to it. `tone` is `success` (default) or `info`.

There is no failure tone. A failure, a warning, or anything the reader may need to read twice is a `Notice`, which stays until it's dismissed or fixed.

### Notice, Tag and Segmented

- `Notice` is one message that stays, about the page or something that went wrong: `info`, `success`, `attention` or `failure`. A failure interrupts a screen reader.
- `Tag` says what something is (a type, a role). How it is doing is a `Status`.
- `Segmented` switches between two to five views, all in sight.

## Strict Content Security Policies

Menus, selects and dialogs add a small `<style>` while they are open. If the app's policy has no `'unsafe-inline'` for styles, serve the page with a nonce and hand it to Chorus before rendering:

```ts
import { setStyleNonce } from "@linchpinagency/chorus";

setStyleNonce(document.querySelector<HTMLMetaElement>("meta[property=csp-nonce]")?.nonce ?? "");
```
