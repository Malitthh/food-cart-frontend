import { cx } from '@/lib/cx';
import { STEPS } from './steps';

/** The four steps as four short bars, for lists. The words beside it say the same. */
export function StepLine({ done }: { done: number }) {
  return (
    <span aria-hidden="true" className="flex w-32 gap-1">
      {STEPS.map((step, index) => (
        <span
          key={step}
          className={cx('h-1.5 flex-1 rounded-full', index < done ? 'bg-primary' : 'bg-line')}
        />
      ))}
    </span>
  );
}
