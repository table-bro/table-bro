import {useRowContextMenu, useRowSelection} from '@table-bro/core';

import {BroCheckboxComponent}       from './bootstrap-based/bro-checkbox';
import {BroRowContextMenuComponent} from './bootstrap-based/bro-row-context-menu';
import {BroSwitchComponent}         from './bootstrap-based/bro-switch';
import {BroToolbarComponent}        from './bootstrap-based/toolbar/bro-toolbar';
import {BroToolbarMainComponent}    from './bootstrap-based/toolbar/bro-toolbar-main';
import {BroButtonComponent}         from './bro-button';
import {BroTextEllipsisComponent}   from './bro-text-ellipsis';
import {BroSortHeaderComponent}     from './material-based/bro-sort-header';
import {BroPaginatorComponent}      from './material-based/paginator/bro-paginator';

/** The elements that the bs and nv skins share. */
const sharedElements: Record<string, CustomElementConstructor> = {
  'bro-button': BroButtonComponent,
  'bro-paginator': BroPaginatorComponent,
  'bro-sort-header': BroSortHeaderComponent,
  'bro-text-ellipsis': BroTextEllipsisComponent,
  'bro-toolbar': BroToolbarComponent,
  'bro-toolbar-main': BroToolbarMainComponent
};

/**
 * Defines the optional element bro-switch, a boolean of a column as a switch, unless it is defined; without a DOM, as
 * in the server render, it does nothing.
 */
export function withSwitch(): void {
  defineElement('bro-switch', BroSwitchComponent);
}

/**
 * Connects the context menu of the rows (rowContextMenu of the config) and defines its element bro-row-context-menu, a menu
 * in a popover, unless it is defined. A page without the call does not carry the code of the menu.
 * @since 1.4.0
 */
export function withRowContextMenu(): void {
  useRowContextMenu();
  defineElement('bro-row-context-menu', BroRowContextMenuComponent);
}

/**
 * Connects the selection of rows (rowSelection of the config) and defines its element bro-checkbox, a checkbox, unless
 * it is defined. A page without the call does not carry the code of the selection.
 * @since 1.4.0
 */
export function withRowSelection(): void {
  useRowSelection();
  defineElement('bro-checkbox', BroCheckboxComponent);
}

/**
 * Defines an element of a skin unless it is defined: a second load of the bundle of the skin finds it defined.
 * @param name - the tag of the element
 * @param element - the class of the element
 * @param registry - the registry of the custom elements: the one of the page by default, none without a DOM
 */
export function defineElement(name: string, element: CustomElementConstructor, registry: CustomElementRegistry | undefined = (typeof customElements !== 'undefined') ? customElements : undefined): void {
  if (registry && !registry.get(name)) {
    registry.define(name, element);
  }
}

/**
 * Defines the shared elements of a vanilla skin. Each skin bundle carries its own copy of them, so with two bundles
 * on one page the bundle loaded first defines them and the other skin works with its classes. Two vanilla skin
 * bundles on one page are not supported, so the skin loaded second warns about it.
 * @param skinPackage - the package of the skin, for the warning
 * @param registry - the registry of the custom elements
 */
export function defineSharedElements(skinPackage: string, registry: CustomElementRegistry): void {
  const definedElsewhere: string[] = [];

  Object.entries(sharedElements).forEach(([name, element]) => {
    const defined = registry.get(name);

    if (!defined) {
      registry.define(name, element);
    } else if (defined !== element) {
      definedElsewhere.push(name);
    }
  });

  if (definedElsewhere.length) {
    console.warn(`${skinPackage}: ${definedElsewhere.join(', ')} are already defined by another vanilla skin bundle, `
      + 'so this skin uses its elements. Load one vanilla skin bundle per page.');
  }
}
