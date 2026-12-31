import { describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));
const { customerViewValue, parseCustomerView, CUSTOMER_VIEW_HOURS } = await import('@/server/storefront/customer-view');

const theme = '11111111-1111-4111-8111-111111111111';
const admin = '22222222-2222-4222-8222-222222222222';

describe('customer view cookie (owner, 2026-12-26)', () => {
  it('holds while its signature and time hold', () => {
    const now = Date.now();
    const value = customerViewValue(theme, admin, now + 3600_000);
    expect(parseCustomerView(value, now)).toEqual({ themeId: theme, adminId: admin });
    // Expired, or longer than the view lasts.
    expect(parseCustomerView(value, now + 2 * 3600_000)).toBeNull();
    expect(parseCustomerView(customerViewValue(theme, admin, now + (CUSTOMER_VIEW_HOURS + 1) * 3600_000), now)).toBeNull();
  });

  it('refuses a changed design, admin or signature', () => {
    const now = Date.now();
    const [, a, e, sig] = customerViewValue(theme, admin, now + 3600_000).split('.');
    expect(parseCustomerView(`33333333-3333-4333-8333-333333333333.${a}.${e}.${sig}`, now)).toBeNull();
    expect(parseCustomerView(`${theme}.33333333-3333-4333-8333-333333333333.${e}.${sig}`, now)).toBeNull();
    // Always another letter: one signature in 64 begins with «x» itself.
    const other = sig![0] === 'x' ? 'y' : 'x';
    expect(parseCustomerView(`${theme}.${a}.${e}.${other}${sig!.slice(1)}`, now)).toBeNull();
    expect(parseCustomerView('', now)).toBeNull();
    expect(parseCustomerView(undefined, now)).toBeNull();
  });
});
