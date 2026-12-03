import { describe, expect, it } from 'bun:test';
import { markdownToBbcode } from './markdown-to-bbcode';

describe('markdownToBbcode', () => {
  it('strips HTML comments and caps headers at h3', () => {
    const input = [
      '<!-- internal comment -->',
      '# Title',
      '#### Deep Heading',
    ].join('\n');

    expect(markdownToBbcode(input)).toBe(
      '[h1]Title[/h1]\n[h3]Deep Heading[/h3]',
    );
  });

  it('converts inline formatting and keeps only absolute image URLs', () => {
    const input =
      'Use **bold**, *italic*, `code`, `*raw* ~~keep~~ [link](https://x.test)`, ~~old~~, [site](https://example.com), ![ok](https://example.com/a.png), ![local](./a.png)';

    expect(markdownToBbcode(input)).toBe(
      'Use [b]bold[/b], [i]italic[/i], [code]code[/code], [code]*raw* ~~keep~~ [link](https://x.test)[/code], [strike]old[/strike], [url=https://example.com]site[/url], [img]https://example.com/a.png[/img], local',
    );
  });

  it('converts lists, tables, blockquotes, and fenced code blocks', () => {
    const input = [
      '- One',
      '- Two',
      '',
      '1. First',
      '2. Second',
      '',
      '> Quoted line',
      '',
      '| Name | Value |',
      '| --- | --- |',
      '| Luck | 2x |',
      '',
      '```ts',
      'const x = 1;',
      '```',
    ].join('\n');

    expect(markdownToBbcode(input)).toBe(
      [
        '[list]',
        '[*]One',
        '[*]Two',
        '[/list]',
        '',
        '[olist]',
        '[*]First',
        '[*]Second',
        '[/olist]',
        '',
        '[quote]Quoted line[/quote]',
        '',
        '[table]',
        '[tr]',
        '[th]Name[/th]',
        '[th]Value[/th]',
        '[/tr]',
        '[tr]',
        '[td]Luck[/td]',
        '[td]2x[/td]',
        '[/tr]',
        '[/table]',
        '',
        '[code]const x = 1;[/code]',
      ].join('\n'),
    );
  });
});
