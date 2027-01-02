'use client';

import { api } from '@/api/browser';
import { VEHICLE_TYPES, type Vehicle, type Warehouse } from '@/api/schemas';
import { type FieldErrors, vehicleForm } from '@/lib/forms';
import { LENGTHS, lengthHint } from '@/lib/limits';
import { AskButton } from '@/ui/ask-button';
import { Button } from '@/ui/button';
import { Confirm } from '@/ui/confirm';
import { Field, Select } from '@/ui/field';
import { useAction } from '@/ui/use-action';

const TYPE_NAMES = { bike: 'Motorbike', van: 'Van', lorry: 'Truck' };

type Warehouses = Pick<Warehouse, 'id' | 'name'>[];
type FieldsProps = { vehicle?: Vehicle; warehouses: Warehouses; errors: FieldErrors };

function VehicleFields({ vehicle, warehouses, errors }: FieldsProps) {
  return (
    <div className="field-row">
      <Select
        name="warehouseId"
        label="Store"
        defaultValue={vehicle?.warehouse?.id}
        error={errors.warehouseId}
      >
        {warehouses.map(({ id, name }) => (
          <option key={id} value={id}>
            {name}
          </option>
        ))}
      </Select>
      <Field
        name="plate"
        label="Number plate"
        hint={lengthHint(LENGTHS.plate)}
        maxLength={LENGTHS.plate.max}
        defaultValue={vehicle?.plate}
        error={errors.plate}
      />
      <Select name="type" label="Type" defaultValue={vehicle?.type} error={errors.type}>
        {VEHICLE_TYPES.map((type) => (
          <option key={type} value={type}>
            {TYPE_NAMES[type]}
          </option>
        ))}
      </Select>
      <Field
        name="make"
        label="Make"
        maxLength={LENGTHS.make.max}
        defaultValue={vehicle?.make}
        error={errors.make}
      />
      <Field
        name="model"
        label="Model"
        maxLength={LENGTHS.model.max}
        defaultValue={vehicle?.model}
        error={errors.model}
      />
    </div>
  );
}

export function AddVehicle({ warehouses }: { warehouses: Warehouses }) {
  return (
    <AskButton
      testId="add-vehicle"
      look="filled"
      icon="add"
      button="Add a vehicle"
      title="Add a vehicle"
      schema={vehicleForm}
      submit="Add"
      send={api.addVehicle}
      done={({ plate }) => `${plate} is added`}
    >
      {(errors) => <VehicleFields warehouses={warehouses} errors={errors} />}
    </AskButton>
  );
}

export function VehicleButtons({ vehicle, warehouses }: { vehicle: Vehicle; warehouses: Warehouses }) {
  const { id, plate, status } = vehicle;
  const { run, isBusy } = useAction();
  if (status === 'on-delivery') return <span className="text-ink-soft">Not during a delivery</span>;

  const other = status === 'free' ? 'off-road' : 'free';
  const words = other === 'free' ? 'Back on the road' : 'Off the road';
  return (
    <>
      <Confirm
        testId="delete-vehicle"
        look="text"
        button="Delete"
        label={`Delete ${plate}`}
        title={`Delete ${plate}?`}
        yes="Yes, delete it"
        small
        isBusy={isBusy}
        onYes={() => run(() => api.deleteVehicle(id), `${plate} is deleted`)}
      >
        It can no longer be chosen for a delivery. Old orders keep its number plate.
      </Confirm>
      <AskButton
        testId="edit-vehicle"
        small
        look="text"
        button="Edit"
        label={`Edit ${plate}`}
        title={`Edit ${plate}`}
        schema={vehicleForm}
        submit="Save"
        send={(values) => api.changeVehicle(id, values)}
        done={(values) => `${values.plate} is saved`}
      >
        {(errors) => <VehicleFields vehicle={vehicle} warehouses={warehouses} errors={errors} />}
      </AskButton>
      <Button
        data-testid="switch-vehicle"
        look="line"
        small
        busy={isBusy}
        aria-label={`${words}, ${plate}`}
        onClick={() => run(() => api.changeVehicle(id, { status: other }), `${plate} is changed`)}
      >
        {words}
      </Button>
    </>
  );
}
