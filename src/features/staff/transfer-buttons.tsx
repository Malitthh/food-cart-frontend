'use client';

import { api } from '@/api/browser';
import type { Transfer } from '@/api/schemas';
import { countForm, countName } from '@/lib/forms';
import { digitsFor } from '@/lib/limits';
import { AskButton } from '@/ui/ask-button';
import { Button } from '@/ui/button';
import { Confirm } from '@/ui/confirm';
import { Field } from '@/ui/field';
import { useAction } from '@/ui/use-action';

/** Goods become stock only when somebody has counted them. */
function Receive({ transfer }: { transfer: Transfer }) {
  const { id, number, items, from, order } = transfer;
  return (
    <AskButton
      testId="receive-transfer"
      small
      look="filled"
      button="Receive"
      label={`Receive ${number}`}
      title={`${number} from ${from.name}`}
      schema={countForm(items)}
      submit="Put it on the shelf"
      send={(counts) => api.receiveTransfer(id, counts)}
      done={`${number} is received`}
    >
      {(errors) => (
        <>
          <p>
            Count what is really there and correct the numbers.
            {order && ' A customer waits for all of it.'}
          </p>
          {items.map(({ productId, name, unit, quantity }) => (
            <Field
              key={productId}
              name={countName(productId)}
              testId="receive-transfer-count"
              label={`${name}, ${unit}`}
              hint={`${quantity} were sent.`}
              inputMode="numeric"
              maxLength={digitsFor({ min: 0, max: quantity })}
              defaultValue={quantity}
              error={errors[countName(productId)]}
            />
          ))}
        </>
      )}
    </AskButton>
  );
}

export function TransferButtons({ transfer }: { transfer: Transfer }) {
  const { id, number, status, order } = transfer;
  const { run, isBusy } = useAction();
  if (status === 'on-the-way') return <Receive transfer={transfer} />;
  if (status !== 'planned') return null;
  return (
    <>
      {!order && (
        <Confirm
          testId="cancel-transfer"
          look="text"
          button="Cancel"
          label={`Cancel ${number}`}
          title={`Cancel ${number}?`}
          yes="Yes, cancel it"
          small
          isBusy={isBusy}
          onYes={() => run(() => api.cancelTransfer(id), `${number} is cancelled`)}
        >
          The goods go back on the shelf they came from.
        </Confirm>
      )}
      <Button
        data-testid="send-transfer"
        small
        busy={isBusy}
        aria-label={`Send ${number}`}
        onClick={() => run(() => api.sendTransfer(id), `${number} is on the way`)}
      >
        Send
      </Button>
    </>
  );
}
