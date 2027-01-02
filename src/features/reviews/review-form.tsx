'use client';

import { useRouter } from 'next/navigation';
import { api } from '@/api/browser';
import type { Review } from '@/api/schemas';
import { StarChoice } from '@/features/ratings/star-choice';
import { reviewForm } from '@/lib/forms';
import { LENGTHS, lengthHint } from '@/lib/limits';
import { TextArea } from '@/ui/field';
import { NamedForm } from '@/ui/named-form';
import { Notice } from '@/ui/notice';
import { SubmitButton } from '@/ui/submit-button';
import { useToast } from '@/ui/toast';
import { useSubmit } from '@/ui/use-submit';

type Props = { productId: string; review: Review | null };

export function ReviewForm({ productId, review }: Props) {
  const router = useRouter();
  const toast = useToast();
  const { errors, problem, isBusy, form } = useSubmit(reviewForm, async (values) => {
    await api.writeReview(productId, values);
    toast(review ? 'Your review is changed' : 'Thank you for your review');
    router.refresh();
  });
  return (
    <NamedForm name="review" {...form} className="grid content-start gap-4 rounded-lg bg-surface-low p-5">
      <h3 className="text-heading">{review ? 'Change your review' : 'How was it?'}</h3>
      {problem && <Notice>{problem}</Notice>}
      <StarChoice label="Stars" value={review?.stars} error={errors.stars} errorId="stars-error" />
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
    </NamedForm>
  );
}
