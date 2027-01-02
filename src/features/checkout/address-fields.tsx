import type { Destination } from '@/api/endpoints';
import type { User } from '@/api/schemas';
import type { Area } from '@/features/area/place';
import { PlaceField } from '@/features/area/place-field';
import { type FieldErrors, PHONE_HINT } from '@/lib/forms';
import { LENGTHS } from '@/lib/limits';
import { Field } from '@/ui/field';

type Props = {
  customer: Pick<User, 'name' | 'phone' | 'address'>;
  area?: Area | null;
  errors: FieldErrors;
  /** Another suburb can mean another store, so the caller asks for the price again. */
  onPlace?: (to: Destination) => void;
};

export function AddressFields({ customer, area, errors, onPlace }: Props) {
  const known = customer.address;
  return (
    <section data-testid="where-section" aria-labelledby="where" className="grid content-start gap-5">
      <div>
        <h2 id="where" className="text-heading">
          Where do we deliver?
        </h2>
        <p className="mt-1 text-ink-soft">The driver calls your mobile if nobody opens the door.</p>
      </div>
      <div className="field-row">
        <Field
          name="name"
          label="Name"
          autoComplete="name"
          maxLength={LENGTHS.name.max}
          defaultValue={known?.name ?? customer.name}
          error={errors.name}
        />
        <Field
          name="phone"
          label="Mobile"
          type="tel"
          hint={PHONE_HINT}
          autoComplete="tel"
          defaultValue={known?.phone ?? customer.phone}
          error={errors.phone}
        />
        <Field
          name="line1"
          label="Street and number"
          autoComplete="address-line1"
          maxLength={LENGTHS.street.max}
          defaultValue={known?.line1}
          error={errors.line1}
        />
        <Field
          name="line2"
          label="Unit or floor"
          optional
          autoComplete="address-line2"
          maxLength={LENGTHS.streetMore.max}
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
