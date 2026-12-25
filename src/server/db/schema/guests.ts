import { check, index, jsonb, pgEnum, pgTable, smallint, text, timestamp, uniqueIndex, uuid } from 'drizzle-orm/pg-core';
import type { SignatureStrokes } from '../../../lib/signature-strokes';
import { sql } from 'drizzle-orm';
import { invitations } from './orders';

export const guestAttendance = pgEnum('guest_attendance', ['ATTENDING', 'NOT_ATTENDING']);
export const guestMessageStatus = pgEnum('guest_message_status', ['VISIBLE', 'HIDDEN']);

/**
 * One guest form (owner decision E): name + attendance, plus a message when the
 * package has `congratulations`. `partySize` is how many people the reply is for (a family that got one link
 * answers once for all of them, 2026-10-28); coming / not coming totals count people. The same guest name from the same device updates
 * its row (a correction); other names on a shared phone add their own rows.
 */
export const guestResponses = pgTable(
  'guest_responses',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    invitationId: uuid('invitation_id')
      .notNull()
      .references(() => invitations.id, { onDelete: 'cascade' }),
    guestName: text('guest_name').notNull(),
    // Null: a newborn's guest who only sent congratulations (no event to attend; owner, 2026-11-28).
    attendance: guestAttendance('attendance'),
    partySize: smallint('party_size').notNull().default(1),
    message: text('message'),
    /** How the guest signed under their message (optional, owner 2026-11-27): drawn again in the keepsake and on the signature board. */
    signature: jsonb('signature').$type<SignatureStrokes>(),
    messageStatus: guestMessageStatus('message_status').notNull().default('VISIBLE'),
    ipHash: text('ip_hash'),
    /** SHA-256 of the per-device cookie plus the normalized guest name; never the raw token. */
    clientTokenHash: text('client_token_hash').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [
    uniqueIndex('guest_responses_invitation_client_idx').on(t.invitationId, t.clientTokenHash),
    index('guest_responses_invitation_created_idx').on(t.invitationId, t.createdAt),
    check('guest_responses_name_length', sql`char_length(${t.guestName}) between 1 and 80`),
    check('guest_responses_party_size', sql`${t.partySize} between 1 and 20`),
    check('guest_responses_message_length', sql`${t.message} is null or char_length(${t.message}) between 1 and 500`),
  ],
);

export const guestAnswerChoice = pgEnum('guest_answer_choice', ['YES', 'NO', 'LATER']);

/**
 * The answers to the question a design lets the customer ask its guest (manifest `asks`, e.g. room 14 of Museum for Two;
 * owner, 2026-12-25). Every answer is a row of its own, with the question as it was asked: someone who walks again and
 * changes their mind adds one, and the customer sees them all on their receipt. No name is asked. Personal data: deleted
 * with the guest replies (housekeeping).
 */
export const guestAnswers = pgTable(
  'guest_answers',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    invitationId: uuid('invitation_id')
      .notNull()
      .references(() => invitations.id, { onDelete: 'cascade' }),
    question: text('question').notNull(),
    answer: guestAnswerChoice('answer').notNull(),
    /** SHA-256 of the per-device cookie; never the raw token. */
    clientTokenHash: text('client_token_hash').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index('guest_answers_invitation_created_idx').on(t.invitationId, t.createdAt), check('guest_answers_question_length', sql`char_length(${t.question}) between 1 and 500`)],
);
