import type {BroTextsConfig} from '@table-bro/core';

export type Language = 'en' | 'de';

/** The texts of the table in the languages of your application: a text without a translation here is English. */
export const texts: Record<Language, BroTextsConfig> = {
  en: {
    rowCounterTitle: 'No',
    paginator: {
      itemsPerPageLabel: 'Items per page:',
      getRangeLabel: (page, pageSize, length) => `${page * pageSize + 1} – ${Math.min((page + 1) * pageSize, length)} of ${length}`
    },
    toolbarMain: {search: 'Search'}
  },
  de: {
    rowCounterTitle: 'Nr.',
    paginator: {
      itemsPerPageLabel: 'Zeilen pro Seite:',
      getRangeLabel: (page, pageSize, length) => `${page * pageSize + 1} – ${Math.min((page + 1) * pageSize, length)} von ${length}`
    },
    toolbarMain: {search: 'Suche'}
  }
};

/** The text of a cell of tags without items. */
export const emptyTags: Record<Language, string> = {en: 'No tags', de: 'Keine Tags'};
