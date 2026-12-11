CREATE TABLE "ingredient_presentation" (
	"id" text PRIMARY KEY,
	"ingredient_id" text NOT NULL,
	"name" text NOT NULL,
	"content" numeric(11,3) NOT NULL,
	"price" numeric(12,2) NOT NULL,
	"modified_by" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"archived" timestamp,
	CONSTRAINT "ingredient_presentation_content_positive" CHECK ("content" > 0),
	CONSTRAINT "ingredient_presentation_price_nonnegative" CHECK ("price" >= 0)
);
--> statement-breakpoint
ALTER TABLE "purchase_order_item" DROP CONSTRAINT "purchase_order_item_order_offer_unique";--> statement-breakpoint
ALTER TABLE "purchase_order_item" ADD COLUMN "presentation_id" text;--> statement-breakpoint
ALTER TABLE "purchase_order_item" ADD COLUMN "presentation_label" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "purchase_order_item" ADD CONSTRAINT "purchase_order_item_presentation_unique" UNIQUE("purchase_order_id","offer_id","presentation_id");--> statement-breakpoint
CREATE UNIQUE INDEX "ingredient_presentation_name_unique" ON "ingredient_presentation" ("ingredient_id",lower("name"));--> statement-breakpoint
CREATE UNIQUE INDEX "purchase_order_item_base_unique" ON "purchase_order_item" ("purchase_order_id","offer_id") WHERE "presentation_id" is null;--> statement-breakpoint
CREATE INDEX "purchase_order_item_presentation_idx" ON "purchase_order_item" ("presentation_id");--> statement-breakpoint
ALTER TABLE "ingredient_presentation" ADD CONSTRAINT "ingredient_presentation_ingredient_id_ingredient_id_fkey" FOREIGN KEY ("ingredient_id") REFERENCES "ingredient"("id");--> statement-breakpoint
ALTER TABLE "ingredient_presentation" ADD CONSTRAINT "ingredient_presentation_modified_by_user_id_fkey" FOREIGN KEY ("modified_by") REFERENCES "user"("id");--> statement-breakpoint
ALTER TABLE "purchase_order_item" ADD CONSTRAINT "purchase_order_item_j2iq7hGP0gC0_fkey" FOREIGN KEY ("presentation_id") REFERENCES "ingredient_presentation"("id");