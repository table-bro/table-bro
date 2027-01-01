import {reflectComponentType} from '@angular/core';
import {bootstrapApplication} from '@angular/platform-browser';

import {examples} from './examples';
// The server of the examples with server-side data
import './server';

// The example of the address, as ?example=multi-row-selection: each has its folder
const example = new URLSearchParams(location.search).get('example') ?? 'multi-row-selection';
const [component, {appConfig}] = await examples[example]();
// The component of an example is the whole page
const [Example] = Object.values(component);

document.body.append(document.createElement(reflectComponentType(Example)!.selector));
bootstrapApplication(Example, appConfig)
  .catch((error: unknown) => console.error(error));
