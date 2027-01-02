'use client';

import { api } from '@/api/browser';
import type { WatchedWarehouse } from '@/api/schemas';
import { type FieldErrors, PHONE_HINT, warehouseForm } from '@/lib/forms';
import { LENGTHS } from '@/lib/limits';
import { AskButton } from '@/ui/ask-button';
import { Field, Select } from '@/ui/field';

type FieldsProps = { warehouse: WatchedWarehouse; errors: FieldErrors };

function BuildingFields({ warehouse, errors }: FieldsProps) {
  return (
    <>
      <Field
        name="name"
        label="Name"
        maxLength={LENGTHS.name.max}
        defaultValue={warehouse.name}
        error={errors.name}
      />
      <Field
        name="line1"
        label="Street and number"
        maxLength={LENGTHS.street.max}
        defaultValue={warehouse.line1}
        error={errors.line1}
      />
      <Field
        name="phone"
        label="Phone"
        type="tel"
        hint={PHONE_HINT}
        defaultValue={warehouse.phone}
        error={errors.phone}
      />
    </>
  );
}

export function EditWarehouse({ warehouse }: { warehouse: WatchedWarehouse }) {
  return (
    <AskButton
      testId="edit-store"
      small
      button="Edit"
      label={`Edit ${warehouse.name}`}
      title={`Edit ${warehouse.name}`}
      schema={warehouseForm}
      submit="Save"
      send={(values) => api.changeWarehouse(warehouse.id, values)}
      done={({ name }) => `${name} is saved`}
    >
      {(errors) => (
        <>
          <BuildingFields warehouse={warehouse} errors={errors} />
          <Select
            name="active"
            label="Is it open?"
            defaultValue={warehouse.active ? 'yes' : 'no'}
            error={errors.active}
          >
            <option value="yes">Open</option>
            <option value="no">Closed: no new orders start here</option>
          </Select>
        </>
      )}
    </AskButton>
  );
}
