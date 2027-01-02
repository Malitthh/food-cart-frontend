import Link from 'next/link';
import { Icon } from '@/ui/icon';

const STEPS = ['Details', 'Documents', 'Check and send'] as const;
export type Step = 1 | 2 | 3;

type Props = {
  now: Step;
  /** The last step that can be opened. */
  upTo: Step;
  done: readonly Step[];
};

/** Where somebody is, and a way back to what they have filled in. */
export function Steps({ now, upTo, done }: Props) {
  return (
    <nav data-testid="join-steps" aria-label="Steps" className="mb-8">
      <ol className="join-steps">
        {STEPS.map((name, index) => {
          const step = (index + 1) as Step;
          const isDone = done.includes(step) && step !== now;
          const face = (
            <>
              <span className="join-number">{isDone ? <Icon name="check" size={18} /> : step}</span>
              <span>
                {name}
                {isDone && <span className="sr-only">, done</span>}
              </span>
            </>
          );
          return (
            <li data-testid="join-step" data-id={step} key={name} data-done={isDone || undefined}>
              {step <= upTo ? (
                <Link
                  data-testid="join-step-link"
                  href={`/join?step=${step}`}
                  aria-current={step === now ? 'step' : undefined}
                >
                  {face}
                </Link>
              ) : (
                <span className="join-later">{face}</span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
