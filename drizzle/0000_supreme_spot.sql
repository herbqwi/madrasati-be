CREATE TABLE "users" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"citizenship_id" varchar(32) NOT NULL,
	"password_hash" text NOT NULL,
	"role" varchar(32) DEFAULT 'student' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "users_citizenship_id_unique" UNIQUE("citizenship_id")
);
