ALTER TABLE "invitations" ADD COLUMN "beast_asset_id" uuid;--> statement-breakpoint
ALTER TABLE "invitations" ADD COLUMN "beast_look" jsonb;--> statement-breakpoint
ALTER TABLE "invitations" ADD CONSTRAINT "invitations_beast_asset_id_assets_id_fk" FOREIGN KEY ("beast_asset_id") REFERENCES "public"."assets"("id") ON DELETE set null ON UPDATE no action;