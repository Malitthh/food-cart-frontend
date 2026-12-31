import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, beforeEach, vi } from 'vitest';

// The styles are not loaded here, so nothing could move anyway. Real movement is checked in the browser.
beforeEach(() => vi.stubGlobal('matchMedia', () => ({ matches: true })));
afterEach(cleanup);
