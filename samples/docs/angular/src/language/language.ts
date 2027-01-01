import {ChangeDetectionStrategy, Component, computed, inject, signal} from '@angular/core';

import {MatPaginatorIntl}               from '@angular/material/paginator';
import {TableBroNg}                     from '@table-bro/angular';
import {TableBroMatTagsTexts}           from '@table-bro/angular-material';
import type {BroCol, BroConfig, BroRow} from '@table-bro/core';

import {emptyTags, type Language, texts} from './texts';

interface Order extends BroRow {
  id: number;
  description: string;
  price: number;
  tags: string[];
}

@Component({
  selector: 'app-orders',
  template: `
    <button type="button" (click)="setLanguage(language() === 'en' ? 'de' : 'en')">{{ language() === 'en' ? 'Deutsch' : 'English' }}</button>

    <table-bro-ng [cols]="cols()" [rows]="rows()" [conf]="conf()"></table-bro-ng>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    TableBroNg
  ]
})
export class OrdersComponent {
  language = signal<Language>('en');

  cols = signal<BroCol<Order>[]>([
    {title: 'Description', name: 'description'},
    {title: 'Price', name: 'price', dataType: 'number', className: 'bro-col_text-right'},
    {title: 'Tags', name: 'tags', component: {selector: 'bro-mat-tags'}}
  ]);

  rows = signal<Order[]>([
    {id: 1, description: 'Ergonomic Steel Chair', price: 80, tags: ['Steel', 'Office']},
    {id: 2, description: 'Handcrafted Wooden Table', price: 57, tags: []},
    {id: 3, description: 'Sleek Granite Lamp', price: 13, tags: ['Granite']}
  ]);

  // A new language is a new config: the table renders anew with the same columns and rows
  conf = computed<BroConfig<Order>>(() => ({
    skin: 'mat',
    toolbarTitle: 'Orders',
    texts: texts[this.language()]
  }));

  private paginatorIntl = inject(MatPaginatorIntl);
  private tagsTexts = inject(TableBroMatTagsTexts);

  setLanguage(language: Language) {
    this.language.set(language);
    this.tagsTexts.empty.set(emptyTags[language]);

    // The paginator of Angular Material has texts of its own, with the names of the ones of the table
    Object.assign(this.paginatorIntl, texts[language].paginator);
    this.paginatorIntl.changes.next();
  }
}
