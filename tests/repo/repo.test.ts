import { describe, expect, it } from 'vitest';
import { brokenRules, commentsOf } from './code-rules';
import { filesLike, read } from './files';

const TESTS = filesLike('tests/*.test.*');

describe('the code rules', () => {
  const code = filesLike('*.ts', '*.tsx', '*.mts', '*.mjs', '*.css').filter(
    (name) => !name.endsWith('/theme.css'),
  );

  it('hold in every file', () => {
    expect(code.length).toBeGreaterThan(200);
    expect(code.flatMap((file) => brokenRules(file, read(file)))).toEqual([]);
  });

  it.each([
    ['a long line', `const a = '${'x'.repeat(120)}';`],
    ['three lines of comment', '// one\n// two\n// three'],
    ['six lines of comment', '/**\n * 1\n * 2\n * 3\n * 4\n * 5\n * 6\n */'],
    ['unfinished work', '// TODO: later'],
    ['switched-off code', '// const old = 1;'],
  ])('find %s', (_name, text) => expect(brokenRules('x.ts', text)).toHaveLength(1));

  it('do not mix up two comments with code between them', () => {
    expect(commentsOf('// one\n// two\nconst a = 1;\n// three')).toHaveLength(2);
  });
});

describe('docs/TEST-STRATEGY.md', () => {
  const rows = read('docs/TEST-STRATEGY.md').matchAll(/^\| (R\d+) .*\| (.+?) *\|$/gm);
  const promised = new Map(
    [...rows].map(([, risk = '', files = '']) => [risk, files.match(/[\w./-]+\.tsx?/g)]),
  );
  const groups = TESTS.filter((file) => !file.startsWith('tests/repo/')).flatMap((file) =>
    [...read(file).matchAll(/^describe\(\s*['`](.+?)['`]/gm)].map(([, title = '']) => ({
      file,
      title,
    })),
  );

  it('every group of tests starts with its risk', () => {
    expect(groups.length).toBeGreaterThan(20);
    expect(groups.filter(({ title }) => !/^R\d+(, R\d+)* /.test(title))).toEqual([]);
  });

  it('names for each risk exactly the files that test it', () => {
    const real = new Map<string, Set<string>>();
    for (const { file, title } of groups)
      for (const risk of title.match(/^R\d+(, R\d+)*/)?.[0].split(', ') ?? [])
        real.set(risk, (real.get(risk) ?? new Set()).add(file.replace(/^tests\//, '')));
    const sorted = (files: Iterable<string> | null) => [...(files ?? [])].sort();
    expect(Object.fromEntries([...promised].map(([risk, files]) => [risk, sorted(files)]))).toEqual(
      Object.fromEntries([...real].map(([risk, files]) => [risk, sorted(files)])),
    );
  });
});

describe('the documents', () => {
  const documents = filesLike('*.md').filter((name) => !name.includes('CREDITS'));

  it('link only to files that are there', () => {
    const links = documents.flatMap((file) =>
      [...read(file).matchAll(/\]\((?!https?:|#)([^)#]+)/g)].map(([, link = '']) =>
        new URL(link, `file:///${file}`).pathname.slice(1),
      ),
    );
    const files = filesLike();
    const isThere = (link: string) =>
      files.some((name) => name === link || name.startsWith(`${link.replace(/\/$/, '')}/`));
    expect(links.length).toBeGreaterThan(5);
    expect(links.filter((link) => !isThere(link))).toEqual([]);
  });

  it('name only commands that exist', () => {
    const { scripts } = JSON.parse(read('package.json')) as { scripts: Record<string, string> };
    const named = documents.flatMap((file) =>
      [...read(file).matchAll(/npm run ([\w:-]+)/g)].map(([, name]) => name),
    );
    const ofTheBackEnd = ['demo'];
    expect(
      [...new Set(named)].filter((name) => !scripts[name ?? ''] && !ofTheBackEnd.includes(name ?? '')),
    ).toEqual([]);
  });
});
