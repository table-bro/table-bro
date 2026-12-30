import {selectionToggleEvent, toolbarSelectionCloseEvent}               from '../../../shared/events';
import {dispatchAction}                                                 from '../../../shared/interaction';
import type {BroContext}                                                from '../../../types/context';
import type {BroCellElement, BroCheckbox, BroCol, BroConfiguredElement} from '../../../types/table-bro';

/** The state of a checkbox of the selection: of a row, or of the header for the rows of its page. */
export type BroCheckboxState = Pick<BroCheckbox, 'checked' | 'indeterminate' | 'disabled'>;

/**
 * Prepares the checkbox element of the skin for a cell of the column of the selection. Its change toggles the selection
 * of its row or page, and Escape in it clears the selection, as the close button of the toolbar does.
 * @param ctx - the context of the table
 * @param checkbox - the element of the skin, not in the DOM yet
 * @param col - the column of the selection
 * @param label - the name of the checkbox for screen readers
 */
export function renderSelectionCheckbox(ctx: BroContext, checkbox: HTMLElement & BroCellElement & BroConfiguredElement, col: BroCol, label: string): HTMLElement {
  checkbox.config = ctx.config;
  checkbox.col = col;
  checkbox.classList.add('bro-cell_component');
  checkbox.setAttribute('label', label);

  checkbox.addEventListener('bro-checkbox', () => dispatchAction(checkbox, selectionToggleEvent));

  // Escape ends here, so a dialog around the table stays open
  checkbox.addEventListener('keydown', event => {
    if (event.key === 'Escape' && ctx.state.selection.size) {
      event.preventDefault();
      event.stopPropagation();

      dispatchAction(checkbox, toolbarSelectionCloseEvent);
    }
  });

  return checkbox;
}

/**
 * Writes the state of a checkbox to its attributes. The same value again writes nothing: each write renders the element
 * of the skin.
 * @param checkbox - the element of the skin
 * @param state - the state to show
 */
export function writeSelectionCheckbox(checkbox: HTMLElement, state: BroCheckboxState): void {
  Object.entries(state).forEach(([name, value]) => {
    if (checkbox.getAttribute(name) !== `${value}`) {
      checkbox.setAttribute(name, `${value}`);
    }
  });
}
