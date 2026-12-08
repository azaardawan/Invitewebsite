-- Owner, 2026-12-08: English is arranged separately from Arabic, Sorani and Badini (which follow Arabic until changed).
-- Until now one arrangement served every language: English keeps it as its own copy (`<surface>@en[~state]`), so no
-- English invitation or card moves; from here on Arabic changes no longer reach English.
CREATE FUNCTION bahja_english_copy(e jsonb) RETURNS jsonb LANGUAGE plpgsql AS $$
DECLARE
  k text;
  v jsonb;
  nk text;
  res jsonb := e;
BEGIN
  IF e IS NULL OR jsonb_typeof(e) <> 'object' THEN
    RETURN e;
  END IF;
  FOR k, v IN SELECT * FROM jsonb_each(e) LOOP
    IF position('@' in k) = 0 THEN
      nk := CASE WHEN position('~' in k) > 0 THEN regexp_replace(k, '~', '@en~') ELSE k || '@en' END;
      IF NOT (res ? nk) THEN
        res := res || jsonb_build_object(nk, v);
      END IF;
    END IF;
  END LOOP;
  RETURN res;
END $$;
--> statement-breakpoint
UPDATE "theme_versions" SET "asset_edits" = bahja_english_copy("asset_edits") WHERE "asset_edits" <> '{}'::jsonb;
--> statement-breakpoint
UPDATE "extra_cards" SET "asset_edits" = bahja_english_copy("asset_edits") WHERE "asset_edits" <> '{}'::jsonb;
--> statement-breakpoint
DROP FUNCTION bahja_english_copy(jsonb);
