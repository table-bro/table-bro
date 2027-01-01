import fs from 'node:fs';

import {describe, expect, it} from 'vitest';

import {cssVariables}                 from '../spec/css-variables.js';
import {tableBroVersion}              from '../version.js';
import {getDocs, getStarted}          from './docs.js';
import {docFrameworks, frameworkSkin} from './examples.js';
import {topics}                       from './topics.js';

describe('the reference', () => {
  it('describes the version of the package', () => {
    const manifest = JSON.parse(fs.readFileSync(new URL('../../package.json', import.meta.url), 'utf8'));

    expect(tableBroVersion).toBe(manifest.version);
    expect(getDocs()).toMatch(new RegExp(`^_table-bro ${tableBroVersion}_`));
  });

  it('lists the topics and gives one by its name', () => {
    const list = getDocs();

    topics.forEach(topic => expect(list).toContain(`\`${topic.name}\``));

    const css = getDocs({topic: 'css-variables'});

    cssVariables.forEach(variable => expect(css).toContain(variable.name));
    expect(getDocs({topic: 'tables'})).toContain('No topic tables');
  });

  it('finds the topics of a query', () => {
    expect(getDocs({query: 'filter drawer of the bs skin'})).toContain('# Filters and the Filter Drawer');
    expect(getDocs({query: 'server-side rendering of the table'})).toContain('# Server-side rendering, the prerender');
  });

  it('weighs a rare word of a query more than a common one', () => {
    // The two topics of the height of a row: the page of Docs and the reference of its variable, none of the many topics of rows
    expect(getDocs({query: 'row height'})).toMatch(/^_[^\n]+_\n\n# Fixed row height\n[^]+\n# The CSS variables\n/);
    expect(getDocs({query: 'register skin'})).toMatch(/^_[^\n]+_\n\n# The setup of a project\n/);
  });

  it('gives the code of a page of Docs in the framework of a project', () => {
    const topic = 'filtering/toolbar-with-search';

    expect(getDocs({topic, framework: 'angular'})).toBe(getDocs({topic}));
    expect(getDocs({topic})).toContain('provideTableBroMatSkin(withToolbarMenu())');

    docFrameworks.filter(framework => framework !== 'angular').forEach(framework => {
      const text = getDocs({topic, framework});

      // The code of the example and the config after it, both in the skin of the framework
      expect(text.match(/skin: '[\w-]+'/g)).toEqual(Array(2).fill(`skin: '${frameworkSkin[framework]}'`));
      expect(text).not.toContain('@angular/');
    });
  });

  it('gives a minimal table for the target and the skin of a project', () => {
    const angular = getStarted({target: 'angular', skin: 'mat'});

    expect(angular).toContain('npm install @table-bro/core @table-bro/angular @table-bro/angular-material @angular/elements');
    expect(angular).toContain('<table-bro-ng class="bro-table-shadow-container" tableId="product-table"');

    expect(getStarted({target: 'vanilla', skin: 'nv'})).toContain('export function renderProductTable(container: HTMLElement): TableBroHTMLElement {');
  });

  it('names the ready elements of every skin of the server', () => {
    // The skins that the tools of the server take, from the enum of their argument skin
    const server = fs.readFileSync(new URL('../server/server.ts', import.meta.url), 'utf8');
    const skins = JSON.parse(server.match(/const skin = z\.enum\((\[[^\]]+\])\)/)![1].replaceAll('\'', '"')) as string[];
    const table = getDocs({topic: 'columns'}).split('\n').filter(line => /^\| (Element|tags) \|/.test(line));

    expect(skins.length).toBeGreaterThan(0);
    skins.forEach(skin => {
      expect(table[0]).toContain(`| ${skin} |`);
      expect(table[1]).toContain(`\`bro-${skin}-tags\``);
    });
  });

  it('names no paid module', () => {
    // The island space is a variable of the core: the Filter Drawer stands this far from the table
    const texts = [getStarted(), ...docFrameworks.flatMap(framework => topics.map(topic => topic.text(framework)))].join('\n').replaceAll('--bro-island-space-size', '');

    expect(texts).not.toMatch(/island|rowDetailsIsland|table-bro-extended/i);
  });
});
