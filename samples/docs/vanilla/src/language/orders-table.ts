import {setTagsTexts} from '@table-bro/bootstrap';

import {cols, conf, orders}              from './orders';
import {emptyTags, type Language, texts} from './texts';

const table = document.createElement('table-bro');
const button = document.createElement('button');

button.type = 'button';
button.addEventListener('click', () => setLanguage(button.textContent === 'Deutsch' ? 'de' : 'en'));
document.body.append(button, table);
setLanguage('en');

// A new language is a new config: the table renders anew with the same columns and rows
function setLanguage(language: Language) {
  setTagsTexts({empty: emptyTags[language]});
  table.configure({cols, rows: orders, conf: {...conf, texts: texts[language]}});
  button.textContent = (language === 'en') ? 'Deutsch' : 'English';
}
