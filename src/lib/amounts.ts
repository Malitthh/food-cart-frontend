import type { Allergen, MealTime, Nutrition, Portion, Unit } from '@/api/schemas';

const number = new Intl.NumberFormat('en-AU', { maximumFractionDigits: 2 });

/** 1200, "g" -> "1.2 kg". 3, "piece" -> "3". */
export function amountText(amount: number, unit: Unit): string {
  if (unit === 'piece') return number.format(amount);
  if (amount < 1000) return `${number.format(amount)} ${unit}`;
  return `${number.format(amount / 1000)} ${unit === 'g' ? 'kg' : 'L'}`;
}

const QUARTERS = ['', '¼', '½', '¾'];
const pluralOf = (name: string) => {
  if (name.endsWith('fruit')) return name;
  if (name.endsWith('y')) return `${name.slice(0, -1)}ies`;
  return /(potato|tomato)$/.test(name) ? `${name}es` : `${name}s`;
};

/** { count: 1.5, name: "onion" } -> "about 1½ onions". */
export function aboutText({ count, name }: { count: number; name: string }): string {
  return `about ${countText(count)} ${count > 1 ? pluralOf(name) : name}`;
}
function countText(count: number): string {
  const whole = Math.floor(count);
  const part = QUARTERS[Math.round((count - whole) * 4)] ?? '';
  return `${whole || (part ? '' : 0)}${part}`;
}

const WEIGHED = /^[\d.]+\s*(kg|g|l|ml)$/i;
const PIECES = /^(\d+)\s*(?:pack|piece|head|bunch)$/i;
const quarters = (count: number) => Math.round(count * 4) / 4;

type Rest = { unit: string; quantity: number; needed: number; left: number; measure: Unit };

/**
 * What stays in the kitchen, counted as the pack is sold: grams of cheese, but eggs of a box of twelve.
 * Null when it is too little to speak of, or when the pack cannot be counted.
 */
export function leftText({ unit, quantity, needed, left, measure }: Rest): string | null {
  if (left <= 0) return null;
  if (WEIGHED.test(unit.trim())) return `${amountText(left, measure)} left over`;
  const inPack = Number(PIECES.exec(unit.trim())?.[1]);
  if (!inPack) return null;
  const all = inPack * quantity;
  const rest = quarters((left / (needed + left)) * all);
  if (rest === 0) return null;
  if (rest === all) return 'nearly all left over';
  return `about ${countText(rest)}${all > 1 ? ` of ${all}` : ''} left over`;
}

export const MEAL_NAMES: Record<MealTime, string> = {
  breakfast: 'Breakfast',
  lunch: 'Lunch',
  dinner: 'Dinner',
};
export const PORTION_NAMES: Record<Portion, string> = { small: 'Small', normal: 'Normal', large: 'Large' };
export const MAX_PEOPLE = 20;
export const peopleText = (people: number) => `${people} ${people === 1 ? 'person' : 'people'}`;

const list = new Intl.ListFormat('en-AU');
/** Says only what is in it. Nobody checked a farm or a kitchen, so it never says "free from". */
export const containsText = (contains: Allergen[] | null) =>
  contains?.length ? `Contains ${list.format(contains.map(allergenName))}` : null;
/** On a list of what is in a food, most names are the word itself. */
const SPOKEN: Partial<Record<Allergen, string>> = { mollusc: 'molluscs', 'tree-nuts': 'tree nuts' };
const allergenName = (allergen: Allergen) => SPOKEN[allergen] ?? allergen;

export const NUTRIENTS = [
  { key: 'protein', name: 'Protein' },
  { key: 'fat', name: 'Fat, total' },
  { key: 'saturated', name: 'saturated', isPart: true },
  { key: 'carbs', name: 'Carbohydrate' },
  { key: 'sugars', name: 'sugars', isPart: true },
  { key: 'fibre', name: 'Dietary fibre' },
  { key: 'sodium', name: 'Sodium', unit: 'mg' },
] as const satisfies { key: keyof Nutrition; name: string; isPart?: boolean; unit?: string }[];

const UNKNOWN = '–';
const whole = (value: number | null) =>
  value === null ? UNKNOWN : Math.round(value).toLocaleString('en-AU');

/** Null stays unknown on the label too. Writing 0 there would be a lie. */
export function nutrientText(value: number | null, unit = 'g'): string {
  if (value === null) return UNKNOWN;
  return unit === 'mg' ? `${whole(value)} mg` : `${value.toFixed(1)} ${unit}`;
}
export const energyText = ({ kj, kcal }: Pick<Nutrition, 'kj' | 'kcal'>) =>
  `${whole(kj)} kJ (${whole(kcal)} kcal)`;
export const kcalText = (kcal: number | null) => (kcal === null ? null : `${whole(kcal)} kcal`);

/** The labels of several dishes together. One unknown value makes that sum unknown. */
export function sumOf(labels: Nutrition[]): Nutrition {
  const sum = (key: keyof Nutrition) =>
    labels.reduce<number | null>((total, label) => {
      const value = label[key];
      return total === null || value === null ? null : total + value;
    }, 0);
  return {
    kj: sum('kj'),
    kcal: sum('kcal'),
    protein: sum('protein'),
    fat: sum('fat'),
    saturated: sum('saturated'),
    carbs: sum('carbs'),
    sugars: sum('sugars'),
    fibre: sum('fibre'),
    sodium: sum('sodium'),
  };
}
