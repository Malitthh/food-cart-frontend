'use client';

import { api } from '@/api/browser';
import type { StaffPhoto } from '@/api/schemas';
import { reasonForm } from '@/lib/forms';
import { AskButton } from '@/ui/ask-button';
import { Button } from '@/ui/button';
import { useAction } from '@/ui/use-action';
import { Reason } from './reason';

/** Yes, or no with a reason. A photo that is already on a page can be taken down again. */
export function PhotoReview({ photo: { id, status, farm } }: { photo: StaffPhoto }) {
  const { run, isBusy } = useAction();
  const name = `photo of ${farm.name}`;
  const isShown = status === 'approved';
  return (
    <>
      {status !== 'approved' && (
        <Button
          busy={isBusy}
          aria-label={`Accept ${name}`}
          onClick={() => run(() => api.approvePhoto(id), `The photo is on the page of ${farm.name}`)}
        >
          Accept
        </Button>
      )}
      {status !== 'rejected' && (
        <AskButton
          button={isShown ? 'Take down' : 'Not accept'}
          label={isShown ? `Take down ${name}` : `Do not accept ${name}`}
          title={isShown ? 'Take this photo down?' : 'Do not accept this photo?'}
          schema={reasonForm}
          submit={isShown ? 'Take it down' : 'Not accept'}
          isDanger
          send={({ reason }) => api.rejectPhoto(id, reason)}
          done={`${farm.name} reads why`}
        >
          {(errors) => <Reason label="What is wrong with it?" error={errors.reason} />}
        </AskButton>
      )}
    </>
  );
}
