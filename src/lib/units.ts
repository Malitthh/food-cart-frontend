import { formatMoney } from './money';

const PER: Record<string, { label: string; size: number }> = {
  kg: { label: 'kg', size: 1 },
  g: { label: 'kg', size: 1000 },
  l: { label: 'litre', size: 1 },
  ml: { label: 'litre', size: 1000 },
  pack: { label: 'piece', size: 1 },
  piece: { label: 'piece', size: 1 },
};

/** The price of a kilo, litre or piece, so a small pack can be compared with a big one. Null when it adds nothing. */
export function unitPrice(unit: string, priceCents: number): string | null {
  const match = /^(\d+(?:\.\d+)?)\s*(kg|g|l|ml|pack|piece)$/i.exec(unit.trim());
  const amount = Number(match?.[1]);
  const per = PER[match?.[2]?.toLowerCase() ?? ''];
  if (!per || !amount || amount === per.size) return null;
  return `${formatMoney(Math.round((priceCents * per.size) / amount))} a ${per.label}`;
}
