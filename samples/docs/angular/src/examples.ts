import type {ApplicationConfig, Type} from '@angular/core';

/** The modules of an example: its component and its config of the application. */
type ExampleModules = [Record<string, Type<unknown>>, {appConfig: ApplicationConfig}];

/** The examples by the names of their folders: the builder of Angular has no import.meta.glob of Vite. */
export const examples: Record<string, () => Promise<ExampleModules>> = {
  'multi-row-selection': () => Promise.all([import('./multi-row-selection/multi-row-selection'), import('./multi-row-selection/app.config')]),
  'multi-row-selection-server': () => Promise.all([import('./multi-row-selection-server/multi-row-selection_server'), import('./multi-row-selection-server/app.config')]),
  'row-context-menu': () => Promise.all([import('./row-context-menu/row-context-menu'), import('./row-context-menu/app.config')])
};
