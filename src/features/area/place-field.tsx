'use client';

import { useState } from 'react';
import { api } from '@/api/browser';
import type { Destination } from '@/api/endpoints';
import type { Place } from '@/api/schemas';
import { Field } from '@/ui/field';
import { useNames } from '@/ui/named-form';
import { useAnswers } from '@/ui/use-answers';
import { useCombobox } from '@/ui/use-combobox';

type Props = {
  /** Warehouses and farms call it `town`, addresses `city`. */
  name: 'city' | 'town';
  label: string;
  hint?: string;
  error?: string;
  value?: Destination;
  onChoose?: (place: Place) => void;
};

const nameOf = ({ city, postalCode }: Destination) => `${city} ${postalCode}`;

/** Only places we know can be chosen, because the way to them costs money. The form gets the two hidden fields. */
export function PlaceField({ name, label, hint, error, value, onChoose }: Props) {
  const [chosen, setChosen] = useState(value);
  const [text, setText] = useState(value ? nameOf(value) : '');
  const isTyping = chosen === undefined || text !== nameOf(chosen);
  const places = useAnswers(isTyping ? text : '', api.places);
  const { id, testId } = useNames(`${name}-list`);
  const list = useCombobox({
    id,
    size: places.length,
    enterTakesFirst: true,
    onChoose: (index) => {
      const place = places[index];
      if (!place) return;
      const next = { city: place.name, postalCode: place.postalCode };
      setChosen(next);
      setText(nameOf(next));
      onChoose?.(place);
    },
  });

  return (
    <div className="relative">
      <Field
        {...list.field}
        name={`${name}-search`}
        label={label}
        hint={hint}
        error={error}
        maxLength={60}
        value={text}
        onChange={(event) => {
          setText(event.target.value);
          list.onType();
        }}
      />
      <input type="hidden" name={name} value={isTyping ? '' : chosen.city} />
      <input type="hidden" name="postalCode" value={isTyping ? '' : chosen.postalCode} />
      <span role="status" className="sr-only">
        {list.isOpen && `${places.length} ${places.length === 1 ? 'place' : 'places'}`}
      </span>
      <div
        {...list.list}
        data-testid={testId}
        role="listbox"
        aria-label="Places"
        className="suggestions top-20 z-20 max-h-64"
      >
        {places.map((place, index) => (
          <div
            key={nameOf({ city: place.name, postalCode: place.postalCode })}
            data-testid="place-option"
            {...list.option(index)}
          >
            <span className="flex-1 font-semibold">{place.name}</span>
            <span className="tabular-nums">{place.postalCode}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
