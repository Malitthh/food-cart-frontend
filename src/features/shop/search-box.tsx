'use client';

import Form from 'next/form';
import { useRouter } from 'next/navigation';
import { useCallback, useState } from 'react';
import { api } from '@/api/browser';
import { toQuery } from '@/api/client';
import type { Product } from '@/api/schemas';
import { cx } from '@/lib/cx';
import { formatMoney } from '@/lib/money';
import { Icon } from '@/ui/icon';
import { Photo } from '@/ui/photo';
import { useAnswers } from '@/ui/use-answers';
import { useCombobox } from '@/ui/use-combobox';

/** There is one search field on a page. The bar of a phone finds it by this id. */
export const SEARCH_FIELD = 'search';

function Suggestion({ product }: { product: Product }) {
  return (
    <>
      <Photo
        image={product.image}
        photoId={product.photoId}
        category={product.category}
        sizes="48px"
        className="size-12 rounded-md"
      />
      <span className="min-w-0 flex-1">
        <span className="block font-semibold">{product.name}</span>
        <span className="block text-[0.875rem] text-ink-soft">
          {(product.here ?? product.stock) === 0 ? 'Not here today' : product.unit}
        </span>
      </span>
      <span className="font-semibold tabular-nums">{formatMoney(product.priceCents)}</span>
    </>
  );
}

const MOST = 5;

/** Search with suggestions from the shelf of the visitor's own store. The last entry opens the full list. */
export function SearchBox({ shelf, className }: { shelf: string | undefined; className?: string }) {
  const router = useRouter();
  const [text, setText] = useState('');
  const ask = useCallback(
    (q: string) => api.products({ q, pageSize: MOST, at: shelf }).then((page) => page.data),
    [shelf],
  );
  const products = useAnswers(text, ask);
  const list = useCombobox({
    id: 'search-list',
    size: products.length && products.length + 1,
    onChoose: (index) => {
      const product = products[index];
      if (product) setText('');
      router.push(product ? `/products/${product.id}` : `/products${toQuery({ q: text.trim() })}`);
    },
  });

  return (
    <Form
      data-testid="search-form"
      id="search-form"
      action="/products"
      role="search"
      className={cx('relative', className)}
      onSubmit={list.close}
    >
      <label htmlFor={SEARCH_FIELD} className="sr-only">
        Search the shop
      </label>
      <span className="pointer-events-none absolute inset-y-0 left-4 grid place-items-center text-primary">
        <Icon name="search" />
      </span>
      <input
        data-testid="search-input"
        {...list.field}
        id={SEARCH_FIELD}
        name="q"
        type="search"
        maxLength={60}
        placeholder="Search for food"
        className="control min-h-12 border-transparent bg-field pl-12"
        value={text}
        onChange={(event) => {
          setText(event.target.value);
          list.onType();
        }}
      />
      <span role="status" className="sr-only">
        {list.isOpen && `${products.length} ${products.length === 1 ? 'suggestion' : 'suggestions'}`}
      </span>
      <div
        {...list.list}
        data-testid="search-list"
        role="listbox"
        aria-label="Suggestions"
        className="suggestions top-full z-50 mt-1.5 max-h-[60dvh]"
      >
        {products.map((product, index) => (
          <div key={product.id} data-testid="search-suggestion" data-id={product.id} {...list.option(index)}>
            <Suggestion product={product} />
          </div>
        ))}
        <div data-testid="search-all" {...list.option(products.length)}>
          <Icon name="search" size={20} />
          <span className="font-semibold">All results for “{text.trim()}”</span>
        </div>
      </div>
    </Form>
  );
}
