CREATE TYPE "public"."reward_redemption_status" AS ENUM('PENDING', 'USED', 'RELEASED');--> statement-breakpoint
CREATE TYPE "public"."referral_status" AS ENUM('PENDING', 'EARNED', 'VOID', 'REVOKED');--> statement-breakpoint
CREATE TABLE "phone_checks" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"phone_e164" text NOT NULL,
	"code_hash" text NOT NULL,
	"attempts" integer DEFAULT 0 NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"verified_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "referral_codes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"code" text NOT NULL,
	"phone_e164" text NOT NULL,
	"order_id" uuid NOT NULL,
	"stopped_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "referral_codes_code_unique" UNIQUE("code"),
	CONSTRAINT "referral_codes_phone_e164_unique" UNIQUE("phone_e164")
);
--> statement-breakpoint
CREATE TABLE "referrals" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"code_id" uuid NOT NULL,
	"order_id" uuid NOT NULL,
	"referrer_phone" text NOT NULL,
	"referred_phone" text NOT NULL,
	"status" "referral_status" DEFAULT 'PENDING' NOT NULL,
	"guest_percent" integer NOT NULL,
	"reward_percent" integer NOT NULL,
	"reason" text,
	"earned_at" timestamp with time zone,
	"ended_at" timestamp with time zone,
	"redeemed_order_id" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "referrals_order_id_unique" UNIQUE("order_id"),
	CONSTRAINT "referrals_not_self" CHECK ("referrals"."referrer_phone" <> "referrals"."referred_phone"),
	CONSTRAINT "referrals_percents" CHECK ("referrals"."guest_percent" between 1 and 100 and "referrals"."reward_percent" between 1 and 100)
);
--> statement-breakpoint
CREATE TABLE "reward_redemptions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"order_id" uuid NOT NULL,
	"phone_e164" text NOT NULL,
	"percent" integer NOT NULL,
	"referral_count" integer NOT NULL,
	"status" "reward_redemption_status" DEFAULT 'PENDING' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"ended_at" timestamp with time zone,
	CONSTRAINT "reward_redemptions_order_id_unique" UNIQUE("order_id"),
	CONSTRAINT "reward_redemptions_percent" CHECK ("reward_redemptions"."percent" between 1 and 100)
);
--> statement-breakpoint
ALTER TABLE "referral_codes" ADD CONSTRAINT "referral_codes_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "public"."orders"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "referrals" ADD CONSTRAINT "referrals_code_id_referral_codes_id_fk" FOREIGN KEY ("code_id") REFERENCES "public"."referral_codes"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "referrals" ADD CONSTRAINT "referrals_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "public"."orders"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "referrals" ADD CONSTRAINT "referrals_redeemed_order_id_orders_id_fk" FOREIGN KEY ("redeemed_order_id") REFERENCES "public"."orders"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reward_redemptions" ADD CONSTRAINT "reward_redemptions_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "public"."orders"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "phone_checks_phone_idx" ON "phone_checks" USING btree ("phone_e164","created_at");--> statement-breakpoint
CREATE INDEX "referral_codes_order_idx" ON "referral_codes" USING btree ("order_id");--> statement-breakpoint
CREATE INDEX "referrals_code_idx" ON "referrals" USING btree ("code_id");--> statement-breakpoint
CREATE INDEX "referrals_referrer_idx" ON "referrals" USING btree ("referrer_phone","status");--> statement-breakpoint
CREATE INDEX "referrals_redeemed_idx" ON "referrals" USING btree ("redeemed_order_id");--> statement-breakpoint
CREATE UNIQUE INDEX "referrals_one_per_referred_phone" ON "referrals" USING btree ("referred_phone") WHERE "referrals"."status" in ('PENDING', 'EARNED');--> statement-breakpoint
CREATE INDEX "reward_redemptions_phone_idx" ON "reward_redemptions" USING btree ("phone_e164");