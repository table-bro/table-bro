import {customUserFiltersFiles} from '../../examples/custom-user-filters.js';
import type {BroDocPage}        from '../../pages.js';

/** The page filtering/custom-user-filters of Docs. */
export const customUserFiltersPage: BroDocPage = {
  path: 'filtering/custom-user-filters',
  name: 'Custom user filters',
  text: `<!-- table-custom-user-filters code -->
Your controls outside of the table give it their filters, and your rule \`filtersTransform\` filters the rows by them. In Angular the filters go to the input \`filter\` of the table, in the other frameworks \`dispatchAction()\` gives them to the table:

{{example:custom-user-filters}}

<!-- table-custom-user-filters-server -->
#### Custom user filters _with server-side data loading_`,
  examples: [
    {name: 'custom-user-filters', files: customUserFiltersFiles}
  ],
  files: []
};
