import {ChangeDetectionStrategy, Component, input, output} from '@angular/core';
import {takeUntilDestroyed, toObservable}                  from '@angular/core/rxjs-interop';

import {EMPTY, switchMap} from 'rxjs';

import {type Feature, featureDocsUrl, loadFeatureDetails} from './features';

/**
 * The details of a feature, as the details of Table, Bro on its home page show them: its name, its description from Docs
 * and the link of its page. As the details component of Table, Bro, they load their data from the emulated server
 * themselves and tell the table when it has come: the table keeps it and decides how it shows the loading.
 */
@Component({
  selector: 'app-why-feature-details',
  template: `
    @if (details(); as feature) {
      <div>
        <p class="mb-0" [innerHTML]="feature.featureName"></p>

        @if (feature.description) {
          <div class="feature-details-description mt-2" [innerHTML]="feature.description"></div>
        }
      </div>

      <a class="btn btn-bro flex-shrink-0" target="_blank" [href]="docsUrl(feature)">View in Docs</a>
    }`,
  styleUrl: './why-feature-details.component.scss',
  host: {
    class: 'd-flex justify-content-between align-items-center gap-2'
  },
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class WhyFeatureDetailsComponent {
  feature = input.required<Feature>();
  /** The data of the details that has come: without it, the details load it. */
  details = input<Feature | null | undefined>();

  /** The data of the details has come. */
  loaded = output<Feature>();

  constructor() {
    toObservable(this.details).pipe(
      switchMap(details => details ? EMPTY : loadFeatureDetails(this.feature())),
      takeUntilDestroyed()
    ).subscribe(details => this.loaded.emit(details));
  }

  /**
   * The page of the feature in Docs on table-bro.com.
   *
   * @param feature the feature of the details
   */
  protected docsUrl(feature: Feature): string {
    return featureDocsUrl(feature);
  }
}
