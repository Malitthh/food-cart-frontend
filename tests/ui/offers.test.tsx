import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { api } from '@/api/browser';
import { ApiError } from '@/api/client';
import type { Order, OwnProduct } from '@/api/schemas';
import * as uploads from '@/api/upload';
import { BasketContents } from '@/features/basket/contents';
import { BasketProvider } from '@/features/basket/provider';
import { basket } from '@/features/basket/store';
import { OfferCard } from '@/features/farm/offer-card';
import { Bill } from '@/features/orders/bill';
import * as cut from '@/features/photos/cut';
import { ProductForm } from '@/features/products/product-form';
import { ReviewButtons } from '@/features/staff/review-buttons';
import { mayDelete } from '@/lib/products';
import { Photo } from '@/ui/photo';
import { ToastProvider } from '@/ui/toast';
import { makeOrder, makeOwnProduct, makeQuote } from '../support/make';

const router = { push: vi.fn(), replace: vi.fn(), refresh: vi.fn() };
vi.mock('next/navigation', () => ({ useRouter: () => router }));
beforeEach(() => {
  vi.restoreAllMocks();
  for (const step of Object.values(router)) step.mockClear();
});

const show = (page: React.ReactNode) => <ToastProvider>{page}</ToastProvider>;
const open = (page: React.ReactNode) => render(show(page));
const field = (name: string | RegExp) => screen.getByLabelText(name);
const press = (name: string | RegExp) => userEvent.click(screen.getByRole('button', { name }));
const answered = {} as never;
const refused = (status: number, message: string) => new ApiError(message, status, { code: 'NO' });

const makeOffer = (version: number, change: Partial<OwnProduct> = {}) =>
  makeOwnProduct({
    name: 'Juicing Carrots',
    unit: '5 kg',
    status: 'offered',
    farmCents: 850,
    bulk: { from: 10, farmCents: 780, priceCents: 860 },
    offer: { by: null, at: '2026-12-30T01:00:00.000Z', version },
    ...change,
  });

describe('R5 a farmer answers what Freshbee asks for', () => {
  it('says yes to exactly the version on the screen', async () => {
    const accept = vi.spyOn(api, 'acceptOffer').mockResolvedValue(answered);
    open(<OfferCard offer={makeOffer(3)} />);
    expect(screen.getByText('You get $8.50.')).toBeInTheDocument();
    await press('Accept Juicing Carrots');
    expect(accept).toHaveBeenCalledExactlyOnceWith('p1', { version: 3 });
    expect(router.refresh).toHaveBeenCalled();
  });

  it.each([
    ['7.80', 'This must be more than you get for each one of many'],
    ['0.49', 'from $0.50 to $1,000.00'],
    ['', 'from $0.50 to $1,000.00'],
  ])('does not send the price "%s"', async (typed, message) => {
    const accept = vi.spyOn(api, 'acceptOffer');
    open(<OfferCard offer={makeOffer(1)} />);
    await press('Accept with another price, Juicing Carrots');
    if (typed) await userEvent.type(field('What you want for one, in dollars'), typed);
    await press('Send my price');
    expect(field('What you want for one, in dollars')).toHaveAccessibleDescription(
      expect.stringContaining(message),
    );
    expect(accept).not.toHaveBeenCalled();
  });

  it('sends another price, and says that Freshbee decides', async () => {
    const accept = vi.spyOn(api, 'acceptOffer').mockResolvedValue(answered);
    open(<OfferCard offer={makeOffer(1)} />);
    await press('Accept with another price, Juicing Carrots');
    await userEvent.type(field('What you want for one, in dollars'), '9.20');
    await press('Send my price');
    expect(accept).toHaveBeenCalledExactlyOnceWith('p1', { version: 1, farmCents: 920 });
    expect(await screen.findByText('Sent. Freshbee looks at your price.')).toBeInTheDocument();
  });

  it('says no only with a reason', async () => {
    const decline = vi.spyOn(api, 'declineOffer').mockResolvedValue(answered);
    open(<OfferCard offer={makeOffer(2)} />);
    await press('Decline Juicing Carrots');
    await press('Decline');
    expect(field('Why not?')).toBeInvalid();
    expect(decline).not.toHaveBeenCalled();
    await userEvent.type(field('Why not?'), 'Not enough carrots this year');
    await press('Decline');
    expect(decline).toHaveBeenCalledExactlyOnceWith('p1', {
      version: 2,
      reason: 'Not enough carrots this year',
    });
  });

  it('answers nothing when the offer changed meanwhile, and shows what is different', async () => {
    const accept = vi
      .spyOn(api, 'acceptOffer')
      .mockRejectedValue(refused(409, 'Freshbee changed this offer.'));
    const { rerender } = open(<OfferCard offer={makeOffer(1)} />);
    await press('Accept Juicing Carrots');
    await waitFor(() => expect(router.refresh).toHaveBeenCalled());
    // The page is drawn again with the new version, as Next.js does it.
    rerender(show(<OfferCard offer={makeOffer(2, { farmCents: 820, bulk: null })} />));
    expect(screen.getByText('You get: $8.20, before: $8.50')).toBeInTheDocument();
    expect(screen.getByText(/^For restaurants: No price for many, before: You get \$7\.80/)).toBeVisible();
    expect(screen.queryByText(/^Pack:/)).toBeNull();
    expect(accept).toHaveBeenCalledOnce();
    accept.mockResolvedValue(answered);
    await press('Accept Juicing Carrots');
    expect(accept).toHaveBeenLastCalledWith('p1', { version: 2 });
  });
});

describe('R5, R10 the admin approves a product together with its photo', () => {
  const waiting = makeOwnProduct({
    status: 'draft',
    newPhoto: { id: 'n1', status: 'draft', rejectionReason: '', createdAt: '2026-12-30T01:00:00.000Z' },
  });
  const spies = () => ({
    photo: vi.spyOn(api, 'approvePhoto').mockResolvedValue(answered),
    product: vi.spyOn(api, 'approveProduct').mockResolvedValue(answered),
  });

  it('says so on the button, and does the photo first', async () => {
    const { photo, product } = spies();
    open(<ReviewButtons product={waiting} />);
    expect(screen.getByText('Approve product and photo')).toBeInTheDocument();
    await press('Approve Navel Orange and its photo');
    expect(photo).toHaveBeenCalledExactlyOnceWith('n1');
    expect(product).toHaveBeenCalledExactlyOnceWith('p1');
    expect(photo.mock.invocationCallOrder[0]).toBeLessThan(product.mock.invocationCallOrder[0] ?? 0);
  });

  it('stops when the photo cannot be approved, and says what still waits', async () => {
    const { photo, product } = spies();
    photo.mockRejectedValue(refused(409, 'It changed.'));
    open(<ReviewButtons product={waiting} />);
    await press('Approve Navel Orange and its photo');
    expect(
      await screen.findByText('The photo is not approved, so the product still waits. It changed.'),
    ).toBeInTheDocument();
    expect(product).not.toHaveBeenCalled();
  });

  it('asks for no photo when it was declined before', async () => {
    const { photo } = spies();
    const again = { ...waiting, newPhoto: waiting.newPhoto && { ...waiting.newPhoto, status: 'rejected' } };
    open(<ReviewButtons product={again as OwnProduct} />);
    await press('Approve Navel Orange');
    expect(photo).not.toHaveBeenCalled();
  });

  it('changes an own offer on its page, and has nothing to approve there', () => {
    open(<ReviewButtons product={makeOffer(1)} />);
    expect(screen.queryByRole('button')).toBeNull();
    expect(screen.getByRole('link', { name: 'Change the offer of Juicing Carrots' })).toHaveAttribute(
      'href',
      '/admin/products/p1',
    );
  });
});

describe('R5 which product can be deleted', () => {
  it.each([
    ['draft', 0, true],
    ['rejected', 0, true],
    ['rejected', 1, false],
    ['approved', 0, false],
    ['offered', 0, false],
    ['declined', 0, false],
  ] as const)('%s with %i on the shelf: %s', (status, stock, isAllowed) =>
    expect(mayDelete({ status, stock })).toBe(isAllowed),
  );
});

describe('R5, R10 one form for a farm and for Freshbee', () => {
  const terms = {
    sharePercent: 20,
    bulkSharePercent: 10,
    storePercent: 10,
    bulkStorePercent: 5,
    bonus: { percent: 0, aboveCents: 0 },
  };
  const farms = [{ id: 'f9', name: 'Creek Bend', town: 'Gatton' }];

  it('asks the chosen farm, and says what the farm gets and customers pay', async () => {
    const offer = vi.spyOn(api, 'offerProduct').mockResolvedValue(makeOffer(1));
    open(<ProductForm terms={terms} foods={[]} farms={farms} />);
    await userEvent.type(field('Name'), 'Dutch Carrots');
    await userEvent.type(field('Description'), 'Small carrots with their green.');
    await userEvent.selectOptions(field('Category'), 'vegetables');
    await userEvent.type(field('Sold as'), '1 bunch');
    await userEvent.type(field('What the farm gets, in dollars'), '2');
    expect(field('What the farm gets, in dollars')).toHaveAccessibleDescription(
      'The farm gets $2.00, customers pay $2.40.',
    );
    await press('Ask the farm');
    expect(field('Which farm do we ask?')).toHaveAccessibleDescription('Choose a farm from the list');
    expect(offer).not.toHaveBeenCalled();
    await userEvent.selectOptions(field('Which farm do we ask?'), 'f9');
    await press('Ask the farm');
    expect(offer).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({ farmId: 'f9', name: 'Dutch Carrots', farmCents: 200, bulk: null }),
    );
    expect(router.push).toHaveBeenCalledWith('/admin/products?view=asked');
  });

  describe('with a photo', () => {
    const plain = makeOwnProduct({ food: null, packAmount: null });
    /** jsdom opens no pictures, so this one says at once how large the file is. */
    const photoOf = (width: number, height: number) => {
      vi.stubGlobal(
        'URL',
        Object.assign(URL, { createObjectURL: () => 'blob:x', revokeObjectURL: () => {} }),
      );
      vi.stubGlobal(
        'Image',
        class {
          naturalWidth = width;
          naturalHeight = height;
          onload = () => {};
          set src(_: string) {
            queueMicrotask(() => this.onload());
          }
        },
      );
    };
    const choose = () =>
      userEvent.upload(field('Add a photo'), new File(['photo'], 'pear.jpg', { type: 'image/jpeg' }));

    it('does not take one that is too small, and says how large it is', async () => {
      photoOf(599, 900);
      open(<ProductForm product={plain} terms={terms} foods={[]} />);
      await choose();
      expect(await screen.findByText(/^This photo is 599 × 900\./)).toBeInTheDocument();
      expect(screen.queryByRole('button', { name: 'Use this photo' })).toBeNull();
    });

    it('cuts the square with the sliders alone, and sends it after the product', async () => {
      photoOf(1600, 1200);
      const square = vi.spyOn(cut, 'cutSquare').mockResolvedValue(new Blob(['cut']));
      const change = vi.spyOn(api, 'changeProduct').mockResolvedValue(answered);
      const send = vi.spyOn(uploads, 'uploadProductPhoto').mockResolvedValue(makeOwnProduct());
      open(<ProductForm product={plain} terms={terms} foods={[]} />);
      await choose();
      fireEvent.change(await screen.findByLabelText('Closer'), { target: { value: '2' } });
      fireEvent.change(field('Left or right'), { target: { value: '1000' } });
      await press('Use this photo');
      expect(square).toHaveBeenCalledExactlyOnceWith(expect.anything(), { x: 1000, y: 300, side: 600 });
      expect(send).not.toHaveBeenCalled();
      await press('Save changes');
      expect(send).toHaveBeenCalledExactlyOnceWith('farm', 'p1', expect.any(Blob));
      expect(change.mock.invocationCallOrder[0]).toBeLessThan(send.mock.invocationCallOrder[0] ?? 0);
    });

    it('makes no second product when only the photo fails', async () => {
      photoOf(1600, 1200);
      vi.spyOn(cut, 'cutSquare').mockResolvedValue(new Blob(['cut']));
      vi.spyOn(api, 'changeProduct').mockResolvedValue(answered);
      vi.spyOn(uploads, 'uploadProductPhoto').mockRejectedValue(refused(400, 'We cannot read this photo.'));
      open(<ProductForm product={plain} terms={terms} foods={[]} />);
      await choose();
      await press('Use this photo');
      await press('Save changes');
      expect(
        await screen.findByText('Everything is saved, only the photo is not. We cannot read this photo.'),
      ).toBeInTheDocument();
      expect(router.replace).toHaveBeenCalledWith('/farm/products/p1');
      expect(router.push).not.toHaveBeenCalled();
    });
  });

  const srcIn = (box: Element) => box.querySelector('img')?.getAttribute('src') ?? '';

  it('shows the picture from the list when a photo does not load', () => {
    const { container } = render(<Photo image="carrot" photoId="x1" sizes="48px" />);
    expect(srcIn(container)).toMatch(/\/api\/v1\/photos\/x1$/);
    fireEvent.error(container.querySelector('img') as HTMLImageElement);
    expect(srcIn(container)).toContain('carrot');
  });

  const [line] = makeOrder().items;
  const ORDER = makeOrder({
    items: [
      { ...line, productId: 'p1', name: 'Own', photoId: 'x1' },
      { ...line, productId: 'p2', name: 'Listed', photoId: null },
    ] as Order['items'],
  });
  const BILL = <Bill order={ORDER} now={new Date('2027-01-01T01:00:00.000Z')} />;
  const BASKET = (
    <BasketProvider area={null} isBusiness={false}>
      <BasketContents />
    </BasketProvider>
  );

  it.each([
    ['the bill of an order', BILL],
    ['the basket', BASKET],
  ])('shows it in %s too, and the picture from the list when there is none or it fails', async (_, page) => {
    basket.empty();
    for (const { productId } of ORDER.items) basket.set(productId, 1, 450);
    const items = ORDER.items.map((item) => ({ ...item, offer: null }));
    vi.spyOn(api, 'quote').mockResolvedValue(makeQuote({ items }));
    render(page);
    const row = (name: string) => screen.getByText(name).closest('li') as HTMLElement;
    await screen.findByText('Own');
    expect(srcIn(row('Own'))).toMatch(/\/api\/v1\/photos\/x1$/);
    expect(srcIn(row('Listed'))).toContain('orange');
    fireEvent.error(row('Own').querySelector('img') as HTMLImageElement);
    expect(srcIn(row('Own'))).toContain('orange');
  });
});
