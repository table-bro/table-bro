import {loadOrders} from './api';
import {cols, conf} from './orders';

const table = document.createElement('table-bro');

// The table shows Loading until its rows come
table.configure({cols, conf});
loadOrders().then(rows => table.replaceRows(rows), () => table.setState('fail'));
document.body.append(table);
