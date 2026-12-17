CREATE TABLE "profile" (
	"user_id" text PRIMARY KEY NOT NULL,
	"username" text NOT NULL,
	"goal" text,
	"level" text,
	"rest_days" smallint[] DEFAULT '{}' NOT NULL,
	"location" text,
	"session_minutes" smallint,
	"sheet_choice" text,
	"sex" text NOT NULL,
	"birth_date" date NOT NULL,
	"height_cm" smallint NOT NULL,
	"weight_kg" real NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "profile_username_unique" UNIQUE("username")
);
--> statement-breakpoint
ALTER TABLE "profile" ADD CONSTRAINT "profile_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;