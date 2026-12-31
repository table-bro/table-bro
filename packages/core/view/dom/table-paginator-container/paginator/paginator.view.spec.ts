import {expect, it} from 'vitest';

import type {BroContext} from '../../../../types/context';
import {BroPaginator}    from './paginator.view';

/** The paginator of Material as a Custom Element of Angular: it changes its page itself, and Angular leaves out an input equal to the last one. */
class TestPaginator extends HTMLElement {
  /** The page that the paginator shows. */
  shown = 0;
  /** The last input. */
  private input: number | undefined;

  set pageIndex(value: number) {
    if (value !== this.input) {
      this.input = value;
      this.shown = value;
    }
  }

  /**
   * The user goes to a page.
   * @param pageIndex - the page, from 0
   */
  go(pageIndex: number): void {
    const previousPageIndex = this.shown;

    this.shown = pageIndex;
    this.dispatchEvent(new CustomEvent('page', {detail: {pageIndex, previousPageIndex, pageSize: 5, length: 40}}));
  }
}

customElements.define('test-paginator', TestPaginator);

it('takes the first page from the table after the user has left it', () => {
  const paginator = new BroPaginator(<BroContext><unknown>{
    config: {components: {paginator: {selector: 'test-paginator', inputsAsProperties: true, recreateOnReplaceRows: true}}, pageSizeOptions: [5], texts: {}},
    state: {pagination: {pageSize: 5}},
    dom: {createElement: (tag: string) => document.createElement(tag)}
  });
  const el = <TestPaginator><unknown>paginator.render({page: 1, pageSize: 5, total: 40});

  el.go(1);
  paginator.initPaginator({page: 1, total: 8});

  expect(el.shown).toBe(0);
});
