import type {BroDocPage}       from '../../pages.js';
import {multiRowSelectionPage} from './multi-row-selection.js';
import {rowContextMenuPage}    from './row-context-menu.js';

/** The pages of the section Selection of Docs, in the order of the menu of Docs. */
export const selectionPages: BroDocPage[] = [multiRowSelectionPage, rowContextMenuPage];
