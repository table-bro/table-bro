import {customCellFiles} from '../../examples/custom-cell.js';
import type {BroDocPage} from '../../pages.js';

/** The page design/custom-content of Docs. */
export const customContentPage: BroDocPage = {
  path: 'design/custom-content',
  name: 'Custom content in tables using Custom Elements',
  text: `<!-- table-custom-content -->
You can use any component inside table cells, creating it as a \`Custom Element\`, or transforming your _Angular/React/Svelte/Vue/[Your framework](https://custom-elements-everywhere.com/)_ components to \`Custom Element\`, e.g.

<!-- after -->
Name your own elements of the cells \`bro-cell-*\`: the library never defines this prefix and leaves it to the application.

A switch in each row, a component of your framework as a _[Custom Element](https://developer.mozilla.org/en-US/docs/Web/API/Web_components/Using_custom_elements)_, which the column names by its \`component\`. The table gives the element the objects \`row\` and \`col\` of its cell:

{{example:custom-cell}}`,
  examples: [
    {name: 'custom-cell', files: customCellFiles}
  ],
  files: []
};
