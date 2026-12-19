import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { AppRoot, isValidClerkPublishableKey } from '@/components/AppShell';

describe('AppShell / Clerk missing key safeguard', () => {
  let warnSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
  });

  afterEach(() => {
    warnSpy.mockRestore();
  });

  it('validates Clerk publishable key format and rejects placeholders', () => {
    expect(isValidClerkPublishableKey(undefined)).toBe(false);
    expect(isValidClerkPublishableKey('')).toBe(false);
    expect(isValidClerkPublishableKey('pk_')).toBe(false);
    expect(isValidClerkPublishableKey('pk_test_your_key_here')).toBe(false);
    expect(isValidClerkPublishableKey('pk_live_placeholder')).toBe(false);
    expect(isValidClerkPublishableKey('pk_test_Y2xlcmsuYWltYWtlLmNjJA')).toBe(true);
    expect(isValidClerkPublishableKey('pk_live_Y2xlcmsuYWltYWtlLmNjJA')).toBe(true);
  });

  it('renders graceful fallback instead of crashing when VITE_CLERK_PUBLISHABLE_KEY is missing', () => {
    render(<AppRoot publishableKey={undefined} />);

    expect(screen.getByRole('heading', { name: /服务配置维护中/ })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /访问 Aimake Studio/ })).toHaveAttribute(
      'href',
      'https://aimake.cc'
    );
    expect(warnSpy).toHaveBeenCalledWith(
      'Authentication disabled: Missing or invalid VITE_CLERK_PUBLISHABLE_KEY'
    );
  });

  it('renders graceful fallback for placeholder keys without throwing ClerkProvider error', () => {
    render(<AppRoot publishableKey="pk_test_your_key_here" />);

    expect(screen.getByRole('heading', { name: /服务配置维护中/ })).toBeInTheDocument();
  });
});
