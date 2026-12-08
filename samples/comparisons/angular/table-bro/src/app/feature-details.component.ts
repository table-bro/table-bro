import {type AfterViewInit, ChangeDetectionStrategy, Component, EventEmitter, Input, Output, signal} from '@angular/core';

import type {BroRowDetailsElement} from '@table-bro/core';

import {type Feature, featureDocsUrl} from './features';

/** The details of a feature: its name, its description and the link to its page in the docs of table-bro.com. */
@Component({
  template: `
    <div class="d-flex justify-content-between align-items-center gap-2">
      <div>
        <p class="mb-0" [innerHTML]="featureName()"></p>

        @if (description()) {
          <div class="feature-details-description mt-2" [innerHTML]="description()"></div>
        }
      </div>

      <a class="btn btn-bro flex-shrink-0" target="_blank" [href]="docLink()">View in Docs</a>
    </div>`,
  // The classes of Bootstrap of the home page and its button .btn-bro
  styles: `
    /* The reboot of Bootstrap: the border box of every element and a paragraph without the top margin of the browser */
    *,
    ::before,
    ::after {
      box-sizing: border-box;
    }

    p {
      margin-top: 0;
    }

    .d-flex {
      display: flex;
    }

    .justify-content-between {
      justify-content: space-between;
    }

    .align-items-center {
      align-items: center;
    }

    .mb-0 {
      margin-bottom: 0;
    }

    .gap-2 {
      gap: 1rem;
    }

    .mt-2 {
      margin-top: 1rem;
    }

    .flex-shrink-0 {
      flex-shrink: 0;
    }

    .btn {
      display: inline-block;

      /* The horizontal padding of the build of Bootstrap of table-bro.com ($btn-padding-x: 1rem), not its default .75rem */
      padding: .375rem 1rem;
      border: 1px solid transparent;
      border-radius: .375rem;

      font-size: 1rem;
      font-weight: 400;
      line-height: 1.5;
      text-align: center;
      text-decoration: none;

      transition: color .15s ease-in-out, background-color .15s ease-in-out, border-color .15s ease-in-out, box-shadow .15s ease-in-out;
    }

    .btn-bro {
      border-color: #EADDFF;

      background-color: #EADDFF;
      color: #21005D;

      &:hover {
        border-color: color-mix(in srgb, #EADDFF 90%, #fff);

        background-color: color-mix(in srgb, #EADDFF 85%, #fff);
      }

      &:active {
        border-color: color-mix(in srgb, #EADDFF 90%, #fff);

        background-color: color-mix(in srgb, #EADDFF 80%, #fff);
      }
    }`,
  changeDetection: ChangeDetectionStrategy.Eager
})
export class FeatureDetailsComponent implements AfterViewInit, BroRowDetailsElement<Feature> {
  @Input() row?: Feature;
  @Input() server?: string;
  // The event events.detailsServerLoadedEvent of @table-bro/core: the compiler of Angular needs the name as a literal
  @Output('bro-details-server-loaded') loaded: EventEmitter<number> = new EventEmitter<number>();

  // Signals: the application is zoneless, so the values set after the view is initialized render with them
  featureName = signal<string>('');
  /** The description of the feature from the docs of table-bro.com, as HTML. */
  description = signal<string>('');
  docLink = signal<string>('https://table-bro.com/docs');

  ngAfterViewInit() {
    const tableRow: Feature | null = this.getRow();

    if (!tableRow) {
      return;
    }

    this.featureName.set(tableRow.featureName);
    this.description.set(tableRow.description ?? '');

    this.docLink.set(featureDocsUrl(tableRow));

    const isServerDetails: boolean = Boolean(this.server);

    if (isServerDetails) {
      const timeout = Math.floor(Math.random() * 751) + 1000; // 750-1750ms

      setTimeout(() => {
        this.loaded.emit(1);
      }, timeout);
    }
  }

  private getRow(): Feature | null {
    return this.row || null;
  }
}
