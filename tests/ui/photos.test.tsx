import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { api } from '@/api/browser';
import { ApiError } from '@/api/client';
import type { OwnPhoto } from '@/api/schemas';
import * as uploads from '@/api/upload';
import { UserButtons } from '@/features/admin/user-buttons';
import { FarmForm } from '@/features/farm/farm-form';
import { PhotoBoard } from '@/features/farm/photo-board';
import { GalleryPhoto, GalleryProvider } from '@/features/photos/gallery';
import { PhotoReview } from '@/features/staff/photo-review';
import { ToastProvider } from '@/ui/toast';
import { makeOwnPhoto, makeOwnProduct } from '../support/make';

const refresh = vi.fn();
vi.mock('next/navigation', () => ({ useRouter: () => ({ refresh, push: vi.fn() }) }));
beforeEach(() => vi.restoreAllMocks());

const open = (page: React.ReactNode) => render(<ToastProvider>{page}</ToastProvider>);
const press = (name: string | RegExp) => userEvent.click(screen.getByRole('button', { name }));
const jpeg = (name: string) => new File(['photo'], name, { type: 'image/jpeg' });

const FIELD = makeOwnPhoto({ id: 'a', caption: 'The field' });
const BARN = makeOwnPhoto({ id: 'b', caption: 'The barn' });
const WAITS = makeOwnPhoto({ id: 'c', caption: 'The dog', status: 'draft' });

describe('R10 a farmer adds photos', () => {
  const choose = async (...files: File[]) => {
    open(<PhotoBoard first={[]} />);
    // The list of types in the field is only a help, and dropping goes around it.
    await userEvent
      .setup({ applyAccept: false })
      .upload(screen.getByLabelText('Add your first photos'), files);
  };

  it('sends one after the other, and each says that Pipcart looks at it first', async () => {
    const ends: ((photo: OwnPhoto) => void)[] = [];
    const send = vi
      .spyOn(uploads, 'uploadFarmPhoto')
      .mockImplementation(() => new Promise((done) => void ends.push(done)));
    await choose(jpeg('one.jpg'), jpeg('two.jpg'));
    expect(send).toHaveBeenCalledOnce();
    await act(async () => ends[0]?.(makeOwnPhoto({ id: 'n1', status: 'draft', caption: '' })));
    expect(send).toHaveBeenCalledTimes(2);
    const cards = within(screen.getByRole('list', { name: 'Your photos' }));
    expect(cards.getByText('Waiting for Pipcart')).toBeInTheDocument();
  });

  it('shows how far it is', async () => {
    vi.spyOn(uploads, 'uploadFarmPhoto').mockImplementation((_file, onProgress) => {
      onProgress(0.4);
      return new Promise(() => {});
    });
    await choose(jpeg('one.jpg'));
    expect(screen.getByRole('progressbar', { name: 'one.jpg, sent' })).toHaveValue(0.4);
  });

  it('names what is wrong with a file and still sends the others', async () => {
    const send = vi.spyOn(uploads, 'uploadFarmPhoto').mockResolvedValue(WAITS);
    await choose(new File(['x'], 'prices.pdf', { type: 'application/pdf' }), jpeg('two.jpg'));
    expect(screen.getByRole('alert')).toHaveTextContent('Use JPEG, PNG or WebP.');
    expect(send).toHaveBeenCalledOnce();
    expect(send.mock.calls[0]?.[0]).toHaveProperty('name', 'two.jpg');
    expect(screen.queryByRole('button', { name: /^Try again/ })).not.toBeInTheDocument();
  });

  it('tries again when the line was lost', async () => {
    const lost = new ApiError('The shop cannot be reached.', 0, { code: 'UNREACHABLE' });
    const send = vi.spyOn(uploads, 'uploadFarmPhoto').mockRejectedValueOnce(lost).mockResolvedValue(WAITS);
    await choose(jpeg('one.jpg'));
    expect(await screen.findByRole('alert')).toHaveTextContent('The shop cannot be reached.');
    await press('Try again, one.jpg');
    expect(send).toHaveBeenCalledTimes(2);
    expect(await screen.findByDisplayValue('The dog')).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('takes 12, and says so', async () => {
    const eleven = Array.from({ length: 11 }, (_, index) => makeOwnPhoto({ id: `p${index}` }));
    const send = vi.spyOn(uploads, 'uploadFarmPhoto').mockResolvedValue(WAITS);
    open(<PhotoBoard first={eleven} />);
    await userEvent.upload(screen.getByLabelText('Add photos'), [jpeg('12.jpg'), jpeg('13.jpg')]);
    expect(send).toHaveBeenCalledOnce();
    expect(screen.getByText('There is no room for this photo any more.')).toBeInTheDocument();
    expect(screen.getByText(/^You have 12 photos/)).toBeInTheDocument();
    expect(screen.queryByLabelText('Add photos')).not.toBeInTheDocument();
  });
});

describe('R10 a farmer looks after the photos', () => {
  const captions = () =>
    screen.getAllByLabelText(/^Caption/).map((field) => (field as HTMLInputElement).value);

  it('changes the order and the cover with the keyboard', async () => {
    const order = vi.spyOn(api, 'orderPhotos').mockResolvedValue([]);
    open(<PhotoBoard first={[FIELD, BARN, WAITS]} />);
    const later = screen.getByRole('button', { name: 'Move later, The field' });
    later.focus();
    await userEvent.keyboard('{Enter}');
    expect(captions()).toEqual(['The barn', 'The field', 'The dog']);
    expect(screen.getByRole('button', { name: 'Move later, The field' })).toHaveFocus();
    expect(screen.getByText('Photo 1 is number 2 of 3 now')).toBeInTheDocument();
    await press('Make cover, The field');
    await waitFor(() => expect(order.mock.calls).toEqual([[['b', 'a', 'c']], [['a', 'b', 'c']]]));
    // One that nobody has checked yet cannot be the cover.
    expect(screen.queryByRole('button', { name: 'Make cover, The dog' })).not.toBeInTheDocument();
  });

  it('shows the true order again when it could not be saved', async () => {
    vi.spyOn(api, 'orderPhotos').mockRejectedValue(
      new ApiError('Load it again', 400, { code: 'VALIDATION' }),
    );
    vi.spyOn(api, 'ownPhotos').mockResolvedValue([BARN]);
    open(<PhotoBoard first={[FIELD, BARN]} />);
    await press('Move later, The field');
    await waitFor(() => expect(captions()).toEqual(['The barn']));
    expect(screen.getByText('Load it again')).toBeInTheDocument();
  });

  it('saves a caption by itself, once, and a refused photo waits again', async () => {
    const refused = { ...FIELD, status: 'rejected' as const, rejectionReason: 'Say where this is.' };
    const save = vi
      .spyOn(api, 'savePhoto')
      .mockResolvedValue({ ...FIELD, caption: 'Our field', status: 'draft' });
    open(<PhotoBoard first={[refused]} />);
    expect(screen.getByText(/Say where this is\./)).toBeInTheDocument();
    await userEvent.clear(screen.getByLabelText(/^Caption/));
    await userEvent.type(screen.getByLabelText(/^Caption/), 'Our field');
    await userEvent.tab();
    expect(await screen.findByText('Saved')).toBeInTheDocument();
    expect(save).toHaveBeenCalledExactlyOnceWith('a', 'Our field');
    expect(screen.getByText('Waiting for Pipcart')).toBeInTheDocument();
  });

  it.each([
    [120, true],
    [121, false],
  ])('a caption of %i letters', async (length, isSaved) => {
    const save = vi.spyOn(api, 'savePhoto').mockResolvedValue(FIELD);
    open(<PhotoBoard first={[FIELD]} />);
    fireEvent.change(screen.getByLabelText(/^Caption/), { target: { value: 'a'.repeat(length) } });
    fireEvent.blur(screen.getByLabelText(/^Caption/));
    if (isSaved) expect(await screen.findByText('Saved')).toBeInTheDocument();
    else expect(screen.getByLabelText(/^Caption/)).toHaveAccessibleDescription('Use at most 120 characters');
    expect(save).toHaveBeenCalledTimes(isSaved ? 1 : 0);
  });

  it('asks before it deletes', async () => {
    const drop = vi.spyOn(api, 'deletePhoto').mockResolvedValue(null);
    open(<PhotoBoard first={[FIELD, BARN]} />);
    await press('Delete The field');
    expect(drop).not.toHaveBeenCalled();
    await press('Delete it');
    expect(drop).toHaveBeenCalledExactlyOnceWith('a');
    await waitFor(() => expect(captions()).toEqual(['The barn']));
  });
});

describe('R10 a farmer chooses favourites', () => {
  it('takes four, and sends them with the page', async () => {
    const products = [1, 2, 3, 4, 5].map((n) => makeOwnProduct({ id: `p${n}`, name: `Apple ${n}` }));
    const farm = {
      id: 'f1',
      name: 'Hillside Farm',
      town: 'Gatton',
      postalCode: '4343',
      lat: -27,
      lng: 152,
      headline: '',
      story: 'Three generations in the valley.',
      products: 5,
      favouriteIds: ['gone', 'p1', 'p2', 'p3'],
    };
    const save = vi.spyOn(api, 'saveFarm').mockResolvedValue(null);
    open(<FarmForm farm={farm} products={products} />);
    await userEvent.click(screen.getByRole('checkbox', { name: /Apple 4/ }));
    expect(screen.getByText(/4 of 4 chosen/)).toBeInTheDocument();
    expect(screen.getByRole('checkbox', { name: /Apple 5/ })).toBeDisabled();
    await press('Save');
    expect(save.mock.calls[0]?.[0]).toMatchObject({ favouriteIds: ['p1', 'p2', 'p3', 'p4'] });
  });
});

describe('R10 the office checks a photo', () => {
  const photo = { ...WAITS, farm: { id: 'f1', name: 'Hillside Farm', town: 'Gatton' }, product: null };

  it('accepts it with one press', async () => {
    const accept = vi.spyOn(api, 'approvePhoto').mockResolvedValue(null);
    open(<PhotoReview photo={photo} />);
    await press('Accept photo of Hillside Farm');
    expect(accept).toHaveBeenCalledExactlyOnceWith('c');
  });

  it.each([
    ['draft', 'Do not accept photo of Hillside Farm', 'Not accept'],
    ['approved', 'Take down photo of Hillside Farm', 'Take it down'],
  ] as const)('says no to one that is %s only with a reason', async (status, button, yes) => {
    const refuse = vi.spyOn(api, 'rejectPhoto').mockResolvedValue(null);
    open(<PhotoReview photo={{ ...photo, status }} />);
    await press(button);
    const ask = within(screen.getByRole('dialog'));
    await userEvent.click(ask.getByRole('button', { name: yes }));
    expect(refuse).not.toHaveBeenCalled();
    await userEvent.type(ask.getByLabelText('What is wrong with it?'), 'Too dark');
    await userEvent.click(ask.getByRole('button', { name: yes }));
    expect(refuse).toHaveBeenCalledExactlyOnceWith('c', 'Too dark');
  });

  it('the admin reads what leaves the shop with a farmer', async () => {
    const change = vi.spyOn(api, 'changeUser').mockResolvedValue(null);
    open(<UserButtons user={{ id: 'u1', name: 'Ruby', role: 'farmer', active: true }} />);
    await press('Switch off Ruby');
    expect(change).not.toHaveBeenCalled();
    const ask = within(screen.getByRole('dialog'));
    expect(ask.getByText(/its photos and its products leave the shop/)).toBeInTheDocument();
    await userEvent.click(ask.getByRole('button', { name: 'Switch off' }));
    expect(change).toHaveBeenCalledExactlyOnceWith('u1', { active: false });
  });
});

describe('R6 the photos of a farm, large', () => {
  const show = () => {
    const photos = [FIELD, { ...BARN, caption: '' }];
    open(
      <GalleryProvider photos={photos} farm="Hillside Farm">
        <GalleryPhoto index={0} />
        <GalleryPhoto index={1} />
      </GalleryProvider>,
    );
  };

  it('opens the photo that was pressed, and the arrow keys turn the pages', async () => {
    show();
    await press('Photo of Hillside Farm, show it large');
    const large = within(screen.getByRole('dialog', { name: 'Photos of Hillside Farm' }));
    expect(large.getByRole('status')).toHaveTextContent('2 of 2');
    large.getByRole('button', { name: 'Close' }).focus();
    await userEvent.keyboard('{ArrowRight}');
    expect(large.getByRole('status')).toHaveTextContent('2 of 2');
    await userEvent.keyboard('{ArrowLeft}');
    expect(large.getByRole('status')).toHaveTextContent('1 of 2');
    expect(large.getByText('The field')).toBeInTheDocument();
  });

  it('goes to the photo only when the window is open, because nothing scrolls in a closed one', async () => {
    const wasOpen: unknown[] = [];
    vi.spyOn(Element.prototype, 'scrollIntoView').mockImplementation(function (this: Element) {
      wasOpen.push(this.closest('dialog')?.open);
    });
    show();
    await press('Photo of Hillside Farm, show it large');
    expect(wasOpen).toEqual([true]);
  });

  it('"back" closes it like a page', async () => {
    show();
    await press('The field, show it large');
    window.history.back();
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });
});
