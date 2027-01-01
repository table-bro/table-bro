import {describe, expect, it} from 'vitest';

import {type BroDocCodeFramework, exampleFiles, skinCodeFrameworks} from './examples.js';
import {docPages}                                                   from './pages.js';

const examples = docPages.flatMap(page => page.examples ?? []);

/** What the code of a skin never has: the packages and the names of the other skins, and the icons of a font. */
const materialNames = /@mui|@suid|m3-svelte|svelte-m3|vuetify|angular.material|bro-(?:mat|mui|suid)|iconHTML|buttonTooltip|fontIcon|skin(?:: '|=")(?:mat|mui|suid)/i;

describe('The code of the examples in the frameworks of a skin', () => {
  for (const [skin, other] of <const>[['bs', /'nv'|bro-nv-|@table-bro\/native/], ['nv', /'bs'|bro-bs-|[/.]bootstrap['.]|form-control/]]) {
    it(`has the names of the skin ${skin} only`, () => {
      for (const example of examples) {
        for (const framework of skinCodeFrameworks[skin]!) {
          for (const {file, code} of exampleFiles(example, skin, framework)) {
            const name = `${example.name}/${framework}/${file}`;

            expect(code.match(materialNames)?.[0], name).toBeUndefined();
            expect(code.match(other)?.[0], name).toBeUndefined();
          }
        }
      }
    });
  }

  it('has no name of React in the code of Preact', () => {
    for (const example of examples) {
      for (const skin of <const>['mui', 'bs', 'nv']) {
        for (const {file, code} of exampleFiles(example, skin, 'preact')) {
          expect(code.match(/from 'react|className=|htmlFor=|\bReact\b/)?.[0], `${example.name}/${skin}/${file}`).toBeUndefined();
        }
      }
    }
  });

  it('has the framework of the skin by default', () => {
    for (const [skin, [framework]] of <['mui' | 'bs' | 'nv', BroDocCodeFramework[]][]>Object.entries(skinCodeFrameworks)) {
      expect(exampleFiles(examples[0], skin)).toEqual(exampleFiles(examples[0], skin, framework));
    }
  });
});
