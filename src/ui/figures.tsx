type Figure = { name: string; value: string; note?: string };

/** A few sums side by side, each with its name. */
export function Figures({ figures }: { figures: Figure[] }) {
  return (
    <dl className="figures">
      {figures.map(({ name, value, note }) => (
        <div key={name}>
          <dt>{name}</dt>
          <dd>
            <span className="block font-head font-bold text-title tabular-nums">{value}</span>
            {note && <span className="block text-[0.875rem] text-ink-soft">{note}</span>}
          </dd>
        </div>
      ))}
    </dl>
  );
}
