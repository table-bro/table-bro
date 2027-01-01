import type {BroSkin} from '@table-bro/core';

import type {BroDocFile} from './pages.js';

/** The frameworks of the code of an example. */
export const docFrameworks = <const>['angular', 'react', 'solid', 'svelte', 'vue', 'vanilla'];

/** The framework of the code of an example. */
export type BroDocFramework = typeof docFrameworks[number];

/** The files of an example in each framework, from samples/docs: the component is the first one. */
export type BroDocExampleFiles = Record<BroDocFramework, BroDocFile[]>;

/** An example of a page in every framework: the text shows it by the line {{example:name}}. */
export interface BroDocExample {
  /** The name of the example, unique on its page, and its folder in samples/docs. */
  name: string;
  files: BroDocExampleFiles;
}

/** The framework of the code on the pages of a skin: the one of its component library. */
export const skinFramework: Record<BroSkin, BroDocFramework> = {
  mat: 'angular', mui: 'react', suid: 'solid', 'm3-svelte': 'svelte', vuetify: 'vue', bs: 'vanilla', nv: 'vanilla'
};

/** The skin of the code of a framework: the one of its component library, and Bootstrap in Vanilla JS. */
export const frameworkSkin: Record<BroDocFramework, BroSkin> = {
  angular: 'mat', react: 'mui', solid: 'suid', svelte: 'm3-svelte', vue: 'vuetify', vanilla: 'bs'
};

/** The names of the frameworks. */
export const frameworkNames: Record<BroDocFramework, string> = {
  angular: 'Angular', react: 'React', solid: 'Solid', svelte: 'Svelte', vue: 'Vue', vanilla: 'Vanilla JS'
};

/** The names of Bootstrap in the code of Vanilla JS, and what the skin HTML has in their place. */
const nativeNames: [RegExp, string][] = [
  [/skin: 'bs'/, 'skin: \'nv\''],
  [/'skin', 'bs'/, '\'skin\', \'nv\''],
  [/([/.])bootstrap(?=['.])/g, '$1native'],
  [/\bbro-bs-/g, 'bro-nv-'],
  [/ class="(?:form-label|form-control|invalid-feedback d-block)"/g, '']
];

/**
 * The files of an example for the page of a skin. The code of Vanilla JS is written with the skin Bootstrap, and the
 * skin HTML has the same one with its own names and without the classes of Bootstrap.
 * @param example - the example
 * @param skin - the skin of the page
 */
export function exampleFiles(example: BroDocExample, skin: BroSkin): BroDocFile[] {
  const files = example.files[skinFramework[skin]];

  return (skin === 'nv') ? files.map(file => ({...file, code: nativeNames.reduce((code, [pattern, name]) => code.replace(pattern, name), file.code)})) : files;
}

/**
 * A file of code of a page for the page of a skin: a file that is the same in every skin but for its name takes the name
 * of the skin.
 * @param file - the file, with the skin mat in its code
 * @param skin - the skin of the page
 */
export function skinFile(file: BroDocFile, skin: BroSkin): BroDocFile {
  return file.anySkin ? {...file, code: file.code.replace('skin: \'mat\'', `skin: '${skin}'`)} : file;
}
