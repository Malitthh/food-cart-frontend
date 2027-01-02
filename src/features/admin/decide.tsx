'use client';

import { useRouter } from 'next/navigation';
import { api } from '@/api/browser';
import { reasonForm } from '@/lib/forms';
import { LENGTHS, lengthHint } from '@/lib/limits';
import { AskButton } from '@/ui/ask-button';
import { Confirm } from '@/ui/confirm';
import { TextArea } from '@/ui/field';
import { useAction } from '@/ui/use-action';

type Props = { id: string; version: number; name: string; isComplete: boolean };

/** Yes, or what is still needed. Both go to the person at once. */
export function Decide({ id, version, name, isComplete }: Props) {
  const { run, isBusy } = useAction();
  const router = useRouter();
  const approve = async () => {
    if (await run(() => api.approveApplication(id, version), `${name} is approved`))
      router.push('/admin/applications');
  };
  return (
    <section data-testid="answer-section" aria-labelledby="answer" className="rounded-lg bg-surface-low p-5">
      <h2 id="answer" className="mb-1 text-heading">
        Your answer
      </h2>
      <p className="mb-4 text-ink-soft">
        {isComplete
          ? 'Check that the names match, and that every document can be read.'
          : 'A document is missing or no longer valid, so you can only send this back.'}
      </p>
      <div className="flex flex-wrap gap-3">
        {isComplete && (
          <Confirm
            testId="approve-application"
            look="filled"
            button="Approve"
            title={`Approve ${name}?`}
            yes="Yes, approve"
            isBusy={isBusy}
            onYes={approve}
          >
            Their account opens at once, and they hear it from us.
          </Confirm>
        )}
        <AskButton
          testId="return-application"
          button="Send back"
          title={`What do we need from ${name}?`}
          schema={reasonForm}
          submit="Send it back"
          send={({ reason }) => api.returnApplication(id, { version, reason })}
          done={`${name} reads what you need`}
        >
          {(errors) => (
            <TextArea
              name="reason"
              label="What should they change?"
              hint={`They read this text. ${lengthHint(LENGTHS.reason)}`}
              error={errors.reason}
            />
          )}
        </AskButton>
      </div>
    </section>
  );
}
