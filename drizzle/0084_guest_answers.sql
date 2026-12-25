CREATE TYPE "public"."guest_answer_choice" AS ENUM('YES', 'NO', 'LATER');--> statement-breakpoint
CREATE TABLE "guest_answers" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"invitation_id" uuid NOT NULL,
	"question" text NOT NULL,
	"answer" "guest_answer_choice" NOT NULL,
	"client_token_hash" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "guest_answers_question_length" CHECK (char_length("guest_answers"."question") between 1 and 500)
);
--> statement-breakpoint
ALTER TABLE "guest_answers" ADD CONSTRAINT "guest_answers_invitation_id_invitations_id_fk" FOREIGN KEY ("invitation_id") REFERENCES "public"."invitations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "guest_answers_invitation_created_idx" ON "guest_answers" USING btree ("invitation_id","created_at");