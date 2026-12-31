const dollars = new Intl.NumberFormat('en-AU', { style: 'currency', currency: 'AUD' });

/** 450 -> "$4.50". */
export const formatMoney = (cents: number) => dollars.format(cents / 100);

/** Reads what a person types, such as "1,250.5". Works on the text, because 1.15 * 100 is not 115. */
export function parseMoney(text: string): number | null {
  const match = /^\$?(\d{1,3}(?:,\d{3})+|\d+)(?:\.(\d{1,2}))?$/.exec(text.trim());
  if (!match?.[1]) return null;
  return Number(match[1].replaceAll(',', '')) * 100 + Number((match[2] ?? '').padEnd(2, '0'));
}

/** 8 -> "8 cents". Small prices read better in words. */
export const centsInWords = (cents: number) =>
  cents < 100 ? `${cents} ${cents === 1 ? 'cent' : 'cents'}` : formatMoney(cents);

/** What customers pay when the farmer gets `farmCents`: the share of Buttercup on top, up to the next 5 cents. */
export const withShare = (farmCents: number, percent: number) =>
  Math.ceil((farmCents * (100 + percent)) / 500) * 5;

/** 450 -> "4.50", for a form field. */
export const moneyForInput = (cents: number) => (cents / 100).toFixed(2);
