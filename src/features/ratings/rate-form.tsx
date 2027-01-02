'use client';

import { useRouter } from 'next/navigation';
import { api } from '@/api/browser';
import type { OrderRatings, Rated } from '@/api/platform-schemas';
import { reviewForm } from '@/lib/forms';
import { LENGTHS, lengthHint } from '@/lib/limits';
import { TextArea } from '@/ui/field';
import { NamedForm } from '@/ui/named-form';
import { Notice } from '@/ui/notice';
import { SubmitButton } from '@/ui/submit-button';
import { useToast } from '@/ui/toast';
import { useSubmit } from '@/ui/use-submit';
import { StarChoice } from './star-choice';

const ASK: Record<Rated, { question: string; hint: string }> = {
  store: { question: 'How was the food from', hint: 'Was it fresh, and was everything there?' },
  driver: { question: 'How was the delivery by', hint: 'Were they on time and friendly?' },
};

type Props = { orderId: string; about: Rated; rated: NonNullable<OrderRatings['driver']> };

/** What a buyer thinks of the store or of the driver. Each of them counts alone. */
export function RateForm({ orderId, about, rated: { name, own } }: Props) {
  const router = useRouter();
  const toast = useToast();
  const id = `rate-${about}`;
  const { errors, problem, isBusy, form } = useSubmit(reviewForm, async (values) => {
    await api.rateOrder(orderId, { about, ...values });
    toast(own ? 'Your review is changed' : `Thank you. ${name} gets your review.`);
    router.refresh();
  });
  return (
    <NamedForm
      name="rate"
      of={about}
      {...form}
      aria-labelledby={`${id}-title`}
      className="grid content-start gap-4 rounded-lg bg-surface-low p-5"
    >
      <div>
        <h3 id={`${id}-title`} data-testid="rate-title" className="text-heading">
          {ASK[about].question} {name}?
        </h3>
        <p className="mt-1 text-ink-soft">{ASK[about].hint}</p>
      </div>
      {problem && <Notice>{problem}</Notice>}
      <StarChoice label="Stars" value={own?.stars} error={errors.stars} errorId={`${id}-stars`} />
      <TextArea
        name="text"
        label="In your words"
        optional
        hint={lengthHint(LENGTHS.review)}
        defaultValue={own?.text}
        error={errors.text}
      />
      <SubmitButton busy={isBusy} look={own ? 'line' : 'filled'} className="w-fit">
        {own ? 'Save the change' : 'Send review'}
      </SubmitButton>
    </NamedForm>
  );
}
