ALTER TABLE "invitations" ADD COLUMN "statue_asset_id" uuid;--> statement-breakpoint
ALTER TABLE "invitations" ADD COLUMN "statue_look" jsonb;--> statement-breakpoint
ALTER TABLE "invitations" ADD CONSTRAINT "invitations_statue_asset_id_assets_id_fk" FOREIGN KEY ("statue_asset_id") REFERENCES "public"."assets"("id") ON DELETE set null ON UPDATE no action;