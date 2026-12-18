# Chorus

Linchpin's shared React admin library: one shell, one table, every property in its own color.

Every non-WordPress admin Linchpin builds (the api admin, status.linchpin.com's admin, QA) renders in the same shell and lists its records in the same table. Each property keeps one voice of its own, its header color, and they all sing the same song. Chorus is to these React apps what [`@linchpinagency/ui`](https://github.com/linchpin/ui) is to WordPress plugin screens.

It is built on [shadcn/ui](https://ui.shadcn.com) conventions, Radix primitives, Tailwind CSS v4 and (soon) TanStack Table.

> **Status:** early. This release carries the foundation: the theme, the brand contract, `Button` and `Status`. The shell and the data table follow (ClickUp LINCHPIN-6604 and LINCHPIN-6605).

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
