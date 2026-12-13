-- Owner, 2026-12-13: «make that character limit the limit for all paragraphs»: the invitation's paragraph and the letter
-- take at most 350 letters (PARAGRAPH_LIMIT in src/catalog/fields.ts; the seed never changes a stored limit).
UPDATE field_definitions SET max_length = 350, updated_at = now() WHERE key IN ('invitation_message', 'letter');
