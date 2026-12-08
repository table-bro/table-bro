import {Injectable} from '@angular/core';

import type {BroServerPage, BroService} from '@table-bro/angular';
import type {BroQuery}                  from '@table-bro/core';

import {map, type Observable} from 'rxjs';

import {type Feature, type FeatureFilter, type FeaturePage, type FeatureQuery, loadFeatures} from './features';

/** The filters of the query beyond the fields of a feature: a part of the name, one category, the server-side features. */
export type FeatureExtra = Omit<FeatureFilter, 'search'>;

/**
 * The service of the tables of the comparison: it turns the query of a table into the query of the emulated server of
 * the home page, and its answer into the rows of a page.
 */
@Injectable({providedIn: 'root'})
export class FeaturesService implements BroService<Feature, FeatureQuery, FeaturePage, FeatureExtra> {
  /**
   * A page of the query from the emulated server.
   *
   * @param query the page, the sort and the filters of the table
   */
  loadPage(query: BroQuery<Feature, FeatureExtra>): Observable<BroServerPage<Feature>> {
    return loadFeatures(this.mapServerQuery(query)).pipe(map(page => this.mapServerResponse(page)));
  }

  /**
   * The query of the emulated server: the page, the first field of the sort and the filters.
   *
   * @param query the page, the sort and the filters of the table
   */
  mapServerQuery(query: BroQuery<Feature, FeatureExtra>): FeatureQuery {
    const field: keyof Feature | undefined = query.sort?.order?.[0];
    const direction = field ? query.sort?.keys[field]?.direction : undefined;
    const {search, featureName, category, serverSide} = query.filter ?? {};

    return {
      page: query.page,
      pageSize: query.pageSize,
      sort: field && direction ? {field, direction} : undefined,
      filter: {search: search || undefined, featureName, category, serverSide}
    };
  }

  /**
   * The rows of the page and the number of all the features that match the filters.
   *
   * @param page the answer of the emulated server
   */
  mapServerResponse(page: FeaturePage): BroServerPage<Feature> {
    return {rows: page.rows, total: page.total};
  }
}
