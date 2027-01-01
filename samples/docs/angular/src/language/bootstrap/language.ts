import {ChangeDetectionStrategy, Component, computed, signal} from '@angular/core';

import {TableBroNg}                     from '@table-bro/angular';
import {setTagsTexts}                   from '@table-bro/bootstrap';
import type {BroCol, BroConfig, BroRow} from '@table-bro/core';

import {emptyTags, type Language, texts} from '../texts';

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
    {title: 'Tags', name: 'tags', component: {selector: 'bro-bs-tags'}}
  ]);

  rows = signal<Order[]>([
    {id: 1, description: 'Ergonomic Steel Chair', price: 80, tags: ['Steel', 'Office']},
    {id: 2, description: 'Handcrafted Wooden Table', price: 57, tags: []},
    {id: 3, description: 'Sleek Granite Lamp', price: 13, tags: ['Granite']}
  ]);

  // A new language is a new config: the table renders anew with the same columns and rows
  conf = computed<BroConfig<Order>>(() => ({
    skin: 'bs',
    toolbarTitle: 'Orders',
    texts: texts[this.language()]
  }));

  setLanguage(language: Language) {
    this.language.set(language);
    setTagsTexts({empty: emptyTags[language]});
  }
}
