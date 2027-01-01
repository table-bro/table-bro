import {cols, conf, orders} from './orders';

const table = document.createElement('table-bro');

table.configure({cols, rows: orders, conf});
document.body.append(table);
