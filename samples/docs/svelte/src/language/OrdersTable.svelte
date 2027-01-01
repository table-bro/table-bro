<script lang="ts">
  import type {TableBroHTMLElement} from '@table-bro/core';
  import {setTagsTexts} from '@table-bro/svelte-m3';

  import {cols, conf, orders} from './orders';
  import {emptyTags, type Language, texts} from './texts';

  let table: TableBroHTMLElement;
  let language = $state<Language>('en');

  // A new language is a new config: the table renders anew with the same columns and rows
  $effect(() => {
    setTagsTexts({empty: emptyTags[language]});
    table.configure({cols, rows: orders, conf: {...conf, texts: texts[language]}});
  });
</script>

<button type="button" onclick={() => language = (language === 'en') ? 'de' : 'en'}>{language === 'en' ? 'Deutsch' : 'English'}</button>
<table-bro bind:this={table}></table-bro>
