import {createEffect, createSignal} from 'solid-js';

import type {TableBroHTMLElement} from '@table-bro/core';
import {setTagsTexts} from '@table-bro/solid-suid';

import {cols, conf, orders} from './orders';
import {emptyTags, type Language, texts} from './texts';

export function OrdersTable() {
  let table!: TableBroHTMLElement;
  const [language, setLanguage] = createSignal<Language>('en');

  // A new language is a new config: the table renders anew with the same columns and rows
  createEffect(() => {
    setTagsTexts({empty: emptyTags[language()]});
    table.configure({cols, rows: orders, conf: {...conf, texts: texts[language()]}});
  });

  return (
    <>
      <button type="button" onClick={() => setLanguage(language() === 'en' ? 'de' : 'en')}>{language() === 'en' ? 'Deutsch' : 'English'}</button>
      <table-bro ref={table}></table-bro>
    </>
  );
}
