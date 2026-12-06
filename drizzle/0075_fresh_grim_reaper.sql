CREATE TYPE "public"."extra_card_status" AS ENUM('ACTIVE', 'HIDDEN');--> statement-breakpoint
CREATE TABLE "extra_cards" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"number" integer GENERATED ALWAYS AS IDENTITY (sequence name "extra_cards_number_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"name" jsonb NOT NULL,
	"front" jsonb,
	"back" jsonb,
	"price_iqd" integer NOT NULL,
	"status" "extra_card_status" DEFAULT 'HIDDEN' NOT NULL,
	"paragraphs" jsonb DEFAULT '{"replace":false,"list":{}}'::jsonb NOT NULL,
	"asset_edits" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "extra_cards_number_unique" UNIQUE("number")
);
--> statement-breakpoint
ALTER TABLE "invitations" ADD COLUMN "extra_card" jsonb;