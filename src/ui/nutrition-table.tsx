import type { Nutrition } from '@/api/schemas';
import { energyText, NUTRIENTS, nutrientText } from '@/lib/amounts';

type Props = {
  nutrition: Nutrition;
  title: string;
  /** "per 100 g", "per person". */
  per: string;
};

/** The label as Australian packets have it. It informs; it does not judge. */
export function NutritionTable({ nutrition, title, per }: Props) {
  return (
    <div>
      <table className="nutrition">
        <caption>
          <span className="block text-heading font-bold">{title}</span>
        </caption>
        <thead>
          <tr>
            <th scope="col">
              <span className="sr-only">What</span>
            </th>
            <th scope="col">{per}</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">Energy</th>
            <td>{energyText(nutrition)}</td>
          </tr>
          {NUTRIENTS.map((nutrient) => (
            <tr key={nutrient.key}>
              <th scope="row" className={'isPart' in nutrient ? 'pl-5 font-normal' : undefined}>
                {'isPart' in nutrient && <span aria-hidden="true">– </span>}
                {nutrient.name}
              </th>
              <td>{nutrientText(nutrition[nutrient.key], 'unit' in nutrient ? nutrient.unit : undefined)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-2 text-[0.875rem] text-ink-soft">Values: USDA FoodData Central, for the raw food.</p>
    </div>
  );
}
