import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, beforeEach, vi } from 'vitest';

// The styles are not loaded here, so nothing could move anyway. Real movement is checked in the browser.
beforeEach(() => vi.stubGlobal('matchMedia', () => ({ matches: true })));
// jsdom draws nothing, so there is nothing to scroll.
Element.prototype.scrollIntoView = () => {};
// jsdom has no dialogs that cover the page yet.
HTMLDialogElement.prototype.showModal = function () {
  this.open = true;
};
HTMLDialogElement.prototype.close = function () {
  this.open = false;
  this.dispatchEvent(new Event('close'));
};
afterEach(cleanup);
