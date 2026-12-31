'use client';

import { useRouter } from 'next/navigation';
import { api } from '@/api/browser';
import type { Review } from '@/api/schemas';
import { reviewForm } from '@/lib/forms';
import { LENGTHS, lengthHint } from '@/lib/limits';
import { TextArea } from '@/ui/field';
import { Icon } from '@/ui/icon';
import { Notice } from '@/ui/notice';
import { SubmitButton } from '@/ui/submit-button';
import { useToast } from '@/ui/toast';
import { useSubmit } from '@/ui/use-submit';

const STAR_NAMES = ['1 star', '2 stars', '3 stars', '4 stars', '5 stars'];

type Props = { productId: string; review: Review | null };

/** Five radio buttons that look like stars: arrow keys, labels and errors come with them for free. */
export function ReviewForm({ productId, review }: Props) {
  const router = useRouter();
  const toast = useToast();
  const { errors, problem, isBusy, form } = useSubmit(reviewForm, async (values) => {
    await api.writeReview(productId, values);
    toast(review ? 'Your review is changed' : 'Thank you for your review');
    router.refresh();
  });
  return (
    <form {...form} className="grid content-start gap-4 rounded-lg bg-surface-low p-5">
      <h3 className="text-heading">{review ? 'Change your review' : 'How was it?'}</h3>
      {problem && <Notice>{problem}</Notice>}
      <div
        role="radiogroup"
        aria-label="Stars"
        aria-invalid={errors.stars ? true : undefined}
        aria-describedby={errors.stars && 'stars-error'}
        tabIndex={-1}
        className="star-choice"
      >
        {STAR_NAMES.map((name, index) => (
          <label key={name}>
            <input type="radio" name="stars" value={index + 1} defaultChecked={review?.stars === index + 1} />
            <Icon name="star-full" size={30} />
            <span className="sr-only">{name}</span>
          </label>
        ))}
      </div>
      {errors.stars && (
        <p id="stars-error" className="font-medium text-error">
          {errors.stars}
        </p>
      )}
      <TextArea
        name="text"
        label="In your words"
        optional
        hint={lengthHint(LENGTHS.review)}
        defaultValue={review?.text}
        error={errors.text}
      />
      <SubmitButton busy={isBusy} className="w-fit">
        {review ? 'Save the change' : 'Send review'}
      </SubmitButton>
    </form>
  );
}
