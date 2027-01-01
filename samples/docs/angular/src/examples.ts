import type {ApplicationConfig, Type} from '@angular/core';

/** The modules of an example: its component and its config of the application. */
type ExampleModules = [Record<string, Type<unknown>>, {appConfig: ApplicationConfig}];

/** The examples by the names of their folders: the builder of Angular has no import.meta.glob of Vite. */
export const examples: Record<string, () => Promise<ExampleModules>> = {
  'custom-cell': () => Promise.all([import('./custom-cell/custom-cell'), import('./custom-cell/app.config')]),
  'custom-user-filters': () => Promise.all([import('./custom-user-filters/custom-user-filters'), import('./custom-user-filters/app.config')]),
  'default-details-progress': () => Promise.all([import('./default-details-progress/default-details-progress'), import('./default-details-progress/app.config')]),
  'filter-drawer': () => Promise.all([import('./filter-drawer/filter-drawer'), import('./filter-drawer/app.config')]),
  language: () => Promise.all([import('./language/language'), import('./language/app.config')]),
  'multi-row-selection': () => Promise.all([import('./multi-row-selection/multi-row-selection'), import('./multi-row-selection/app.config')]),
  'multi-row-selection-server': () => Promise.all([import('./multi-row-selection-server/multi-row-selection_server'), import('./multi-row-selection-server/app.config')]),
  'row-context-menu': () => Promise.all([import('./row-context-menu/row-context-menu'), import('./row-context-menu/app.config')]),
  'row-context-menu-server': () => Promise.all([import('./row-context-menu-server/row-context-menu_server'), import('./row-context-menu-server/app.config')]),
  'table-states-lottie': () => Promise.all([import('./table-states-lottie/table-states-lottie'), import('./table-states-lottie/app.config')]),
  'tags-texts': () => Promise.all([import('./tags-texts/tags-texts'), import('./tags-texts/app.config')]),
  'toolbar-buttons': () => Promise.all([import('./toolbar-buttons/toolbar-buttons'), import('./toolbar-buttons/app.config')])
};
