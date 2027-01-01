import type {BroSkin} from '@table-bro/core';

import type {BroDocFile} from './pages.js';

/** The framework of the code of an example. */
export type BroDocFramework = 'angular' | 'react' | 'solid' | 'svelte' | 'vue' | 'vanilla';

/** The files of an example in each framework but Angular, from samples/docs. */
export type BroDocExampleFiles = Record<Exclude<BroDocFramework, 'angular'>, BroDocFile[]>;

/** An example of a page in every framework: the text shows it by the line {{example:name}}. */
export interface BroDocExample {
  /** The name of the example, unique on its page, and its folder in samples/docs. */
  name: string;
  /** The files by the framework, the first one the component. */
  files: BroDocExampleFiles & {angular: BroDocFile[]};
}

/** The framework of the code on the pages of a skin: the one of its component library. */
export const skinFramework: Record<BroSkin, BroDocFramework> = {
  mat: 'angular', mui: 'react', suid: 'solid', 'm3-svelte': 'svelte', vuetify: 'vue', bs: 'vanilla', nv: 'vanilla'
};

/** The names of the frameworks. */
export const frameworkNames: Record<BroDocFramework, string> = {
  angular: 'Angular', react: 'React', solid: 'Solid', svelte: 'Svelte', vue: 'Vue', vanilla: 'Vanilla JS'
};

/**
 * The files of an example for the page of a skin. The code of Vanilla JS is written with the skin Bootstrap, and the
 * skin HTML has the same one with its own name and package.
 * @param example - the example
 * @param skin - the skin of the page
 */
export function exampleFiles(example: BroDocExample, skin: BroSkin): BroDocFile[] {
  const files = example.files[skinFramework[skin]];

  return (skin === 'nv') ? files.map(file => ({...file, code: file.code.replace('skin: \'bs\'', 'skin: \'nv\'').replace('@table-bro/bootstrap', '@table-bro/native')})) : files;
}
