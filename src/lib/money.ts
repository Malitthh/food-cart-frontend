const dollars = new Intl.NumberFormat('en-AU', { style: 'currency', currency: 'AUD' });

// Shown as information only. The back end works out the real delivery cost of a basket.
export const DELIVERY_CENTS = 7_50;
export const FREE_DELIVERY_FROM_CENTS = 80_00;

/** 450 -> "$4.50". */
export const formatMoney = (cents: number) => dollars.format(cents / 100);

/** Reads what a person types, such as "1,250.5". Works on the text, because 1.15 * 100 is not 115. */
export function parseMoney(text: string): number | null {
  const match = /^(\d{1,3}(?:,\d{3})+|\d+)(?:\.(\d{1,2}))?$/.exec(text.trim());
  if (!match?.[1]) return null;
  return Number(match[1].replaceAll(',', '')) * 100 + Number((match[2] ?? '').padEnd(2, '0'));
}

/** 450 -> "4.50", for a form field. */
export const moneyForInput = (cents: number) => (cents / 100).toFixed(2);
