type Link = { text: string; href: string };
export type Credit = { file: string; original: Link; by: string; licence: Link; changes: string };

/** "[Two peaches](https://...)" -> its text and its address. The address may have brackets of its own. */
const linkOf = (cell = ''): Link => {
  const [, text = cell, href = ''] = /^\[(.*)\]\((https:.*)\)$/.exec(cell) ?? [];
  return { text, href };
};

/** The rows of the photos in a table, each as its cells. */
const rowsOf = (markdown: string) =>
  markdown
    .split('\n')
    .filter((row) => /^\| \S+\.webp +\|/.test(row))
    .map((row) =>
      row
        .slice(1)
        .split('|')
        .map((cell) => cell.trim()),
    );

/** Reads the table of public/pictures/CREDITS.md, so the list is written only once. */
export const readCredits = (markdown: string): Credit[] =>
  rowsOf(markdown).map(([file = '', original, by = '', licence, changes = '']) => ({
    file,
    original: linkOf(original),
    by,
    licence: linkOf(licence),
    changes,
  }));

export type FarmCredit = Credit & { caption: string; place: string };
/** The photos of the demo farms lie in the back end. Their table also says where they were taken. */
export const readFarmCredits = (markdown: string): FarmCredit[] =>
  rowsOf(markdown).map(([file = '', caption = '', original, by = '', licence, place = '', changes = '']) => ({
    file,
    caption,
    original: linkOf(original),
    by,
    licence: linkOf(licence),
    place,
    changes,
  }));
