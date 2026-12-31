type Link = { text: string; href: string };
export type Credit = { file: string; original: Link; by: string; licence: Link; changes: string };

/** "[Two peaches](https://...)" -> its text and its address. The address may have brackets of its own. */
const linkOf = (cell = ''): Link => {
  const [, text = cell, href = ''] = /^\[(.*)\]\((https:.*)\)$/.exec(cell) ?? [];
  return { text, href };
};

/** Reads the table of public/pictures/CREDITS.md, so the list is written only once. */
export const readCredits = (markdown: string): Credit[] =>
  markdown
    .split('\n')
    .filter((row) => row.includes('.webp |'))
    .map((row) => {
      const [, file = '', original, by = '', licence, changes = ''] = row
        .split('|')
        .map((cell) => cell.trim());
      return { file, original: linkOf(original), by, licence: linkOf(licence), changes };
    });
