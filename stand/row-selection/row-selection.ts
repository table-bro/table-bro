import type {BroActionDetail, BroMenuOption, BroQuery, BroSkin, TableBroHTMLElement} from '@table-bro/core';

import '../../packages/core/dist/table-bro.min.css';

/** A row of the table. */
interface Employee {
  id: number;
  name: string;
  department: string;
  city: string;
  price: string;
  /** The column of the button. */
  send?: undefined;
  /** The column of the button of the details. */
  details?: undefined;
}

/** The skins of the page: each one loads alone, as in an application, with its checkbox. */
const skins: Record<string, {title: string; load: () => Promise<{prepare(dark: boolean): Promise<void> | void}>}> = {
  mat: {title: 'Angular Material', load: () => import('./skins/mat')},
  mui: {title: 'React MUI', load: () => import('./skins/mui')},
  suid: {title: 'Solid SUID', load: () => import('./skins/suid')},
  'm3-svelte': {title: 'Svelte M3', load: () => import('./skins/m3-svelte')},
  vuetify: {title: 'Vue Vuetify', load: () => import('./skins/vuetify')},
  bs: {title: 'Vanilla Bootstrap', load: () => import('./skins/bs')},
  nv: {title: 'Vanilla HTML', load: () => import('./skins/nv')}
};

const params = new URLSearchParams(location.search);
const skin = params.get('skin') ?? 'mat';
const dark = params.get('theme') === 'dark';
/** The rows come by pages from a server of the page, whose loadings fail while Fail is checked. */
const server = params.has('server');
/** The rows have details, whose button is next to the button More. */
const details = params.has('details');
/** The vanilla skins show the titles of the buttons, the skins of Material their icons. */
const material = !['bs', 'nv'].includes(skin);

/** The button elements of the skins, for a cell of the application. */
const buttons: Record<string, string> = {
  mat: 'bro-mat-button', mui: 'bro-mui-button', suid: 'bro-suid-button', 'm3-svelte': 'bro-m3-svelte-button', vuetify: 'bro-vuetify-button', bs: 'bro-button', nv: 'bro-button'
};

const names = ['Ivan', 'Boris', 'Pavel', 'Andrey', 'Sergey', 'Dmitry', 'Oleg', 'Nikita', 'Maxim', 'Anton', 'Roman', 'Viktor'];
const departments = ['Design', 'Engineering', 'Marketing', 'Finance'];
const cities = ['Berlin', 'Prague', 'Vienna'];

let employees: Employee[] = (server ? [...names, ...names, ...names] : names).map((name, i) => ({id: i + 1, name, department: departments[i % 4], city: cities[i % 3], price: `$ ${(38.76 + i * 7.31).toFixed(2)}`}));

document.querySelector('nav')!.innerHTML = Object.entries(skins)
  .map(([name, {title}]) => `<a href="?skin=${name}${dark ? '&theme=dark' : ''}${server ? '&server' : ''}">${title}</a>`)
  .concat(`<a href="?skin=${skin}${dark ? '' : '&theme=dark'}${server ? '&server' : ''}">${dark ? 'Light' : 'Dark'} theme</a>`)
  .concat(`<a href="?skin=${skin}${dark ? '&theme=dark' : ''}${server ? '' : '&server'}">${server ? 'Local' : 'Server'} mode</a>`)
  .concat(server ? '<label><input type="checkbox" id="fail"> Fail</label>' : [])
  .join('');
document.body.classList.toggle('bro-dark-theme', dark);

await document.fonts.load('400 14px Roboto');
await (await skins[skin].load()).prepare(dark);

const table = document.querySelector<TableBroHTMLElement>('#employees')!;
const email = ({name}: Employee) => `${name.toLowerCase()}@example.com`;
const people = (rows: Employee[]) => rows.length === 1 ? rows[0].name : `${rows.length} employees`;

/** The context menu of one employee: the department is a group of radio buttons. */
const employeeMenu = ({department}: Employee): BroMenuOption[] => [
  {value: 'employees-copy-email', title: 'Copy email', iconHTML: 'content_copy'},
  {value: 'employees-duplicate', title: 'Duplicate', iconHTML: 'library_add'},
  {divider: true},
  {header: 'Department'},
  ...departments.map((title): BroMenuOption => ({value: `employees-move-${title}`, title, type: 'radio', checked: title === department})),
  {divider: true},
  {value: 'employees-archive', title: 'Archive', iconHTML: 'archive'},
  {value: 'employees-delete', title: 'Delete', iconHTML: 'delete'}
];

/** The context menu of the selected employees; the department of all of them is disabled. */
const selectionMenu = (rows: Employee[]): BroMenuOption[] => [
  {value: 'employees-copy-email', title: `Copy ${rows.length} emails`, iconHTML: 'content_copy'},
  {value: 'employees-export', title: 'Export to CSV', iconHTML: 'download'},
  {divider: true},
  {header: 'Move to department'},
  ...departments.map((title): BroMenuOption => ({value: `employees-move-${title}`, title, iconHTML: 'group', disabled: rows.every(({department}) => department === title)})),
  {divider: true},
  {value: 'employees-archive', title: `Archive ${rows.length}`, iconHTML: 'archive'},
  {value: 'employees-delete', title: `Delete ${rows.length}`, iconHTML: 'delete'}
];

/** The vanilla skins take the markup of an icon, not its name: their menus have titles only. */
const withIcons = (options: BroMenuOption[]): BroMenuOption[] => material ? options : options.map(option => ({...option, iconHTML: undefined}));

const icon = (iconHTML: string, buttonTooltip: string) => material ? {iconHTML, buttonTooltip} : {};

table.addEventListener('bro-action', event => {
  const {action, data} = (<CustomEvent<BroActionDetail<Employee, `employees-${string}`>>>event).detail;
  const rows = (<{rows?: Employee[]} | undefined>data)?.rows;

  if (action === 'bro-filters-server-loaded') {
    void load(<BroQuery><unknown>data);
  }

  // Each change of the selection comes with all the selected rows
  if (action === 'bro-selection-change') {
    console.log('Selected employees', rows);
  } else {
    // The page shows each other action with its rows
    console.log(action, rows);
  }

  if (action?.startsWith('employees-move-') && rows) {
    const department = action.slice('employees-move-'.length);

    change(employees.map(employee => rows.some(({id}) => id === employee.id) ? {...employee, department} : employee), `${people(rows)} moved to ${department}`);
  } else if (action === 'employees-duplicate' && rows) {
    const copy = {...rows[0], id: Math.max(...employees.map(({id}) => id)) + 1, name: `${rows[0].name} (copy)`};

    change(employees.flatMap(employee => employee.id === rows[0].id ? [employee, copy] : [employee]), `${rows[0].name} duplicated`);
  } else if (action === 'employees-copy-email' && rows) {
    void navigator.clipboard.writeText(rows.map(email).join(', ')).then(() => table.showToast({text: `${rows.length === 1 ? 'Email' : `${rows.length} emails`} copied`}));
  } else if ((action === 'employees-delete' || action === 'employees-archive') && rows) {
    change(employees.filter(({id}) => !rows.some(row => row.id === id)), `${people(rows)} ${action === 'employees-delete' ? 'deleted' : 'archived'}`);
  } else if (action === 'employees-export' && rows) {
    const csv = rows.map(({name, department, city, price}) => [name, department, city, price].join(',')).join('\n');
    const link = document.createElement('a');

    link.href = URL.createObjectURL(new Blob([csv], {type: 'text/csv'}));
    link.download = 'employees.csv';
    link.click();
    URL.revokeObjectURL(link.href);
  } else if (action === 'employees-share') {
    table.selectRows([]);
    table.showToast({text: 'The link is copied'});
  }
});

/** The details of an employee. */
customElements.define('employee-details', class extends HTMLElement {
  row?: Employee;

  connectedCallback(): void {
    this.style.cssText = 'display: block; padding: 1rem 1.5rem';
    this.textContent = this.row ? `${this.row.name}, ${this.row.department}, ${this.row.city}: ${email(this.row)}` : '';
  }
});

let loadedQuery = '';
let lastQuery: BroQuery | undefined;

/** Gives the table the page of its query after a delay of a server, or its failure. */
async function load(query: BroQuery): Promise<void> {
  const {page, pageSize, filter, sort} = query;
  const queryKey = JSON.stringify([filter, sort]);

  lastQuery = query;
  await new Promise(resolve => setTimeout(resolve, 800));

  if (query !== lastQuery) {
    return;
  }

  if (document.querySelector<HTMLInputElement>('#fail')!.checked) {
    table.setState('fail');

    return;
  }

  const search = (filter?.search ?? '').toLowerCase();
  const [sortKey, sortDirection] = <[keyof Employee, string] | []>(Object.entries(sort?.keys ?? {})[0] ?? []);
  const found = employees.filter(({name, department}) => `${name} ${department}`.toLowerCase().includes(search));

  if (sortKey && sortDirection) {
    found.sort((a, b) => `${a[sortKey]}`.localeCompare(`${b[sortKey]}`) * (sortDirection === 'desc' ? -1 : 1));
  }

  const rows = found.slice((page - 1) * pageSize, page * pageSize);

  if (queryKey === loadedQuery) {
    table.appendRows(rows, {total: found.length});
  } else {
    loadedQuery = queryKey;
    table.replaceRows(rows, {total: found.length});
  }
}

/** Changes the employees, with a toast whose button Undo brings the previous ones back. */
function change(next: Employee[], text: string): void {
  const previous = employees;

  employees = next;
  showEmployees();
  table.showToast({text, action: {buttonTitle: 'Undo', eventType: 'employees-restore'}});
  table.addEventListener('bro-action', restore => {
    if ((<CustomEvent>restore).detail.action === 'employees-restore') {
      employees = previous;
      showEmployees();
    }
  }, {signal: undo()});
}

/** Shows the employees after a change or its undo: all of them, or the first page of the server. */
function showEmployees(): void {
  if (server) {
    loadedQuery = '';
    void load({page: 1, pageSize: 5});
  } else {
    table.replaceRows(employees);
  }
}

/** One change can be undone at a time: a new one takes the place of the previous one. */
let undoing = new AbortController();

function undo(): AbortSignal {
  undoing.abort();
  undoing = new AbortController();

  return undoing.signal;
}

table.configure<Employee>({
  cols: [
    {title: 'Name', name: 'name', sortKey: 'name'},
    {title: 'Department', name: 'department', sortKey: 'department'},
    {title: 'City', name: 'city'},
    {title: 'Price', name: 'price', className: 'bro-col_text-right'},
    {title: '', name: 'send', component: {selector: buttons[skin], attrs: {'button-title': 'Send', 'button-class': 'btn btn-link', 'event-type': 'employees-send', name: 'employees-send'}, event: 'action'}},
    ...(details ? [<const>{title: '', name: 'details', component: {selector: 'bro-details-button', attrs: {title: 'Details', name: 'bro-details-toggle'}, event: 'action'}}] : [])
  ],
  ...(server ? {} : {rows: employees}),
  conf: {
    server,
    skin: <BroSkin>skin,
    toolbarTitle: 'Employees',
    rowSelection: !params.has('no-selection'),
    ...(details ? {rowDetailsComponent: 'employee-details'} : {}),
    rowContextMenu: {options: ({row, rows}) => withIcons(rows.length > 1 ? selectionMenu(rows) : employeeMenu(row))},
    theme: dark ? 'dark' : 'light',
    texts: {
      checkbox: {rowLabel: (row: Employee) => `Select ${row.name}`},
      rowContextMenu: {label: (row: Employee) => `Actions of ${row.name}`}
    },
    components: {
      toolbarSelection: {
        buttons: [
          {buttonTitle: 'Share', eventType: 'employees-share', ...icon('share', 'Share')},
          {buttonTitle: 'Delete', eventType: 'employees-delete', ...icon('delete', 'Delete')},
          {
            buttonTitle: 'More', mode: 'navbar-dropdown', ...(material ? {buttonTooltip: 'More'} : {}),
            options: [
              {value: 'employees-export', title: 'Export', ...(material ? {iconHTML: 'download'} : {})},
              {value: 'employees-archive', title: 'Archive', ...(material ? {iconHTML: 'archive'} : {})}
            ]
          }
        ]
      }
    }
  }
});

if (server) {
  void load({page: 1, pageSize: 5});
}
