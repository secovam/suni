CREATE TYPE "product_unit" AS ENUM('kg', 'L', 'piece');--> statement-breakpoint
CREATE TABLE "product_presentation" (
	"id" text PRIMARY KEY,
	"product_id" text NOT NULL,
	"name" text NOT NULL,
	"content" numeric(11,3) NOT NULL,
	"unit" "product_unit" NOT NULL,
	"image_url" text DEFAULT '' NOT NULL,
	"price" numeric(12,2) NOT NULL,
	"modified_by" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"archived" timestamp,
	CONSTRAINT "product_presentation_content_positive" CHECK ("content" > 0),
	CONSTRAINT "product_presentation_price_nonnegative" CHECK ("price" >= 0)
);
--> statement-breakpoint
CREATE TABLE "product" (
	"id" text PRIMARY KEY,
	"name" text NOT NULL,
	"modified_by" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"archived" timestamp
);
--> statement-breakpoint
CREATE UNIQUE INDEX "product_presentation_name_unique" ON "product_presentation" ("product_id",lower("name"));--> statement-breakpoint
CREATE UNIQUE INDEX "product_name_unique" ON "product" (lower("name"));--> statement-breakpoint
ALTER TABLE "product_presentation" ADD CONSTRAINT "product_presentation_product_id_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "product"("id");--> statement-breakpoint
ALTER TABLE "product_presentation" ADD CONSTRAINT "product_presentation_modified_by_user_id_fkey" FOREIGN KEY ("modified_by") REFERENCES "user"("id");--> statement-breakpoint
ALTER TABLE "product" ADD CONSTRAINT "product_modified_by_user_id_fkey" FOREIGN KEY ("modified_by") REFERENCES "user"("id");