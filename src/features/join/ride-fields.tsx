'use client';

import { type ApplicationDetails, RIDES, type Ride } from '@/api/platform-schemas';
import type { FieldErrors } from '@/lib/forms';
import { needsPlate } from '@/lib/join-forms';
import { LENGTHS } from '@/lib/limits';
import { ErrorText, Field } from '@/ui/field';
import { Icon } from '@/ui/icon';
import { useNames } from '@/ui/named-form';
import { RIDE_HELP, RIDE_ICONS, RIDE_NAMES } from './words';

type Props = {
  ride: Ride | null;
  onRide: (ride: Ride) => void;
  details: ApplicationDetails | null;
  errors: FieldErrors;
};

/** How a driver comes. Only somebody with an engine is asked about a vehicle. */
export function RideFields({ ride, onRide, details, errors }: Props) {
  const { id, testId } = useNames('ride');
  return (
    <>
      <fieldset data-testid={testId} aria-describedby={`${id}-error`} className="grid gap-2">
        <legend className="mb-2 font-semibold">How do you get around?</legend>
        {RIDES.map((value) => (
          <label key={value} className="choice">
            <input
              data-testid={`${testId}-input`}
              type="radio"
              name="ride"
              value={value}
              checked={ride === value}
              aria-invalid={errors.ride ? true : undefined}
              onChange={() => onRide(value)}
            />
            <Icon name={RIDE_ICONS[value]} />
            <span>
              <span className="block font-semibold">{RIDE_NAMES[value]}</span>
              <span className="block text-[0.9375rem]">{RIDE_HELP[value]}</span>
            </span>
          </label>
        ))}
        <ErrorText id={`${id}-error`} testId={`${testId}-error`}>
          {errors.ride}
        </ErrorText>
      </fieldset>
      {ride && needsPlate(ride) && (
        <>
          <Field
            name="plate"
            label="Number plate"
            autoCapitalize="characters"
            maxLength={LENGTHS.plate.max}
            defaultValue={details?.plate ?? ''}
            error={errors.plate}
          />
          <div className="field-row">
            <Field
              name="make"
              label="Make"
              hint="Such as Toyota."
              maxLength={LENGTHS.make.max}
              defaultValue={details?.make ?? ''}
              error={errors.make}
            />
            <Field
              name="model"
              label="Model"
              hint="Such as HiAce."
              maxLength={LENGTHS.model.max}
              defaultValue={details?.model ?? ''}
              error={errors.model}
            />
          </div>
        </>
      )}
    </>
  );
}
