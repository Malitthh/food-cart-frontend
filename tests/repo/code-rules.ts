const MOST_LETTERS = 120;
const MOST_LINES = { line: 2, block: 5 };
const LEFTOVER = /\b(TODO|FIXME|XXX|HACK)\b/;
const SWITCHED_OFF_CODE = /^((const|let|var|return|await|import|export|if) .*[;{(]|<\w+.*>)$/;

type Comment = { at: number; kind: 'line' | 'block'; lines: string[] };

/** Comments that stand on their own lines. The formatter never puts code before a block comment. */
export function commentsOf(text: string): Comment[] {
  const comments: Comment[] = [];
  let open: Comment | undefined;
  for (const [index, raw] of text.split('\n').entries()) {
    const line = raw.trim();
    if (!open && line.startsWith('//')) {
      const last = comments.at(-1);
      const words = line.slice(2).trim();
      if (last?.kind === 'line' && last.at + last.lines.length === index + 1) last.lines.push(words);
      else comments.push({ at: index + 1, kind: 'line', lines: [words] });
      continue;
    }
    if (!open && /^\{?\/\*/.test(line)) {
      open = { at: index + 1, kind: 'block', lines: [] };
      comments.push(open);
    }
    if (!open) continue;
    const words = line
      .replace(/^\{?\/\*+|\*\/\}?$/g, '')
      .replace(/^\*/, '')
      .trim();
    if (words) open.lines.push(words);
    if (line.includes('*/')) open = undefined;
  }
  return comments;
}

/** One line for each place that breaks a rule of docs/CODE-GUIDE.md. */
export function brokenRules(file: string, text: string): string[] {
  const long = text
    .split('\n')
    .flatMap((line, index) =>
      line.length > MOST_LETTERS ? [`${file}:${index + 1} has ${line.length} letters`] : [],
    );
  const comments = commentsOf(text).flatMap(({ at, kind, lines }) => {
    const place = `${file}:${at}`;
    const found: string[] = [];
    if (lines.length > MOST_LINES[kind]) found.push(`${place} is a comment of ${lines.length} lines`);
    if (lines.some((line) => LEFTOVER.test(line))) found.push(`${place} is a note about unfinished work`);
    if (lines.some((line) => SWITCHED_OFF_CODE.test(line))) found.push(`${place} is switched-off code`);
    return found;
  });
  return [...long, ...comments];
}
