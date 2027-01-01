import {useEffect, useRef, useState} from 'react';

import type {TableBroHTMLElement} from '@table-bro/core';
import {setTagsTexts} from '@table-bro/react-mui';

import {cols, conf, orders} from './orders';
import {emptyTags, type Language, texts} from './texts';

export function OrdersTable() {
  const table = useRef<TableBroHTMLElement>(null);
  const [language, setLanguage] = useState<Language>('en');

  // A new language is a new config: the table renders anew with the same columns and rows
  useEffect(() => {
    const element = table.current!;

    setTagsTexts({empty: emptyTags[language]});
    // The table renders after the effects of React, which render the elements of the skin
    queueMicrotask(() => element.configure({cols, rows: orders, conf: {...conf, texts: texts[language]}}));
  }, [language]);

  return (
    <>
      <button type="button" onClick={() => setLanguage(language === 'en' ? 'de' : 'en')}>{language === 'en' ? 'Deutsch' : 'English'}</button>
      <table-bro ref={table}></table-bro>
    </>
  );
}
