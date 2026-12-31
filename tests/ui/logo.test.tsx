import { fireEvent, render } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { arrive } from '@/features/account/sign-forms';
import { FIRST_PAINT_SCRIPT } from '@/features/layout/first-paint';
import { Logo } from '@/ui/logo';

vi.mock('@/api/browser', () => ({ api: { me: async () => ({ role: 'customer' }) } }));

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

describe('R6 the bee of the logo greets, and then leaves people alone', () => {
  const logo = () => render(<Logo />).container.querySelector('svg') as SVGElement;
  afterEach(() => {
    sessionStorage.clear();
    delete page.dataset.arrival;
    vi.unstubAllGlobals();
  });

  it('flies in on the first page, and not on the next one', () => {
    expect([openPage(), openPage(), openPage()]).toEqual([true, false, false]);
  });

  it('flies in once more after somebody has signed in', async () => {
    openPage();
    const replace = vi.fn();
    vi.stubGlobal('location', { replace, reload: vi.fn() });
    await arrive(undefined);
    expect(replace).toHaveBeenCalledWith('/');
    expect([openPage(), openPage()]).toEqual([true, false]);
  });

  it('flies a round when somebody points at her, and finishes it when the mouse leaves', () => {
    const svg = logo();
    fireEvent.pointerEnter(svg);
    fireEvent.pointerLeave(svg);
    end(svg.querySelector('.bee-eye') as Element, 'bee-blink');
    expect(svg).toHaveAttribute('data-flight');
    end(svg.querySelector('.bee') as Element, 'bee-round');
    expect(svg).not.toHaveAttribute('data-flight');
  });

  it('does not start a round while she is still flying in', () => {
    openPage();
    const svg = logo();
    fireEvent.pointerEnter(svg);
    expect(svg).not.toHaveAttribute('data-flight');
  });
});
