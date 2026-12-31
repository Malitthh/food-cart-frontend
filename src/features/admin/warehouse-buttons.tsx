'use client';

import { api } from '@/api/browser';
import type { WatchedWarehouse } from '@/api/schemas';
import { PlaceField } from '@/features/area/place-field';
import { type FieldErrors, newWarehouseForm, PHONE_HINT, warehouseForm } from '@/lib/forms';
import { LENGTHS } from '@/lib/limits';
import { AskButton } from '@/ui/ask-button';
import { Field, Select } from '@/ui/field';

type FieldsProps = { warehouse?: WatchedWarehouse; errors: FieldErrors };

function BuildingFields({ warehouse, errors }: FieldsProps) {
  return (
    <>
      <Field
        name="name"
        label="Name"
        maxLength={LENGTHS.name.max}
        defaultValue={warehouse?.name}
        error={errors.name}
      />
      <Field
        name="line1"
        label="Street and number"
        maxLength={LENGTHS.street.max}
        defaultValue={warehouse?.line1}
        error={errors.line1}
      />
      <Field
        name="phone"
        label="Phone"
        type="tel"
        hint={PHONE_HINT}
        defaultValue={warehouse?.phone}
        error={errors.phone}
      />
    </>
  );
}

export function AddWarehouse() {
  return (
    <AskButton
      look="filled"
      icon="add"
      button="Add a warehouse"
      title="Add a warehouse"
      schema={newWarehouseForm}
      submit="Add"
      send={api.addWarehouse}
      done={({ name }) => `${name} is open. It needs stock now.`}
    >
      {(errors) => (
        <>
          <BuildingFields errors={errors} />
          <PlaceField
            name="town"
            label="Suburb or postcode"
            hint="Customers near it get their food from here."
            error={errors.town ?? errors.postalCode}
          />
        </>
      )}
    </AskButton>
  );
}

export function EditWarehouse({ warehouse }: { warehouse: WatchedWarehouse }) {
  return (
    <AskButton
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
