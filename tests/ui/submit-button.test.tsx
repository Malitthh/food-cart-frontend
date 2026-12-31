import { render, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { SubmitButton } from '@/ui/submit-button';

describe('R6 the button of a form', () => {
  it('waits while the page still loads, so the browser cannot send the form by itself', () => {
    const page = document.createElement('div');
    page.innerHTML = renderToString(<SubmitButton>Sign in</SubmitButton>);
    expect(page.querySelector('button')?.disabled).toBe(true);
  });

  it('works as soon as the page can answer', () => {
    render(<SubmitButton>Sign in</SubmitButton>);
    expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Sign in' }).disabled).toBe(false);
  });
});
