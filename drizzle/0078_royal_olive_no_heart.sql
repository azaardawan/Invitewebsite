-- Owner, 2026-12-11: «delete the heart shape printable card on theme #11» (royal-olive-crest), without a new version
-- (its arrangements stay). Its packages no longer sell the heart card; orders that already chose it keep it.
DELETE FROM package_features
WHERE feature_key = 'card_heart'
  AND package_id IN (SELECT p.id FROM packages p JOIN themes t ON t.id = p.theme_id WHERE t.key = 'royal-olive-crest');
