'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { api } from '@/api/browser';
import { VEHICLE_TYPES, type Vehicle } from '@/api/schemas';
import { type FieldErrors, vehicleForm } from '@/lib/forms';
import { Ask } from '@/ui/ask';
import { Button } from '@/ui/button';
import { Confirm } from '@/ui/confirm';
import { Field, Select } from '@/ui/field';
import { useToast } from '@/ui/toast';
import { useAction } from '@/ui/use-action';

const TYPE_NAMES = { bike: 'Bike', van: 'Van', lorry: 'Lorry' };

function VehicleFields({ vehicle, errors }: { vehicle?: Vehicle; errors: FieldErrors }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <Field name="plate" label="Number plate" defaultValue={vehicle?.plate} error={errors.plate} />
      <Select name="type" label="Type" defaultValue={vehicle?.type} error={errors.type}>
        {VEHICLE_TYPES.map((type) => (
          <option key={type} value={type}>
            {TYPE_NAMES[type]}
          </option>
        ))}
      </Select>
      <Field name="make" label="Make" defaultValue={vehicle?.make} error={errors.make} />
      <Field name="model" label="Model" defaultValue={vehicle?.model} error={errors.model} />
    </div>
  );
}

export function AddVehicle() {
  const [isOpen, setOpen] = useState(false);
  const router = useRouter();
  const toast = useToast();
  return (
    <>
      <Button icon="add" onClick={() => setOpen(true)}>
        Add a vehicle
      </Button>
      <Ask
        open={isOpen}
        onClose={() => setOpen(false)}
        title="Add a vehicle"
        schema={vehicleForm}
        submit="Add"
        send={async (values) => {
          await api.addVehicle(values);
          toast(`${values.plate} is added`);
          router.refresh();
        }}
      >
        {(errors) => <VehicleFields errors={errors} />}
      </Ask>
    </>
  );
}

export function VehicleButtons({ vehicle }: { vehicle: Vehicle }) {
  const { id, plate, status } = vehicle;
  const { run, isBusy } = useAction();
  const [isEditing, setEditing] = useState(false);
  const router = useRouter();
  const toast = useToast();
  if (status === 'on-delivery') return <span className="text-ink-soft">Free again after the delivery</span>;

  const other = status === 'free' ? 'off-road' : 'free';
  const words = other === 'free' ? 'Back on the road' : 'Take off the road';
  return (
    <>
      <Button
        look="line"
        small
        busy={isBusy}
        aria-label={`${words}, ${plate}`}
        onClick={() => run(() => api.changeVehicle(id, { status: other }), `${plate} is changed`)}
      >
        {words}
      </Button>
      <Button look="line" small aria-label={`Edit ${plate}`} onClick={() => setEditing(true)}>
        Edit
      </Button>
      <Confirm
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
      <Ask
        open={isEditing}
        onClose={() => setEditing(false)}
        title={`Edit ${plate}`}
        schema={vehicleForm}
        submit="Save"
        send={async (values) => {
          await api.changeVehicle(id, values);
          toast(`${values.plate} is saved`);
          router.refresh();
        }}
      >
        {(errors) => <VehicleFields vehicle={vehicle} errors={errors} />}
      </Ask>
    </>
  );
}
