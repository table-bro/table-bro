import {EnvironmentInjector, type EnvironmentProviders, inject, makeEnvironmentProviders, provideAppInitializer, type Type} from '@angular/core';

import {TABLE_BRO_ELEMENTS}                               from '@table-bro/angular';
import {registerSkin, useRowContextMenu, useRowSelection} from '@table-bro/core';

import {BroMaterialCheckboxComponent}                   from './bro-checkbox.material.component';
import {BroMaterialRowContextMenuComponent}             from './bro-row-context-menu.material.component';
import {BroMaterialSlideToggleComponent}                from './bro-slide-toggle.material.component';
import {BroMaterialTagsComponent, TableBroMatTagsTexts} from './bro-tags.material.component';
import {defineTableBroMatElements, tableBroMatElements} from './define-table-bro-mat-elements';
import {matSkinConfig}                                  from './table-bro.angular-material.config';
import {BroMaterialToolbarMoreComponent}                from './toolbar/bro-toolbar-more.material.component';

/** An optional element of the skin mat for provideTableBroMatSkin(): its tag and its component. */
export interface TableBroMatSkinFeature {
  /** The tag of the element and its component. */
  readonly elements: Record<string, Type<unknown>>;
  /** Sets up the element when the application starts, in the injection context of the application. */
  readonly init?: () => void;
}

/**
 * Connects the skin mat: registers its config and defines its elements when the application starts. A feature adds
 * an optional element, which only a table with a certain config uses, so a table without it does not carry its code.
 * @param features - the optional elements: withTags(), withRowSelection(), withRowContextMenu(), withSwitch(), withToolbarMenu()
 */
export function provideTableBroMatSkin(...features: TableBroMatSkinFeature[]): EnvironmentProviders {
  const elements = Object.assign({}, ...features.map(feature => feature.elements));

  // The prerender renders the elements of the skin with their components too (TABLE_BRO_ELEMENTS)
  return makeEnvironmentProviders([
    provideAppInitializer(() => {
      registerSkin('mat', matSkinConfig);
      features.forEach(feature => feature.init?.());
      defineTableBroMatElements(inject(EnvironmentInjector), elements);
    }),
    {provide: TABLE_BRO_ELEMENTS, useValue: {skin: 'mat', elements: {...tableBroMatElements, ...elements}}, multi: true}
  ]);
}

/**
 * The element bro-mat-tags: the items of a column as the chips of Material.
 * @param options - the texts of the tags, as {texts: {empty: 'No tags'}}; TableBroMatTagsTexts changes them later
 * @param options.texts - the texts of the tags
 */
export function withTags(options: {texts?: {empty?: string}} = {}): TableBroMatSkinFeature {
  const empty = options.texts?.empty;

  return {
    elements: {'bro-mat-tags': BroMaterialTagsComponent},
    init: () => {
      if (empty !== undefined) {
        inject(TableBroMatTagsTexts).empty.set(empty);
      }
    }
  };
}

/**
 * The selection of rows (rowSelection of the config) and its element bro-mat-checkbox.
 * @since 1.4.0
 */
export function withRowSelection(): TableBroMatSkinFeature {
  return {elements: {'bro-mat-checkbox': BroMaterialCheckboxComponent}, init: useRowSelection};
}

/**
 * The context menu of the rows (rowContextMenu of the config) and its element bro-mat-row-context-menu.
 * @since 1.4.0
 */
export function withRowContextMenu(): TableBroMatSkinFeature {
  return {elements: {'bro-mat-row-context-menu': BroMaterialRowContextMenuComponent}, init: useRowContextMenu};
}

/** The element bro-mat-slide-toggle: a boolean of a column as a slide toggle. */
export function withSwitch(): TableBroMatSkinFeature {
  return {elements: {'bro-mat-slide-toggle': BroMaterialSlideToggleComponent}};
}

/** The menu of the toolbar: a button of toolbarMain.buttons with the mode navbar-dropdown. */
export function withToolbarMenu(): TableBroMatSkinFeature {
  return {elements: {'bro-mat-toolbar-more': BroMaterialToolbarMoreComponent}};
}
