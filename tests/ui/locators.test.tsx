import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Field, Select } from '@/ui/field';
import { NamedForm } from '@/ui/named-form';
import { SubmitButton } from '@/ui/submit-button';

describe('R14 a form gives its parts their names', () => {
  it('from its own name, and with small letters in every test id', () => {
    render(
      <NamedForm name="plan-run">
        <Field name="driverId" label="Driver" hint="Who drives." error="Choose a driver" />
        <SubmitButton>Plan</SubmitButton>
      </NamedForm>,
    );
    const field = screen.getByTestId('plan-run-driver-id-input');
    expect(field).toBe(screen.getByLabelText('Driver'));
    expect(field).toHaveAttribute('id', 'plan-run-driverId');
    expect(field).toHaveAttribute('name', 'driverId');
    expect(field).toHaveAccessibleDescription('Who drives. Choose a driver');
    expect(screen.getByTestId('plan-run-driver-id-error')).toHaveTextContent('Choose a driver');
    expect(screen.getByTestId('plan-run-form')).toHaveAttribute('id', 'plan-run-form');
    expect(screen.getByTestId('plan-run-submit')).toHaveAttribute('id', 'plan-run-submit');
  });

  it('so that two of the same form share the test ids, and still no id stands on the page twice', () => {
    render(
      <>
        {['store', 'driver'].map((about) => (
          <NamedForm key={about} name="rate" of={about}>
            <Select name="stars" label={`Stars for the ${about}`}>
              <option>5</option>
            </Select>
          </NamedForm>
        ))}
      </>,
    );
    expect(screen.getAllByTestId('rate-stars-input').map(({ id }) => id)).toEqual([
      'rate-store-stars',
      'rate-driver-stars',
    ]);
    expect(screen.getAllByTestId('rate-form').map(({ dataset }) => dataset.id)).toEqual(['store', 'driver']);
  });

  it('and a field without a form goes by its own name', () => {
    render(<Field name="city-search" label="Suburb" />);
    expect(screen.getByLabelText('Suburb')).toHaveAttribute('id', 'city-search');
    expect(screen.getByTestId('city-search-input')).toBeInTheDocument();
  });
});
