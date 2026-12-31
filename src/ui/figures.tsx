import { BigMoney } from './big-money';

type Figure = { name: string; cents: number; note?: string };

/** A few sums side by side, each with its name. */
export function Figures({ figures }: { figures: Figure[] }) {
  return (
    <dl className="figures">
      {figures.map(({ name, cents, note }) => (
        <div key={name}>
          <dt>{name}</dt>
          <dd>
            <BigMoney cents={cents} className="block text-title" />
            {note && <span className="block text-[0.875rem] text-ink-soft">{note}</span>}
          </dd>
        </div>
      ))}
    </dl>
  );
}
