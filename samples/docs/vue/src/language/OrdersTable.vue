<script setup lang="ts">
import {onMounted, ref, useTemplateRef, watch} from 'vue';

import type {TableBroHTMLElement} from '@table-bro/core';
import {setTagsTexts} from '@table-bro/vue-vuetify';

import {cols, conf, orders} from './orders';
import {emptyTags, type Language, texts} from './texts';

const table = useTemplateRef<TableBroHTMLElement>('table');
const language = ref<Language>('en');

onMounted(render);
watch(language, render);

// A new language is a new config: the table renders anew with the same columns and rows
function render() {
  setTagsTexts({empty: emptyTags[language.value]});
  table.value!.configure({cols, rows: orders, conf: {...conf, texts: texts[language.value]}});
}
</script>

<template>
  <button type="button" @click="language = (language === 'en') ? 'de' : 'en'">{{ language === 'en' ? 'Deutsch' : 'English' }}</button>
  <table-bro ref="table"></table-bro>
</template>
