import {afterNextRender, ChangeDetectionStrategy, Component, computed, ElementRef, inject, input, output, signal, viewChild} from '@angular/core';

import {MatDivider}                                   from '@angular/material/divider';
import {MatIcon}                                      from '@angular/material/icon';
import {MatMenu, MatMenuItem, MatMenuTrigger}         from '@angular/material/menu';
import type {BroMenuOption, BroRowContextMenuElement} from '@table-bro/core';

/** The items of the menu under one header, or between two dividers. */
interface BroMenuGroup {
  /** The title of the group; none for the items after a divider. */
  header?: string;
  /** The items of the group. */
  options: BroMenuOption[];
}

/**
 * The context menu of a row, the element bro-mat-row-context-menu of withRowContextMenu(): the menu of Angular Material
 * at a point of the window or at the button More. Its trigger is an empty box in that place.
 */
@Component({
  template: `
    <div #place class="bro-mat-row-context-menu-anchor"
         [matMenuTriggerFor]="menu" [matMenuTriggerRestoreFocus]="false"
         [style.left.px]="anchor().x + shift().x" [style.top.px]="anchor().y + shift().y"
         [style.width.px]="anchor().width" [style.height.px]="anchor().height"
         (menuClosed)="onClosed()"></div>

    <mat-menu #menu="matMenu" [aria-label]="label()" [class]="menuClass()" [xPosition]="anchor().width ? 'before' : 'after'">
      @for (group of groups(); track $index) {
        <div [attr.role]="group.header ? 'group' : null" [attr.aria-label]="group.header">
          @if (group.header) {
            <div class="bro-mat-row-context-menu-header" aria-hidden="true">{{ group.header }}</div>
          }
          @for (option of group.options; track $index) {
            @if (option.divider) {
              <mat-divider></mat-divider>
            } @else {
              <button mat-menu-item type="button"
                      [disabled]="!!option.disabled"
                      [role]="option.type ? (option.type === 'radio' ? 'menuitemradio' : 'menuitemcheckbox') : 'menuitem'"
                      [attr.aria-checked]="option.type ? !!option.checked : null"
                      (click)="value = option.value ?? null">
                @if (option.type) {
                  <mat-icon [class.bro-mat-row-context-menu-unchecked]="!option.checked">check</mat-icon>
                }
                @if (option.iconHTML) {
                  <mat-icon>{{ option.iconHTML }}</mat-icon>
                }
                <span class="bro-mat-row-context-menu-title">{{ option.title }}</span>
                @if (option.trailingText) {
                  <span class="bro-mat-row-context-menu-trailing">{{ option.trailingText }}</span>
                }
                @if (option.trailingIconHTML) {
                  <span class="bro-mat-row-context-menu-trailing"><mat-icon>{{ option.trailingIconHTML }}</mat-icon></span>
                }
              </button>
            }
          }
        </div>
      }
    </mat-menu>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    MatDivider,
    MatIcon,
    MatMenu,
    MatMenuItem,
    MatMenuTrigger
  ]
})
export class BroMaterialRowContextMenuComponent {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  private readonly place = viewChild.required<ElementRef<HTMLElement>>('place');
  private readonly trigger = viewChild.required(MatMenuTrigger);

  readonly anchor = input<BroRowContextMenuElement['anchor']>({x: 0, y: 0, width: 0, height: 0});
  readonly label = input<string>('');
  readonly options = input<BroMenuOption[]>([]);

  /** The menu closed: the value of the chosen item, or null. */
  readonly closed = output<string | null>({alias: 'bro-menu'});

  /** The items by their headers: a header and a divider start a new group. */
  protected readonly groups = computed(() => {
    const groups: BroMenuGroup[] = [{options: []}];

    for (const option of this.options()) {
      if (option.header !== undefined) {
        groups.push({header: option.header, options: []});
      } else if (option.divider) {
        groups.push({options: [option]});
      } else {
        groups[groups.length - 1].options.push(option);
      }
    }

    return groups.filter(({header, options}) => header || options.length);
  });

  /** The classes of the panel, which lies in the overlay of the page: it takes the color scheme of the table. */
  protected readonly menuClass = signal('bro-mat-row-context-menu');
  /** The distance to the place in the window under an ancestor with a transform, which holds the fixed boxes in it. */
  protected readonly shift = signal({x: 0, y: 0});

  /** The value of the chosen item. */
  protected value: string | null = null;

  constructor() {
    afterNextRender(() => {
      const {x, y} = this.place().nativeElement.getBoundingClientRect();
      const scheme = getComputedStyle(this.host.nativeElement).colorScheme;

      this.shift.set({x: this.anchor().x - x, y: this.anchor().y - y});

      if (scheme === 'dark' || scheme === 'light') {
        this.menuClass.set(`bro-mat-row-context-menu bro-mat-row-context-menu-${scheme}`);
      }

      // The menu opens with the values above
      queueMicrotask(() => this.trigger().openMenu());
    });
  }

  protected onClosed(): void {
    this.closed.emit(this.value);
  }
}
