'use server';

import { db } from '@/server/db/client';
import { requestContext } from '@/server/auth/request-context';
import { normalizePhone } from '@/lib/phone';
import { finishPhoneCheck, rewardSummary, startPhoneCheck, verifyRewardsProof } from '@/server/referrals/referrals';

/*
 * Rewards without an account (owner, 2026-12-02): the customer proves their phone (a WhatsApp code, or an invitation
 * number from one of their paid orders) and gets a signed proof for 30 minutes, which the order form sends with
 * "use my rewards". Every check is on the server (src/server/referrals/referrals.ts).
 */

export type RewardsView = {
  code: string | null;
  availablePercent: number;
  availableCount: number;
  rewardPercent: number;
  maxPercent: number;
  history: { status: string; rewardPercent: number; at: string; used: boolean }[];
};

/** Step 1: a code on WhatsApp, or ask for an earlier invitation number. */
export async function startRewardsCheck(phoneInput: string, lang: string): Promise<{ method: 'whatsapp' | 'invitationNumber' } | { error: 'invalidPhone' | 'rateLimited' }> {
  const phone = normalizePhone(phoneInput);
  if (!phone) return { error: 'invalidPhone' };
  const ctx = await requestContext();
  return startPhoneCheck(db(), phone, { ipHash: ctx.ipHash, lang });
}

/** Step 2: the answer; right = the proof and what this phone has. */
export async function finishRewardsCheck(phoneInput: string, answer: string): Promise<{ proof: string; rewards: RewardsView } | { error: 'invalidPhone' | 'wrong' | 'rateLimited' }> {
  const phone = normalizePhone(phoneInput);
  if (!phone) return { error: 'invalidPhone' };
  const ctx = await requestContext();
  const r = await finishPhoneCheck(db(), phone, answer, { ipHash: ctx.ipHash });
  if ('error' in r) return r;
  return { proof: r.proof, rewards: await view(phone) };
}

/** What a checked phone has, again (the proof must still be valid). */
export async function rewardsFor(phoneInput: string, proof: string): Promise<RewardsView | null> {
  const phone = normalizePhone(phoneInput);
  if (!phone || !verifyRewardsProof(proof, phone)) return null;
  return view(phone);
}

async function view(phone: string): Promise<RewardsView> {
  const s = await rewardSummary(db(), phone);
  return {
    code: s.code,
    availablePercent: s.availablePercent,
    availableCount: s.availableCount,
    rewardPercent: s.settings.rewardPercent,
    maxPercent: s.settings.maxPercent,
    // The other customers' phones are never shown: only what each referral did.
    history: s.history.map((h) => ({ status: h.status, rewardPercent: h.rewardPercent, at: (h.earnedAt ?? h.createdAt).toISOString(), used: Boolean(h.redeemed) })),
  };
}
