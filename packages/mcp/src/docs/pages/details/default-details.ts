import {defaultDetailsProgressFiles} from '../../examples/default-details-progress.js';
import type {BroDocPage}             from '../../pages.js';

/** The page details/default-details of Docs. */
export const defaultDetailsPage: BroDocPage = {
  path: 'details/default-details',
  name: 'Default Details',
  text: `<!-- table-details-default code -->
{{default-details.ts}}

<!-- table-details-default-server -->
#### Default Details _with server-side data loading_

With default \`indeterminate\` progress bar:

<!-- table-details-default-server code -->
{{default-details_server.ts}}

<!-- table-details-default-server-determinate -->
With \`determinate\` progress bar:

<!-- table-details-default-server-determinate code -->
{{default-details_server-determinate.ts}}

<!-- emit -->
Example how to emit _progress status_ from your Details component (e.g. based on your server logic). The component of your framework is a _Custom Element_, to which the table gives the row and the attribute \`server\`:

{{example:default-details-progress}}`,
  examples: [
    {name: 'default-details-progress', files: defaultDetailsProgressFiles}
  ],
  files: [
    {file: 'default-details.ts', language: 'ts', code: `import type {BroConfig} from '@table-bro/core';

const config: BroConfig = {
  rowDetailsComponent: 'bro-cell-details' // your Details-component as a Custom Element
};
`},
    {file: 'default-details_server.ts', language: 'ts', code: `import type {BroConfig} from '@table-bro/core';

const config: BroConfig = {
  rowDetailsComponent: 'bro-cell-details', // your Details-component as a Custom Element

  rowDetailsServer: true
};
`},
    {file: 'default-details_server-determinate.ts', language: 'ts', code: `import type {BroConfig} from '@table-bro/core';

const config: BroConfig = {
  rowDetailsComponent: 'bro-cell-details', // your Details-component as a Custom Element

  rowDetailsServer: true,
  rowDetailsProgressMode: 'determinate'
};
`}
  ]
};
