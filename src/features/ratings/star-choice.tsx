import { Icon } from '@/ui/icon';

const STAR_NAMES = ['1 star', '2 stars', '3 stars', '4 stars', '5 stars'];

type Props = { label: string; value?: number | undefined; error?: string | undefined; errorId: string };

/** Five radio buttons that look like stars: arrow keys, labels and errors come with them for free. */
export function StarChoice({ label, value, error, errorId }: Props) {
  return (
    <>
      <div
        role="radiogroup"
        aria-label={label}
        aria-invalid={error ? true : undefined}
        aria-describedby={error && errorId}
        tabIndex={-1}
        className="star-choice"
      >
        {STAR_NAMES.map((name, index) => (
          <label key={name}>
            <input
              data-testid="star-input"
              type="radio"
              name="stars"
              value={index + 1}
              defaultChecked={value === index + 1}
            />
            <Icon name="star-full" size={30} />
            <span className="sr-only">{name}</span>
          </label>
        ))}
      </div>
      {error && (
        <p id={errorId} className="font-medium text-error">
          {error}
        </p>
      )}
    </>
  );
}
