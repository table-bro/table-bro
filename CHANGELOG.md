# Changelog

## 1.6.0

The MCP server gives the code of Docs in the framework of the project.

### Added

- `get_docs` of `@table-bro/mcp` takes `framework`: the pages of Docs have their code in Angular, React, Solid,
  Svelte, Vue and Vanilla JS. Without it the code is in Angular, as before.
- `inspect_project` returns `docsFramework`, the framework to pass to `get_docs`.

### Fixed

- Two snippets of `get_docs` work as they are: the output of the details in Angular, and a component of your own in a
  cell.

## 1.5.0

Several rows leave the table together, as the selected ones after Delete.

### Added

- `removeRows()` takes several rows out of the table in one change, with one message and one Undo. It is a method of
  `<table-bro>` and of `TableBroNg` in `@table-bro/angular`, and works with the paid module Inline Editing.
- `bro-row-remove-undo` has all the rows of the deletion in `data.rows`.
- The text `cellEditor.rowsRemoved` is the message about several rows, as 2 deleted.

### Changed

- `@table-bro/angular` needs `@table-bro/core` 1.5.0 or a later 1.x.

### Fixed

- A deleted row of the server mode keeps its check mark until it closes.
- The row context menu and the list of the page sizes in Solid SUID are open to screen readers.

## 1.4.0

Multi-row selection, a context menu of the rows, the contract of the paid module Inline Editing, and a failed page that
keeps the loaded rows.

### Added

- Multi-row selection: `rowSelection: true` adds a column of checkboxes, and `withRowSelection()` of the skin connects
  it. While rows are selected, the toolbar shows their number, Select all and the buttons of
  `components.toolbarSelection`. The selection stays through a sort, a search and a page, in the server mode too.
  `selectRows()` sets it, and `bro-selection-change` tells each change.
- Row context menu: `rowContextMenu` opens a menu by a right click on a row and by the button More, for one row or for
  all the selected ones. `withRowContextMenu()` of the skin connects it.
- `showToast()` shows a short text over the paginator, with one action, as Undo.
- The button Retry under a failure sends the failed query again in the server mode. `components.state.retry` turns it
  off, or on for a table without the server mode, which sends `bro-state-retry`.
- The contract of Inline Editing, the paid module `@table-bro-extended/inline-editing`: `editor` and `placeholder` of a
  column, `rowAdd` of the config, the texts `cellEditor`, the methods `updateRow()`, `rejectEdit()`, `openRowDraft()`,
  `addRow()`, `rejectRow()`, `removeRow()` and `setRowState()`, and the events `bro-row-edit`, `bro-row-add` and
  `bro-row-remove-undo`. A table that asks for the editing without the module shows its fail state and sends `bro-error`
  with the code `inline-editing-missing`.
- The framework skins export their base elements, for elements of your own on the same component library.
- `TableBroNg` in `@table-bro/angular` has the new methods of the table.
- `@table-bro/mcp` documents the new options and has the pages Multi-row selection and Row context menu.

All seven skins have the selection and the menu. An application that does not connect them does not carry their code.

### Changed

- A page that fails to load in the server mode shows the failure in the place of its rows: the loaded pages stay.

### Fixed

- The columns keep their widths when rows only leave the table, as by a deletion, or only come back to it.
- The last chip of a cell of tags in the skin `mat` shows again when it has room.
- The paginator of the skin `mat` keeps the page of the table when the table changes it by itself.

## 1.3.1

Fixes of the refresh, the sort headers and the code that the MCP server generates.

### Fixed

- The dimming of a refresh no longer makes the browser compute the styles of the whole table at every frame: the
  frames write the opacity on the cells of the body, and the custom property of the host takes its value only at the
  end of each fade. The styles of a frame take about 0.65 ms instead of 3.2 ms in a table of the site.
- The core writes the tooltip of a sort header only when it changes. In the skin `mat` every repeated write ran the
  change detection of the whole Angular app: 12 runs in the main demo of the site.
- `generate_code` of `@table-bro/mcp` returns the rule of a custom filter written as an expression, as
  `row.total > value`. The function returned `undefined` before, so the filter matched no row and TypeScript stopped
  the build.
- The setup of Svelte M3 in the docs and in the code of `@table-bro/mcp` no longer adds `overrides` for
  `vite-plugin-functions-mixins`: its version 0.5.0 names Vite 8 as its peer dependency.

### Changed

- The page `basics/fixed-column-width` of the docs of `@table-bro/mcp` is named Stable column width. Its path stays.

## 1.3.0

Four Material skins for React, Solid, Svelte and Vue, with server-side rendering.

### Added

- Four skins on the Material component libraries of their frameworks, which look like the skin `mat` of Angular
  Material and take the theme of the app, light or dark:
  - `@table-bro/react-mui`, the skin `mui` on MUI for React and Preact. `@emotion/react` and `@emotion/cache` are
    optional peer dependencies, needed only by the server entry for the prerender;
  - `@table-bro/solid-suid`, the skin `suid` on SUID for Solid;
  - `@table-bro/svelte-m3`, the skin `m3-svelte` on M3 Svelte for Svelte;
  - `@table-bro/vue-vuetify`, the skin `vuetify` on Vuetify for Vue.
- Server-side rendering in each of the four skins: `prerenderTableBro()` with the server entry
  `@table-bro/<package>/server` renders the table in Next.js, Astro, SolidStart, SvelteKit and Nuxt, and the
  browser continues its progress bar.
- `@table-bro/mcp` generates the tables of the four skins, checks their specs and documents them, with a page of
  server-side rendering for each server. A generated vanilla table in the server mode loads its pages from the API
  of the spec or from the simulated server, as an Angular table does.

## 1.2.2

A fix of the Angular packages of 1.2.1 on npm.

### Fixed

- `@table-bro/angular` 1.2.1 and `@table-bro/angular-material` 1.2.1 on npm hold the sources of the packages instead
  of their builds, so an application cannot import them. 1.2.2 publishes the builds; the code of the packages is the
  same as in 1.2.1.

## 1.2.1

Fixes of the page scroll, the refresh and the focus of the body.

### Fixed

- The page scroll moves by even steps in WebKit and on 120 Hz displays: the animations put their frames on the grid
  of the frame period of the display instead of the rounded frame times of the browser, and a run starts one frame
  period before its first frame instead of at the call.
- The dimming of a refresh no longer rewrites a `<style>` at every frame: the rule is written once, and the frames
  change only a custom property on the host. In the server mode the first frames of the scroll to a loaded page took
  9–18 ms in WebKit and take about 4 ms now.
- A `focus()` or a `scrollIntoView()` of a control in a row of another page no longer scrolls the body and leaves the
  rows off their page: the body container clips its rows with `overflow: clip`.

## 1.2.0

Accessibility, localization and server-side rendering.

### Accessibility and localization

- Screen readers: the links of the `bs` and `nv` toolbars say what they do, the ones that act on the table are
  buttons, and the live region is hidden again in the production build.
- Keyboard focus: it goes back to the Filters button when the filter drawer closes, focus rings are no longer cut
  off, and the hidden items of a cell are out of the tab order.
- `config.texts` by the component of the skin, as `{paginator: {nextPageLabel: 'Go to next page'}}`, also for the
  filter drawer of `bs` and `nv` and for the tags.

### Server-side rendering

- `<table-bro-ng>` prerenders the table during Angular server-side rendering, in the skins `mat`, `bs` and `nv`, so
  the page shows its layout before any script runs.
- `prerenderTableBro()` renders a table in its loading state into a server DOM without Angular.

### Fixed

- The progress bars and the menu select of `nv` in WebKit and Firefox, and the transition of the filter drawer in
  Safari.

## 1.1.0

The first open source release, and the first release on the public npm registry.

### Added

- The core and the skins are open source under the MIT license: the packages `@table-bro/*` on npm and the repository
  [github.com/table-bro/table-bro](https://github.com/table-bro/table-bro). The paid module Island Details,
  `@table-bro-extended/island-details`, stays separate: it installs from the registry of Table, Bro with the token of
  its purchase, not from npm.
- Rounded corners of Material 3: 12 px for the table and 16 px for the filter drawer.
- The filter drawer next to the table: `<table-bro-filter-drawer-container>` for the skins `bs` and `nv`,
  `<table-bro-filter-drawer-container-ng>` for `mat`.
- CSS variables `--bro-*` for the sizes and the timings of a table, as `--bro-row-height` and `--bro-corner-radius`,
  set in CSS without a rebuild.
- `config.texts` for the words of the table in the language of the application, and `config.styleNonce` for a strict
  Content Security Policy.
- `@table-bro/angular`: `<table-bro-ng>`, the Angular wrapper with signal inputs and outputs, for Angular 20 to 22.
- `@table-bro/mcp`, the MCP server for AI coding agents: the reference of the table, the check of a table spec and the
  code generator of a table for Angular and Vanilla JS. The MCP server and the Docs of table-bro.com take the same
  texts and code of the pages of Docs, from `@table-bro/mcp`.
- [`samples/`](samples): a working page for each skin, built from the packages as npm installs them, also at
  [table-bro.com/samples](https://table-bro.com/samples/angular-material/).
- `custom-elements.json` in `@table-bro/core` and the [API reference](docs/api/README.md).

### Fixed

- Bug fixes and improvements.
