'use client';

import { api } from '@/api/browser';
import type { Shelf, Warehouse } from '@/api/schemas';
import { plainDay } from '@/lib/dates';
import { moveStockForm, stockForm } from '@/lib/forms';
import { digitsFor, LENGTHS, NUMBERS, shown } from '@/lib/limits';
import { AskButton } from '@/ui/ask-button';
import { Button } from '@/ui/button';
import { Field, Select } from '@/ui/field';
import { useAction } from '@/ui/use-action';

const nameOf = ({ product, warehouse }: Shelf) => `${product.name} in ${warehouse.name}`;

/** Stock moves by a difference and never to a number: an order may come in while this dialog is open. */
export function StockButton({ shelf }: { shelf: Shelf }) {
  const { product, warehouse, quantity } = shelf;
  return (
    <AskButton
      testId="correct-stock"
      small
      look="text"
      button="Correct"
      label={`Correct ${nameOf(shelf)}`}
      title={nameOf(shelf)}
      schema={stockForm}
      submit="Correct the number"
      send={(change) => api.changeStock(product.id, { ...change, warehouseId: warehouse.id })}
      done={`${nameOf(shelf)} is corrected`}
    >
      {(errors) => (
        <>
          <p>
            There are <strong>{quantity}</strong> on the shelf.
          </p>
          <Field
            name="change"
            label="How many more or fewer?"
            hint={`20 adds twenty, -3 takes three away. At most ${shown(NUMBERS.correction.max)} at once.`}
            maxLength={digitsFor(NUMBERS.correction) + 1}
            error={errors.change}
          />
          <Field
            name="reason"
            label="Why?"
            hint="For example: damaged, or counted again."
            maxLength={LENGTHS.reason.max}
            error={errors.reason}
          />
        </>
      )}
    </AskButton>
  );
}

/** One press a day is enough: the farm plans its own trips, and hears about it at once. */
export function AskFarm({ shelf, now }: { shelf: Shelf; now: Date }) {
  const { product, warehouse, quantity, lowStockAt, askedAt } = shelf;
  const { run, isBusy } = useAction();
  const isAskedToday = askedAt !== null && plainDay(new Date(askedAt)) === plainDay(now);
  if (quantity > lowStockAt || isAskedToday) return null;
  return (
    <Button
      data-testid="ask-farm"
      look="text"
      small
      busy={isBusy}
      aria-label={`Ask the farm for more ${product.name}`}
      onClick={() =>
        run(() => api.askFarm(product.id, warehouse.id), `The farm knows that you need ${product.name}`)
      }
    >
      Ask the farm
    </Button>
  );
}

type MoveProps = { shelf: Shelf; warehouses: Pick<Warehouse, 'id' | 'name'>[] };

/** Orders goods from another store to this shelf. */
export function MoveStock({ shelf, warehouses }: MoveProps) {
  const { product, warehouse } = shelf;
  return (
    <AskButton
      testId="move-stock"
      small
      button="Move here"
      label={`Move here, ${nameOf(shelf)}`}
      title={`More ${product.name} for ${warehouse.name}`}
      schema={moveStockForm}
      submit="Plan the transfer"
      send={({ fromId, quantity }) =>
        api.planTransfer({ fromId, toId: warehouse.id, items: [{ productId: product.id, quantity }] })
      }
      done="The transfer is planned. Send it when the truck leaves."
    >
      {(errors) => (
        <>
          <Select name="fromId" label="From which store?" defaultValue="" error={errors.fromId}>
            <option value="">Choose one</option>
            {warehouses
              .filter(({ id }) => id !== warehouse.id)
              .map(({ id, name }) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
          </Select>
          <Field
            name="quantity"
            label="How many?"
            inputMode="numeric"
            hint={`Up to ${shown(NUMBERS.delivery.max)}. They leave the other shelf at once, so nobody can buy them.`}
            maxLength={digitsFor(NUMBERS.delivery)}
            error={errors.quantity}
          />
        </>
      )}
    </AskButton>
  );
}
