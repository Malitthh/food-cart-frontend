import type { Destination } from '@/api/endpoints';
import type { User } from '@/api/schemas';
import type { Area } from '@/features/area/place';
import { PlaceField } from '@/features/area/place-field';
import type { FieldErrors } from '@/lib/forms';
import { Field } from '@/ui/field';

type Props = {
  customer: Pick<User, 'name' | 'phone' | 'address'>;
  area?: Area | null;
  errors: FieldErrors;
  /** Another suburb can mean another warehouse, so the caller asks for the price again. */
  onPlace?: (to: Destination) => void;
};

export function AddressFields({ customer, area, errors, onPlace }: Props) {
  const known = customer.address;
  return (
    <section aria-labelledby="where" className="grid content-start gap-5">
      <h2 id="where" className="text-heading">
        Where do we deliver?
      </h2>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field
          name="name"
          label="Name"
          autoComplete="name"
          defaultValue={known?.name ?? customer.name}
          error={errors.name}
        />
        <Field
          name="phone"
          label="Mobile"
          type="tel"
          autoComplete="tel"
          hint="For the driver, if nobody opens the door."
          defaultValue={known?.phone ?? customer.phone}
          error={errors.phone}
        />
        <Field
          name="line1"
          label="Street and number"
          autoComplete="address-line1"
          defaultValue={known?.line1}
          error={errors.line1}
        />
        <Field
          name="line2"
          label="Unit or floor"
          optional
          autoComplete="address-line2"
          defaultValue={known?.line2}
          error={errors.line2}
        />
      </div>
      <PlaceField
        name="city"
        label="Suburb or postcode"
        value={known ?? area?.to}
        error={errors.city ?? errors.postalCode}
        onChoose={({ name, postalCode }) => onPlace?.({ city: name, postalCode })}
      />
    </section>
  );
}
