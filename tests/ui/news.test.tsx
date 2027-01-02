import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { api } from '@/api/browser';
import { NOTICE_KINDS, type NoticeItem, type NoticeKind } from '@/api/platform-schemas';
import type { Role } from '@/api/schemas';
import { Bell } from '@/features/notices/bell';
import { wordsOf } from '@/features/notices/words';
import { ToastProvider } from '@/ui/toast';

const refresh = vi.fn();
const router = { refresh };
vi.mock('next/navigation', () => ({ useRouter: () => router, usePathname: () => '/' }));
beforeEach(() => vi.restoreAllMocks());

const item = (id: string, kind: NoticeKind, change: Partial<NoticeItem> = {}): NoticeItem => ({
  id,
  kind,
  about: 'o1',
  number: 'FC-1',
  at: '2027-01-02T02:00:00.000Z',
  read: false,
  ...change,
});
const TWO = [item('b', 'order-shipped'), item('a', 'order-accepted', { read: true })];

async function open(items: NoticeItem[], role: Role = 'customer') {
  const unread = items.filter(({ read }) => !read).length;
  const asked = vi.spyOn(api, 'notices').mockResolvedValue({ unread, items });
  render(
    <ToastProvider>
      <Bell role={role} />
    </ToastProvider>,
  );
  await userEvent.click(
    await screen.findByRole('button', { name: unread ? `News, ${unread} unread` : 'News' }),
  );
  return { asked, panel: screen.getByRole('region', { name: 'News' }) };
}

describe('R13 the bell', () => {
  it('leads each person to the page where they can do something', () => {
    const hrefFor = (kind: NoticeKind, role: Role) => wordsOf(item('a', kind), role).href;
    expect(hrefFor('order-new', 'store')).toBe('/store/orders/o1');
    expect(hrefFor('order-delivered', 'customer')).toBe('/orders/o1');
    expect(hrefFor('job-open', 'driver')).toBe('/drive');
    expect(hrefFor('application-sent', 'admin')).toBe('/admin/applications/o1');
    expect(hrefFor('rating-new', 'driver')).toBe('/drive/reviews');
  });

  it('has words for every kind of news, also when the order has no number', () => {
    for (const kind of NOTICE_KINDS)
      expect(wordsOf(item('a', kind, { number: null }), 'customer').title).not.toMatch(/null|undefined/);
  });

  it('marks what was on the screen as read when it closes, and not before', async () => {
    const read = vi.spyOn(api, 'readNotices').mockResolvedValue(null);
    await open(TWO);
    expect(read).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole('button', { name: 'News, 1 unread' }));
    expect(read).toHaveBeenCalledExactlyOnceWith(['b']);
  });

  it('clears one and keeps the others, and the keyboard stays in the list', async () => {
    const clear = vi.spyOn(api, 'clearNotices').mockResolvedValue(null);
    const { asked, panel } = await open(TWO);
    asked.mockResolvedValue({ unread: 0, items: TWO.slice(1) });
    await userEvent.click(within(panel).getByRole('button', { name: 'Clear: Order FC-1 is on its way' }));
    expect(clear).toHaveBeenCalledExactlyOnceWith(['b'], false);
    expect(within(panel).getAllByRole('link')).toHaveLength(1);
    expect(panel).toHaveFocus();
  });

  it('clears all, and what is too old for the list as well', async () => {
    const clear = vi.spyOn(api, 'clearNotices').mockResolvedValue(null);
    const { asked, panel } = await open(TWO);
    asked.mockResolvedValue({ unread: 0, items: [] });
    await userEvent.click(within(panel).getByRole('button', { name: 'Clear all' }));
    expect(clear).toHaveBeenCalledExactlyOnceWith(['b', 'a'], true);
    expect(panel).toHaveTextContent('Nothing new.');
    expect(within(panel).queryByRole('button')).toBeNull();
  });

  it('puts the news back and says so when clearing did not work', async () => {
    vi.spyOn(api, 'clearNotices').mockRejectedValue(new Error('offline'));
    const { panel } = await open(TWO);
    await userEvent.click(within(panel).getByRole('button', { name: 'Clear all' }));
    expect(await screen.findByText('This did not work. Please try again.')).toBeInTheDocument();
    expect(within(panel).getAllByRole('link')).toHaveLength(2);
  });

  it('says something new once, and not what was there before', async () => {
    refresh.mockClear();
    const { asked } = await open([item('a', 'order-accepted', { read: true })]);
    const look = () => act(async () => void document.dispatchEvent(new Event('visibilitychange')));
    await look();
    expect(refresh).not.toHaveBeenCalled();
    const taken = item('b', 'order-taken', { at: '2027-01-02T02:05:00.000Z' });
    asked.mockResolvedValue({ unread: 1, items: [taken] });
    await look();
    await look();
    expect(refresh).toHaveBeenCalledOnce();
  });
});
