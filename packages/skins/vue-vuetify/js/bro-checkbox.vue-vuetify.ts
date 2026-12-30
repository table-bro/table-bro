import {type Component, h} from 'vue';
import {VCheckboxBtn}      from 'vuetify/components/VCheckbox';

import {BroVuetifyElement, controlIcon} from './bro-vuetify-element';

/**
 * The checkbox of the selection of rows: of a row, or of the header for the rows of its page. The table gives it its
 * state and its name as attributes, and a change sends the event bro-checkbox.
 */
export class BroVuetifyCheckboxComponent extends BroVuetifyElement {
  static get observedAttributes(): string[] {
    return ['checked', 'indeterminate', 'disabled'];
  }

  attributeChangedCallback(): void {
    this.update();
  }

  protected content() {
    const is = (name: string) => this.getAttribute(name) === 'true';

    // The checkbox of the data table of Vuetify, with the icons of the skin, whatever icon set the application has. The
    // generic types of the checkbox fit no overload of h(), which takes it as a component
    return h(<Component>VCheckboxBtn, {
      modelValue: is('checked'),
      indeterminate: is('indeterminate'),
      disabled: is('disabled'),
      'aria-label': this.getAttribute('label'),
      color: 'primary',
      falseIcon: controlIcon('check_box_outline_blank'),
      trueIcon: controlIcon('check_box'),
      indeterminateIcon: controlIcon('indeterminate_check_box'),
      'onUpdate:modelValue': (checked: boolean | null) => this.emit('bro-checkbox', !!checked)
    });
  }
}
