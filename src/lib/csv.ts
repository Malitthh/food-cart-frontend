type Cell = string | number;

/** A name that starts with = + - or @ would run as a formula in a spreadsheet. A quote in front stops that. */
const withoutFormula = (cell: Cell) =>
  typeof cell === 'string' && /^[=+\-@\t\r]/.test(cell) ? `'${cell}` : cell;

const quoted = (cell: Cell) => `"${String(withoutFormula(cell)).replaceAll('"', '""')}"`;

export function toCsv(rows: Cell[][]): string {
  return rows.map((row) => row.map(quoted).join(',')).join('\r\n');
}
