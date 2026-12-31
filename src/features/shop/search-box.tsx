'use client';

import Form from 'next/form';
import { useRouter } from 'next/navigation';
import { type KeyboardEvent, useState } from 'react';
import { toQuery } from '@/api/client';
import type { Product } from '@/api/schemas';
import { cx } from '@/lib/cx';
import { formatMoney } from '@/lib/money';
import { Icon } from '@/ui/icon';
import { Photo } from '@/ui/photo';
import { useSuggestions } from './use-suggestions';

/** There is one search field on a page. The bar of a phone finds it by this id. */
export const SEARCH_FIELD = 'search';
const LIST = 'search-list';
const optionId = (index: number) => `search-option-${index}`;

function Suggestion({ product }: { product: Product }) {
  return (
    <>
      <Photo image={product.image} sizes="48px" className="size-12 rounded-md" />
      <span className="min-w-0 flex-1">
        <span className="block font-semibold">{product.name}</span>
        <span className="block text-[0.875rem] text-ink-soft">
          {product.stock === 0 ? 'Sold out' : product.unit}
        </span>
      </span>
      <span className="font-semibold tabular-nums">{formatMoney(product.priceCents)}</span>
    </>
  );
}

/** Search with suggestions. The focus stays in the field, and the arrow keys walk through the list below it. */
export function SearchBox({ className }: { className?: string }) {
  const router = useRouter();
  const [text, setText] = useState('');
  const [isWanted, setWanted] = useState(false);
  const [active, setActive] = useState(-1);
  const products = useSuggestions(text);
  const isOpen = isWanted && products.length > 0;

  const close = () => {
    setWanted(false);
    setActive(-1);
  };
  const choose = (index: number) => {
    const product = products[index];
    close();
    if (product) setText('');
    router.push(product ? `/products/${product.id}` : `/products${toQuery({ q: text.trim() })}`);
  };

  // One more than the products: the last entry opens the full list.
  const entries = products.length + 1;
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape' && isOpen) {
      event.preventDefault();
      return close();
    }
    if (event.key === 'Enter' && isOpen && active >= 0) {
      event.preventDefault();
      return choose(active);
    }
    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
    if (!step || products.length === 0) return;
    event.preventDefault();
    setWanted(true);
    setActive((now) => (now < 0 && step < 0 ? entries - 1 : (now + step + entries) % entries));
  };

  const option = (index: number) => ({
    id: optionId(index),
    role: 'option',
    'aria-selected': index === active,
    // Keeps the focus in the field, so the list is still there when the click arrives.
    onPointerDown: (event: { preventDefault: () => void }) => event.preventDefault(),
    onClick: () => choose(index),
    className: cx(
      'flex min-h-11 cursor-pointer items-center gap-3 rounded-md px-3 py-1.5',
      index === active ? 'bg-primary-soft text-on-primary-soft' : 'hover:bg-surface-low',
    ),
  });

  return (
    <Form action="/products" role="search" className={cx('relative', className)} onSubmit={close}>
      <label htmlFor={SEARCH_FIELD} className="sr-only">
        Search the shop
      </label>
      <span className="pointer-events-none absolute inset-y-0 left-4 grid place-items-center text-primary">
        <Icon name="search" />
      </span>
      <input
        id={SEARCH_FIELD}
        name="q"
        type="search"
        role="combobox"
        aria-expanded={isOpen}
        aria-controls={LIST}
        aria-autocomplete="list"
        aria-activedescendant={isOpen && active >= 0 ? optionId(active) : undefined}
        autoComplete="off"
        maxLength={60}
        placeholder="Search for food"
        className="control min-h-12 border-transparent bg-field pl-12"
        value={text}
        onChange={(event) => {
          setText(event.target.value);
          setWanted(true);
          setActive(-1);
        }}
        onFocus={() => setWanted(true)}
        onBlur={close}
        onKeyDown={onKeyDown}
      />
      <span role="status" className="sr-only">
        {isOpen && `${products.length} ${products.length === 1 ? 'suggestion' : 'suggestions'}`}
      </span>
      <div
        id={LIST}
        role="listbox"
        aria-label="Suggestions"
        hidden={!isOpen}
        className="absolute inset-x-0 top-full z-50 mt-1.5 max-h-[60dvh] overflow-y-auto rounded-lg border border-line bg-surface p-1.5 text-ink shadow-floating"
      >
        {products.map((product, index) => (
          <div key={product.id} {...option(index)}>
            <Suggestion product={product} />
          </div>
        ))}
        <div {...option(products.length)}>
          <Icon name="search" size={20} />
          <span className="font-semibold">All results for “{text.trim()}”</span>
        </div>
      </div>
    </Form>
  );
}
