import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { StopList, stopPoints } from '@/features/runs/stop-list';
import { PasswordField } from '@/ui/field';
import { Problem } from '@/ui/problem';
import { makeStop } from '../support/make';

describe('R3 a run that is over tells nothing about the homes', () => {
  const load = makeStop({ kind: 'warehouse', name: 'Brisbane' });
  const home = { name: null, phone: null, line1: null, line2: null, lat: null, lng: null };

  it('shows the suburb and no person', () => {
    render(<StopList stops={[load, makeStop(home)]} />);
    expect(screen.getByText('A home')).toBeInTheDocument();
    expect(screen.getByText('New Farm 4005')).toBeInTheDocument();
  });

  it('puts only places on the map that still have a point', () => {
    expect(stopPoints([load, makeStop(home)]).map(({ name }) => name)).toEqual(['Brisbane']);
  });
});

const refresh = vi.fn();
vi.mock('next/navigation', () => ({ useRouter: () => ({ refresh }) }));

describe('R3 a page that fails keeps the reason to itself', () => {
  const failed = (message: string, digest?: string) => {
    const reset = vi.fn();
    render(<Problem error={Object.assign(new Error(message), { digest })} reset={reset} />);
    return reset;
  };

  it('says what to do, not what broke', async () => {
    const reset = failed('connect ECONNREFUSED 10.0.0.7:5000');
    expect(screen.getByRole('heading')).toHaveTextContent('The shop does not answer');
    expect(document.body).not.toHaveTextContent(/ECONN|10\.0/);
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(reset).toHaveBeenCalledOnce();
  });

  it('asks the server again, because the answer that failed is still in the page', async () => {
    refresh.mockClear();
    failed('Too many requests', 'TOO_MANY_REQUESTS');
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(refresh).toHaveBeenCalledOnce();
  });

  it('asks people to wait after too many requests', () => {
    failed('Too many requests', 'TOO_MANY_REQUESTS');
    expect(screen.getByText(/Wait a minute/)).toBeInTheDocument();
  });
});

describe('R6 a password can be typed without mistakes', () => {
  it('hides the password until somebody wants to read it', async () => {
    render(<PasswordField name="password" label="Password" autoComplete="new-password" />);
    const field = screen.getByLabelText('Password');
    expect(field).toHaveAttribute('type', 'password');
    await userEvent.click(field);
    await userEvent.paste('river stone ladder');
    await userEvent.click(screen.getByRole('button', { name: 'Show password' }));
    expect(field).toHaveAttribute('type', 'text');
    expect(field).toHaveValue('river stone ladder');
  });
});
