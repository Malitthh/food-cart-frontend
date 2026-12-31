/**
 * Runs inside the page. Finds what a person at this width could not read or press:
 * a page that scrolls sideways, text that is cut off, and controls that something else covers.
 */
export function layoutFaults(): string[] {
  const nameOf = (element: Element) => {
    const text = (element.getAttribute('aria-label') ?? element.textContent ?? '').trim().slice(0, 40);
    return `<${element.tagName.toLowerCase()}> "${text}"`;
  };
  const isShown = (element: Element) =>
    element.checkVisibility({ opacityProperty: true, visibilityProperty: true }) &&
    element.closest('.sr-only, [aria-hidden="true"], [inert]') === null;
  const faults: string[] = [];

  const { scrollWidth, clientWidth } = document.documentElement;
  if (scrollWidth > clientWidth) faults.push(`the page is ${scrollWidth - clientWidth} px too wide`);

  const texts = document.querySelectorAll('h1, h2, h3, p, a, button, label, th, td, li, dt, dd');
  for (const element of texts) {
    if (!isShown(element)) continue;
    const { overflowX, textOverflow } = getComputedStyle(element);
    const isCut = element.scrollWidth > element.clientWidth + 1 && element.clientWidth > 0;
    if (isCut && (overflowX === 'hidden' || overflowX === 'clip') && textOverflow !== 'ellipsis')
      faults.push(`cut off: ${nameOf(element)}`);
  }

  for (const element of document.querySelectorAll('a[href], button, input, select, textarea')) {
    if (!isShown(element) || element.matches('[type="hidden"], .sr-only, :disabled')) continue;
    element.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' });
    // A link that wraps has a hole in the middle of its box, so its first line counts.
    const box = element.getClientRects()[0];
    if (!box || box.width < 2 || box.height < 2) continue;
    const top = document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2);
    const isReached = top !== null && (element.contains(top) || top.contains(element));
    const isItsLabel = top !== null && element.closest('label')?.contains(top);
    if (!isReached && !isItsLabel)
      faults.push(`covered: ${nameOf(element)} by ${top ? nameOf(top) : 'nothing'}`);
  }
  window.scrollTo(0, 0);
  return faults;
}
