import { fireEvent, render } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { arrive } from '@/features/account/sign-forms';
import { FIRST_PAINT_SCRIPT } from '@/features/layout/first-paint';
import { Logo } from '@/ui/logo';

vi.mock('@/api/browser', () => ({ api: { me: async () => ({ role: 'customer', approved: true }) } }));

const page = document.documentElement;
/** What a browser does before it paints a page. */
const openPage = () => {
  delete page.dataset.arrival;
  new Function(FIRST_PAINT_SCRIPT)();
  return 'arrival' in page.dataset;
};
/** React listens to the old name of this event here, because jsdom does not know animations. */
const end = (element: Element, animationName: string) =>
  fireEvent(element, Object.assign(new Event('webkitAnimationEnd', { bubbles: true }), { animationName }));

describe('R6 the wings of the logo greet, and then leave people alone', () => {
  const logo = () => render(<Logo />).container.querySelector('svg') as SVGElement;
  afterEach(() => {
    sessionStorage.clear();
    delete page.dataset.arrival;
    vi.unstubAllGlobals();
  });

  it('fly in on the first page, and not on the next one', () => {
    expect([openPage(), openPage(), openPage()]).toEqual([true, false, false]);
  });

  it('fly in once more after somebody has signed in', async () => {
    openPage();
    const replace = vi.fn();
    vi.stubGlobal('location', { replace, reload: vi.fn() });
    await arrive(undefined);
    expect(replace).toHaveBeenCalledWith('/');
    expect([openPage(), openPage()]).toEqual([true, false]);
  });

  it('take off when somebody points at them, and land again when the mouse leaves', () => {
    const svg = logo();
    fireEvent.pointerEnter(svg);
    fireEvent.pointerLeave(svg);
    end(svg.querySelector('.bee-wing') as Element, 'settle');
    expect(svg).toHaveAttribute('data-bounce');
    end(svg.querySelector('.bee') as Element, 'hover');
    expect(svg).not.toHaveAttribute('data-bounce');
  });

  it('do not take off while they are still flying in', () => {
    openPage();
    const svg = logo();
    fireEvent.pointerEnter(svg);
    expect(svg).not.toHaveAttribute('data-bounce');
  });
});
