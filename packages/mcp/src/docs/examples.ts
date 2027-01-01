import type {BroSkin} from '@table-bro/core';

import type {BroDocFile} from './pages.js';

/** The frameworks of the code of an example. */
export const docFrameworks = <const>['angular', 'react', 'solid', 'svelte', 'vue', 'vanilla'];

/** The framework of the code of an example. */
export type BroDocFramework = typeof docFrameworks[number];

/** The files of an example in each framework, from samples/docs: the component is the first one. */
export type BroDocExampleFiles = Record<BroDocFramework, BroDocExampleFile[]>;

/** A file of an example. */
export interface BroDocExampleFile extends BroDocFile {
  /** The code with the skin Bootstrap, for a file with components of the UI library of the skin: its folder bootstrap in samples/docs. */
  bootstrap?: string;
}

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

/** A framework whose code a reader may choose: Preact has the code of React with its own names. */
export type BroDocCodeFramework = BroDocFramework | 'preact';

/** The names of the frameworks that a reader may choose. */
export const codeFrameworkNames: Record<BroDocCodeFramework, string> = {...frameworkNames, preact: 'Preact'};

/** The frameworks that work with a skin, for the skins that have more than one: the default one first. */
export const skinCodeFrameworks: Partial<Record<BroSkin, BroDocCodeFramework[]>> = {
  mui: ['react', 'preact'],
  bs: ['vanilla', 'angular', 'preact', 'react', 'solid', 'svelte', 'vue'],
  nv: ['vanilla', 'angular', 'preact', 'react', 'solid', 'svelte', 'vue']
};

/** The names of Bootstrap in the code, and what the skin HTML has in their place. */
const nativeNames: [RegExp, string][] = [
  [/skin: 'bs'/, 'skin: \'nv\''],
  [/skin="bs"/, 'skin="nv"'],
  [/'skin', 'bs'/, '\'skin\', \'nv\''],
  [/([/.])bootstrap(?=['.])/g, '$1native'],
  [/\bbro-bs-/g, 'bro-nv-'],
  [/ class(?:Name)?="(?:form-label|form-control|invalid-feedback d-block)"/g, '']
];

/** The names of a skin of Material in the code of its framework, and what the skin Bootstrap has in their place. */
const bootstrapNames: [RegExp, string][] = [
  [/skin: 'mat'/, 'skin: \'bs\''],
  [/skin="[\w-]+"/, 'skin="bs"'],
  [/\bbro-mat-/g, 'bro-bs-'],
  [/\/lottie\/mat\//g, '/lottie/bs/'],
  // The buttons and the menus of Bootstrap have texts, without the icons of a font
  [/^ *buttonTooltip: .*\n/gm, ''],
  [/^ *fontIcon: false.*\n/gm, ''],
  [/, (?:iconHTML|buttonTooltip): '[^']*'/g, ''],
  [/, in this skin it is an icon with a tooltip/, ''],
  // The elements of the skin are ready at once: no framework renders them
  [/^ *\/\/ The table renders after the effects of React.*\n( *)queueMicrotask\(\(\) => (.*)\);$/gm, '$1$2;']
];

/** The names of React in the code, and what Preact has in their place. */
const preactNames: [RegExp, string][] = [
  [/import \{createRoot, type Root\} +from 'react-dom\/client';\n/, ''],
  [/import \{flushSync\} +from 'react-dom';\n/, 'import {render} from \'preact\';\n'],
  [/^ *private root\?: Root;\n\n/m, ''],
  [/ *this\.root = createRoot\(this\);\n.*\n( *)flushSync\(\(\) => this\.root!\.render\((.*)\)\);/, '$1render($2, this);'],
  [/this\.root!\.unmount\(\)/, 'render(null, this)'],
  [/import type \{DetailedHTMLProps, HTMLAttributes\} from 'react'/, 'import type {HTMLAttributes} from \'preact\''],
  [/declare module 'react'/, 'declare module \'preact\''],
  [/DetailedHTMLProps<HTMLAttributes<(\w+)>, \1>/, 'HTMLAttributes<$1>'],
  [/from 'react'/, 'from \'preact/hooks\''],
  [/\bclassName=/g, 'class='],
  [/\bhtmlFor=/g, 'for='],
  // Preact gives its type to currentTarget only
  [/\btarget\b/g, 'currentTarget'],
  // An input has the events of the DOM: input on each change of its text
  [/(<input .*value=.*)\bonChange=/g, '$1onInput='],
  [/\bReact\b/g, 'Preact']
];

/** The code with the names of another skin or framework. */
function renamed(code: string, names: [RegExp, string][]): string {
  return names.reduce((text, [pattern, name]) => text.replace(pattern, name), code);
}

/**
 * The files of an example with the skin Bootstrap in a framework: its component, and the columns, the config and the
 * setup of the skin of Vanilla JS, which are the same in every framework.
 */
function bootstrapFiles({files}: BroDocExample, framework: BroDocFramework): BroDocExampleFile[] {
  const vanilla = (name: string) => files.vanilla.find(({file}) => file === name);
  const own = files[framework]
    // The providers of the skin of Material: this skin registers on its import
    .filter(({file, bootstrap}) => file !== 'app.config.ts' || bootstrap)
    .map(file => {
      const shared = (framework !== 'angular' && /^(?:orders|employees|skin)\.ts$/.test(file.file)) ? vanilla(file.file) : undefined;

      return {...file, code: shared?.code ?? file.bootstrap ?? renamed(file.code, bootstrapNames)};
    });
  const skin = vanilla('skin.ts');

  return (framework === 'angular' && skin) ? [...own, skin] : own;
}

/**
 * The files of an example for the page of a skin. The code with the skin Bootstrap is written for it or has its names,
 * and the skin HTML has the same one with its own names and without the classes of Bootstrap.
 * @param example - the example
 * @param skin - the skin of the page
 * @param framework - the framework of the code, one of skinCodeFrameworks for the skins that have them
 */
export function exampleFiles(example: BroDocExample, skin: BroSkin, framework: BroDocCodeFramework = skinFramework[skin]): BroDocFile[] {
  const source = (framework === 'preact') ? 'react' : framework;
  const vanillaSkin = skin === 'bs' || skin === 'nv';
  const files = (vanillaSkin && source !== 'vanilla') ? bootstrapFiles(example, source) : example.files[source];

  return files.map(({file, language, code}) => {
    const named = (framework === 'preact') ? renamed(code, preactNames) : code;

    return {file, language, code: (skin === 'nv') ? renamed(named, nativeNames) : named};
  });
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
