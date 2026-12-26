ALTER TABLE "themes" ADD COLUMN "scene_set" text;--> statement-breakpoint
ALTER TABLE "themes" ADD COLUMN "scene_asset_id" uuid;--> statement-breakpoint
ALTER TABLE "themes" ADD CONSTRAINT "themes_scene_asset_id_assets_id_fk" FOREIGN KEY ("scene_asset_id") REFERENCES "public"."assets"("id") ON DELETE restrict ON UPDATE no action;