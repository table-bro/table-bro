import {type Observable, timer} from 'rxjs';
import {map}                    from 'rxjs/operators';

/** A feature of Table, Bro: a row of the Features table of the home page. */
export interface Feature {
  /** The number of the feature: its place in the list of the home page, from 1. The column No shows it and sorts by it. */
  no: number;
  /** The name, with markup: <code>, <small> and links. */
  featureName: string;
  category: string[];
  done: boolean;
  /** The id of the table of the feature in Docs, or the path of its page. */
  link?: string;
  /** The description of the feature: the text of its table in the docs of table-bro.com, as HTML. */
  description?: string;
}

/** The filters of the Filter Drawer of the home page, and the search of its toolbar. */
export interface FeatureFilter {
  search?: string;
  featureName?: string;
  category?: string;
  /** False hides the features of the server-side data. */
  serverSide?: boolean;
}

/** A query of a table to the emulated server: a page of the features that match the filters, in the order of a sort. */
export interface FeatureQuery {
  /** From 1. */
  page: number;
  pageSize: number;
  /** The field of the sort. */
  sort?: {field: keyof Feature; direction: 'asc' | 'desc'};
  filter?: FeatureFilter;
}

/** An answer of the emulated server: the rows of the page and the number of all the features that match the filters. */
export interface FeaturePage {
  rows: Feature[];
  total: number;
}

/** The features of the Features table of the home page of table-bro.com: the tables of the comparison show the same rows. */
export const features: Feature[] = [
  {no: 1, category: ['Basics'], featureName: 'Fixed row height', done: true, link: 'table-basics_fixed-row-height', description: '<p>All body rows of a table have one fixed height, and its header has one too. Give them with the CSS variables of the skin on the table itself, before it renders: the CSS and the script of the table take them together, without a new build of the skin.</p>'},
  {no: 2, category: ['Basics'], featureName: 'Fixed column width', done: true, link: 'table-basics_fixed-column-width', description: '<p>The table gives every column its optimal width by itself: <code>autoColumnWidth</code>, on by default, measures the titles and the values of the columns and shares the width of the table between them.</p>'},
  {no: 3, category: ['Basics'], featureName: 'Auto-detected column width', done: true, link: 'table-basics_auto-detected-column-width', description: '<p>Before its rows come, the table measures the titles of the columns: the header stands at their widths. The rows that come give the columns the widths of their values, and the header moves to them.</p>'},
  {no: 4, category: ['Basics', 'Tooltip'], featureName: 'Truncated text with hover tooltips', done: true, link: 'table-basics_tooltip', description: '<p>Each truncated table cell shows a tooltip on hover.</p>'},
  {no: 5, category: ['Basics'], featureName: 'Animated pagination <small class="text-body-secondary">(including server-side data)</small>', done: true, link: 'table-basics_animated-pagination', description: '<p>When paginating, the table animates all visible rows, with no vertical scrollbar.</p>'},
  {no: 6, category: ['Basics'], featureName: 'Animated page size change <small class="text-body-secondary">(including server-side data)</small>', done: true, link: 'table-basics_animated-page-size', description: '<p>The table uses animation when the number of visible rows changes.</p>'},
  {no: 7, category: ['Basics', 'States'], featureName: 'Animated table states <small class="text-body-secondary">(including server-side data)</small>', done: true, link: 'table-basics_state-failed'},
  // {category: ['Basics'], featureName: 'Excel/PDF export', done: false},

  {no: 8, category: ['Design', 'CSS'], featureName: 'Supports CSS styling of <code>&lsaquo;table&rsaquo;</code>', done: true, link: 'table-css'},
  {no: 9, category: ['Design', 'Custom content'], featureName: 'Custom content in tables using <code>Custom Elements</code>', done: true, link: 'table-custom-content', description: '<p>You can use any component inside table cells, creating it as a <code>Custom Element</code>, or transforming your <mark class="bg-success-subtle">Angular/React/Svelte/Vue/<a href="https://custom-elements-everywhere.com/" target="_blank">Your framework</a></mark> components to <code>Custom Element</code>.</p>'},
  {no: 10, category: ['Design', 'Shadows'], featureName: 'Shadows', done: true, link: 'table-shadows', description: '<p>Shadows are enabled by default.</p>'},
  {no: 11, category: ['Design', 'Rounded corners'], featureName: 'Rounded corners', done: true, link: 'table-rounded-corners', description: '<p>The table and the Filter Drawer have the rounded corners of Material 3: 12 px for the table, 16 px for the drawer.</p>'},
  {no: 12, category: ['Design', 'Dark', 'Light'], featureName: 'Dark/Light mode', done: true, link: 'table-themes', description: '<p>You can set the value to <code>auto</code>, and the Table, Bro will follow the system color scheme defined by the <code>prefers-color-scheme</code> media query.</p>'},
  {no: 13, category: ['Design', 'M3', 'M2'], featureName: 'Material design', done: true, link: 'table-material-design', description: '<p>Table, Bro implements the Google Material Design <a href="https://m2.material.io/components/data-tables#specs" target="_blank">data tables</a> specs in its Material skins, one for each framework: a skin renders the components of the Material library of its framework in the table and takes the theme of your application.</p>'},
  {no: 14, category: ['Design', 'Bootstrap 5, 4, 3'], featureName: 'Bootstrap design', done: true, link: 'table-bootstrap-design', description: '<p>Bootstrap skin of Table, Bro supports 100% of Bootstrap <a href="https://getbootstrap.com/docs/5.3/content/tables/" target="_blank">Tables</a> specs and integrates all the Bootstrap components it depends on.</p>'},
  {no: 15, category: ['Design', 'HTML'], featureName: 'Your own skin', done: true, link: 'design/your-own-skin', description: '<p>A skin gives the table the look and the controls of a UI library: the classes of the parts of the table, the Custom Elements of its controls and its CSS. The skins of Table, Bro are built this way, and a skin of your design system, or of the component library of your framework, is built the same way. Start from Vanilla HTML, <code>nv</code>: plain HTML elements without a UI library, the reference of the parts of a skin.</p>'},
  // {category: ['Design'], featureName: 'Responsive (Mobile)', done: false},
  // {category: ['Design'], featureName: 'Custom content inside headers', done: false},

  {
    no: 16,
    category: ['Details', 'Expansion Panels'],
    featureName: 'Island Details <small class="text-body-secondary">as Expansion Panels (including server-side data)</small>',
    done: true,
    link: 'table-expansion-panel',
    description: '<p>Island Details is a paid module of Table, Bro for every skin: the license of Island Details, in Buy on the Home page, gives the registry access token of the module.</p>'
  },
  {no: 17, category: ['Details'], featureName: 'Default Details <small class="text-body-secondary">as a regular row below (including server-side data)</small>', done: true, link: 'table-details-default'},
  {no: 18, category: ['Details', 'Dynamic height'], featureName: 'Dynamically computed Details-height on render', done: true, link: 'table-details-dynamic-height', description: '<p>The row details need no height set in advance: the table measures them when they render. The details of a row render when the row opens them, and server details when their loading ends; the table reads the height of their element with the other reads of that frame, and the opening animates to it. Short and long details of one table each open to their own height, and the application sets no height anywhere.</p>'},

  {no: 19, category: ['Filtering', 'Sorting', 'Search'], featureName: 'Toolbar with Search <small class="text-body-secondary">(including server-side data)</small>', done: true, link: 'table-toolbar-with-search', description: '<p>The toolbar starts with the search in every skin. Next to it go your buttons and one menu from <code>components.toolbarMain.buttons</code>: a button sends its <code>eventType</code> as the action of the <code>bro-action</code> event, an item of the menu sends its <code>value</code>.</p>'},
  {no: 20, category: ['Filtering', 'Sorting', 'Custom filters'], featureName: 'Custom user filters <small class="text-body-secondary">(including server-side data)</small>', done: true, link: 'table-custom-user-filters', description: '<p>Your controls outside of the table give it their filters, and your rule <code>filtersTransform</code> filters the rows by them.</p>'},
  {no: 21, category: ['Filtering', 'Sorting', 'Custom rules'], featureName: 'Custom sorting rules <small class="text-body-secondary">(including server-side data)</small>', done: true, link: 'table-custom-sorting-rules', description: '<p>You can specify a <code>sortKey</code> for each column to control the sorting behavior.</p>'},
  {no: 22, category: ['Filtering', 'Filter Drawer'], featureName: 'Filter Drawer <small class="text-body-secondary">(including server-side data)</small>', done: true, link: 'table-filter-drawer', description: '<p>A drawer with your filters slides out next to the table. The filters live outside of the table. With Angular Material, <code>‹table-bro-filter-drawer-container-ng›</code> renders the table with the inputs of <code>‹table-bro-ng›</code> and your filters, its content, in a <code>mat-drawer</code>; the <strong>Filters</strong> button, which you add to the toolbar, opens it. With Bootstrap, Native, and in Vanilla JS, put the table and your filters with <code>slot=&quot;filters&quot;</code> into <code>‹table-bro-filter-drawer-container skin=&quot;bs&quot;›</code>; the <strong>Filters</strong> button opens it too.</p>'},
  // {category: ['Filtering', 'Sorting'], featureName: 'Filters as a Sidenav inside Table', done: false}

  {no: 23, category: ['AI', 'MCP'], featureName: 'MCP server for AI coding agents', done: true, link: 'ai/mcp-server', description: '<p>The MCP server of Table, Bro gives an AI coding agent the reference of the table, the check of a table spec and the code generator of a table for Angular, Vanilla JS and the pages of React, Preact, Solid, Svelte and Vue, with the skins Angular Material, React MUI, Solid SUID, Svelte M3, Vue Vuetify, Vanilla Bootstrap and Vanilla HTML. The agent writes the files; the server only reads.</p>'}
];

/** The paths of the pages of the features in Docs on table-bro.com, by the link of a feature. */
const docsPaths: Record<string, string> = {
  'table-basics_fixed-row-height': 'basics/fixed-row-height',
  'table-basics_fixed-column-width': 'basics/fixed-column-width',
  'table-basics_auto-detected-column-width': 'basics/auto-detected-column-width',
  'table-basics_tooltip': 'basics/tooltip',
  'table-basics_animated-pagination': 'basics/animated-pagination',
  'table-basics_animated-page-size': 'basics/animated-page-size',
  'table-basics_state-failed': 'basics/table-states',
  'table-css': 'design/css-styling',
  'table-custom-content': 'design/custom-content',
  'table-shadows': 'design/shadows',
  'table-rounded-corners': 'design/rounded-corners',
  'table-themes': 'design/dark-light-mode',
  'table-material-design': 'design/material-design',
  'table-bootstrap-design': 'design/bootstrap-design',
  'design/your-own-skin': 'design/your-own-skin',
  'table-expansion-panel': 'details/expansion-panels',
  'table-details-default': 'details/default-details',
  'table-details-dynamic-height': 'details/dynamic-height',
  'table-toolbar-with-search': 'filtering/toolbar-with-search',
  'table-custom-user-filters': 'filtering/custom-user-filters',
  'table-custom-sorting-rules': 'filtering/custom-sorting-rules',
  'table-filter-drawer': 'filtering/filter-drawer',
  'ai/mcp-server': 'ai/mcp-server'
};

/**
 * The page of a feature in Docs on table-bro.com.
 *
 * @param feature the feature of a row
 */
export function featureDocsUrl(feature: Feature): string {
  const path: string | undefined = docsPaths[feature.link ?? ''];

  return 'https://table-bro.com/docs' + (path ? '/' + path : '');
}

/**
 * The emulated server of the home page: the page of the features that match the filters, in the order of the sort, after 500 ms,
 * as the home page answers the queries of its table. A newer query should cancel the older one (switchMap).
 *
 * @param query the page, the sort and the filters of the table
 */
export function loadFeatures(query: FeatureQuery): Observable<FeaturePage> {
  return timer(500).pipe(map(() => {
    const rows: Feature[] = sortFeatures(filterFeatures(query.filter), query.sort);
    const start: number = (query.page - 1) * query.pageSize;

    return {rows: rows.slice(start, start + query.pageSize), total: rows.length};
  }));
}

/**
 * The emulated server of the row details of the home page: the details of a feature come after 1000 to 1750 ms.
 *
 * @param feature the feature of the row
 */
export function loadFeatureDetails(feature: Feature): Observable<Feature> {
  return timer(1000 + Math.floor(Math.random() * 751)).pipe(map(() => feature));
}

/**
 * The text of a value with markup, as the filters and the sort of the home page compare it.
 *
 * @param html the value with markup
 */
export function featureText(html: string): string {
  return html.replace(/<[^>]*>/g, '').replace(/&lsaquo;/g, '‹').replace(/&rsaquo;/g, '›').replace(/&amp;/g, '&');
}

/**
 * The features that match the search and the filters, as on the home page.
 *
 * @param filter the search and the filters
 */
function filterFeatures(filter: FeatureFilter = {}): Feature[] {
  const {search, featureName, category, serverSide} = filter;
  const includes = (feature: Feature, text: string) => featureText(feature.featureName).toLowerCase().includes(text.toLowerCase());

  return features.filter(feature => {
    return (!search || includes(feature, search))
      && (!featureName || includes(feature, featureName))
      && (!category || feature.category.includes(category))
      && (serverSide !== false || !includes(feature, 'server-side'));
  });
}

/**
 * The features in the order of the sort, as on the home page: by the text of the values, a list by its items, or by the number of
 * the feature.
 *
 * @param rows the features that match the filters
 * @param sort the field and the direction
 */
function sortFeatures(rows: Feature[], sort?: FeatureQuery['sort']): Feature[] {
  if (!sort) {
    return rows;
  }

  const direction: number = sort.direction === 'asc' ? 1 : -1;
  const field = sort.field;

  if (field === 'no') {
    return [...rows].sort((a, b) => (a.no - b.no) * direction);
  }

  const text = (feature: Feature) => {
    const value: unknown = feature[field];

    return Array.isArray(value) ? value.join(' ') : featureText(String(value ?? ''));
  };

  return [...rows].sort((a, b) => text(a).localeCompare(text(b), 'en', {numeric: true}) * direction);
}
