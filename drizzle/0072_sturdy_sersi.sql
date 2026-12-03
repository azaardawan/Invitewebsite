ALTER TABLE "orders" ADD COLUMN "test_level" text;--> statement-breakpoint
CREATE INDEX "orders_test_idx" ON "orders" USING btree ("test_level") WHERE "orders"."test_level" is not null;--> statement-breakpoint
ALTER TABLE "orders" ADD CONSTRAINT "orders_test_level" CHECK ("orders"."test_level" is null or "orders"."test_level" in ('small', 'medium', 'max'));