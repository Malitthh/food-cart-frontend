'use client';

import { api } from '@/api/browser';
import type { Shelf, Warehouse } from '@/api/schemas';
import { moveStockForm, stockForm } from '@/lib/forms';
import { digitsFor, LENGTHS, NUMBERS, shown } from '@/lib/limits';
import { AskButton } from '@/ui/ask-button';
import { Field, Select } from '@/ui/field';

const nameOf = ({ product, warehouse }: Shelf) => `${product.name} in ${warehouse.name}`;

/** Stock moves by a difference and never to a number: an order may come in while this dialog is open. */
export function StockButton({ shelf }: { shelf: Shelf }) {
  const { product, warehouse, quantity } = shelf;
  return (
    <AskButton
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

type MoveProps = { shelf: Shelf; warehouses: Pick<Warehouse, 'id' | 'name'>[] };

/** Orders goods from another warehouse to this shelf. */
export function MoveStock({ shelf, warehouses }: MoveProps) {
  const { product, warehouse } = shelf;
  return (
    <AskButton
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
          <Select name="fromId" label="From which warehouse?" defaultValue="" error={errors.fromId}>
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
