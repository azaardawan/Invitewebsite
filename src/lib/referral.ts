/** The cookie that keeps a friend's referral code from their invitation's link until the visitor orders (30 days). */
export const REFERRAL_COOKIE = 'bahja_ref';

/** A referral code as printed (BAHJA-XXXXX), or null. */
export function referralCodeFrom(input: string): string | null {
  const code = input.normalize('NFKC').replace(/\s+/g, '').toUpperCase();
  return /^BAHJA-[A-Z0-9]{5}$/.test(code) ? code : null;
}
