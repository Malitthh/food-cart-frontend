import { describe, expect, it } from 'vitest';
import { filesLike, read } from './files';

type Tag = { file: string; line: number; name: string; text: string };

/** From "<button" to its ">", with the braces in between counted, because "=>" closes no tag. */
function tagsOf(file: string): Tag[] {
  const code = read(file);
  return [...code.matchAll(/<([A-Za-z]\w*)(?=\s|>|\/>)/g)].map((found) => {
    let end = found.index;
    for (let depth = 0; end < code.length; end++) {
      if (code[end] === '{') depth++;
      else if (code[end] === '}') depth--;
      else if (code[end] === '>' && depth === 0) break;
    }
    const line = code.slice(0, found.index).split('\n').length;
    return { file, line, name: found[1] ?? '', text: code.slice(found.index, end) };
  });
}

/** What somebody presses, fills in or reads as one block. Our own buttons and dialogs ask for it by their type. */
const NEEDED = new Set(
  [
    'a button input select textarea form dialog summary table',
    'article section nav header footer main h1 Link Form NamedForm',
  ].flatMap((names) => names.split(' ')),
);
const isRepeated = ({ name, text }: Tag) => (name === 'li' || name === 'tr') && /\skey=/.test(text);
const isHidden = ({ name, text }: Tag) => name === 'input' && text.includes('type="hidden"');
/** A form takes its test id from its name. Our own parts pass theirs on with everything else. */
const hasOne = ({ text }: Tag) =>
  /\sdata-testid=|^<NamedForm\s[^>]*name=|\{\.\.\.(rest|shared|describe)/.test(text);

describe('what a test finds things by', () => {
  const tags = filesLike('src/**/*.tsx').flatMap(tagsOf);
  const where = ({ file, line, name }: Tag) => `${file}:${line} <${name}>`;

  it('stands on everything that can be pressed, filled in or is repeated', () => {
    const asked = tags.filter((tag) => (NEEDED.has(tag.name) || isRepeated(tag)) && !isHidden(tag));
    expect(asked.length).toBeGreaterThan(200);
    expect(asked.filter((tag) => !hasOne(tag)).map(where)).toEqual([]);
  });

  it('is written in small letters with lines between the words', () => {
    const ids = tags.flatMap(({ text }) => [...text.matchAll(/\s(?:data-testid|testId)="([^"]*)"/g)]);
    expect(ids.map(([, id = '']) => id).filter((id) => !/^[a-z]+(-[a-z0-9]+)*$/.test(id))).toEqual([]);
  });

  it('is the same for every row, also when the name of a field holds an id', () => {
    const fields = tags.filter(({ name }) => /^(Field|TextArea|Select|DateField)$/.test(name));
    const numbered = fields.filter(({ text }) => /\sname=\{(countName|`[^`]*\$\{(id|kind)\})/.test(text));
    expect(numbered.length).toBeGreaterThan(0);
    expect(numbered.filter(({ text }) => !text.includes('testId=')).map(where)).toEqual([]);
  });

  it('never holds who somebody is, because the page gives it to everybody who looks', () => {
    const personal =
      /\b(person|user|payee|customer|driver)\.name|\b(email|phone|address|line1|plate|password)\b/;
    const given = tags.flatMap((tag) => {
      const values = [...tag.text.matchAll(/\sdata-(?:testid|id|status)=(\{[^}]*\}+)/g)];
      return values.filter(([, value = '']) => personal.test(value)).map(() => where(tag));
    });
    expect(given).toEqual([]);
  });

  it('is in the code when docs/LOCATORS.md names it', () => {
    const pages = read('docs/LOCATORS.md')
      .split('\n## ')
      .filter((part) => part.startsWith('Names '));
    const named = pages
      .join('')
      .replaceAll(/`[^`]*[/=][^`]*`/g, '')
      .matchAll(/`([a-z-]+)`/g);
    const code = filesLike('src/**/*.tsx').map(read).join('');
    const isThere = (id: string) =>
      [id, id.replace(/-(form|input|button)$/, '')].some(
        (name) => code.includes(`"${name}"`) || code.includes(`'${name}'`),
      );
    const ids = [...named].map(([, id = '']) => id);
    expect(ids.length).toBeGreaterThan(80);
    expect(ids.filter((id) => !isThere(id))).toEqual([]);
  });

  it('is never an id that React makes up, because that one changes', () => {
    expect(filesLike('src/**/*.ts', 'src/**/*.tsx').filter((file) => /\buseId\(/.test(read(file)))).toEqual(
      [],
    );
  });
});
