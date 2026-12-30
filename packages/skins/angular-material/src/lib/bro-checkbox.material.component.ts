import {ChangeDetectionStrategy, Component, input, output} from '@angular/core';

import {MatCheckbox, type MatCheckboxChange} from '@angular/material/checkbox';

/** The table gives a state as an attribute: 'true' or 'false'. */
const isTrue = (value: unknown): boolean => `${value}` === 'true';

/**
 * The checkbox of the selection of rows: of a row, or of the header for the rows of its page. The table gives it its
 * state and its name as attributes, and a change sends the event bro-checkbox.
 */
@Component({
  template: `
    <mat-checkbox [checked]="checked()" [indeterminate]="indeterminate()" [disabled]="disabled()"
                  [aria-label]="label()"
                  (change)="onChange($event)"></mat-checkbox>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    MatCheckbox
  ]
})
export class BroMaterialCheckboxComponent {
  readonly checked = input(false, {transform: isTrue});
  readonly disabled = input(false, {transform: isTrue});
  readonly indeterminate = input(false, {transform: isTrue});
  /** The name of the checkbox for screen readers. */
  readonly label = input<string>('');

  /** The user changed the checkbox: whether it is checked. */
  readonly changed = output<boolean>({alias: 'bro-checkbox'});

  onChange({checked}: MatCheckboxChange) {
    this.changed.emit(checked);
  }
}
