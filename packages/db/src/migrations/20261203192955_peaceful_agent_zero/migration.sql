CREATE TYPE "ingredient_unit" AS ENUM('g', 'ml');--> statement-breakpoint
CREATE TYPE "purchase_status" AS ENUM('draft', 'generated', 'sent', 'confirmed', 'cancelled');--> statement-breakpoint
CREATE SEQUENCE "public"."purchase_folio_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 999999 START WITH 1 CACHE 1;--> statement-breakpoint
CREATE SEQUENCE "public"."purchase_order_folio_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 999999 START WITH 1 CACHE 1;--> statement-breakpoint
CREATE TABLE "ingredient_supplier" (
	"id" text PRIMARY KEY,
	"ingredient_id" text NOT NULL,
	"supplier_id" text NOT NULL,
	"price" numeric(14,6),
	"modified_by" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"archived" timestamp,
	CONSTRAINT "ingredient_supplier_ingredient_supplier_unique" UNIQUE("ingredient_id","supplier_id"),
	CONSTRAINT "ingredient_supplier_price_nonnegative" CHECK ("price" >= 0)
);
--> statement-breakpoint
CREATE TABLE "ingredient" (
	"id" text PRIMARY KEY,
	"name" text NOT NULL,
	"unit" "ingredient_unit" NOT NULL,
	"image_url" text DEFAULT '' NOT NULL,
	"modified_by" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"archived" timestamp
);
--> statement-breakpoint
CREATE TABLE "purchase" (
	"id" text PRIMARY KEY,
	"folio" text DEFAULT 'CG-' || lpad(nextval('purchase_folio_seq')::text, 6, '0') NOT NULL UNIQUE,
	"status" "purchase_status" NOT NULL,
	"notes" text DEFAULT '' NOT NULL,
	"created_by" text NOT NULL,
	"modified_by" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"cancelled_at" timestamp,
	CONSTRAINT "purchase_cancelled_at_matches_status" CHECK (("status" = 'cancelled') = ("cancelled_at" is not null))
);
--> statement-breakpoint
CREATE TABLE "purchase_order" (
	"id" text PRIMARY KEY,
	"folio" text DEFAULT 'OC-' || lpad(nextval('purchase_order_folio_seq')::text, 6, '0') NOT NULL UNIQUE,
	"purchase_id" text NOT NULL,
	"supplier_id" text NOT NULL,
	"supplier_name" text NOT NULL,
	"supplier_rfc" text NOT NULL,
	"cancelled_at" timestamp,
	CONSTRAINT "purchase_order_purchase_supplier_unique" UNIQUE("purchase_id","supplier_id")
);
--> statement-breakpoint
CREATE TABLE "purchase_order_item" (
	"id" text PRIMARY KEY,
	"purchase_order_id" text NOT NULL,
	"offer_id" text NOT NULL,
	"ingredient_name" text NOT NULL,
	"unit" "ingredient_unit" NOT NULL,
	"quantity" numeric(14,3) NOT NULL,
	"unit_price" numeric(14,6),
	CONSTRAINT "purchase_order_item_order_offer_unique" UNIQUE("purchase_order_id","offer_id"),
	CONSTRAINT "purchase_order_item_quantity_positive" CHECK ("quantity" > 0),
	CONSTRAINT "purchase_order_item_price_nonnegative" CHECK ("unit_price" >= 0)
);
--> statement-breakpoint
CREATE INDEX "ingredient_supplier_supplier_id_idx" ON "ingredient_supplier" ("supplier_id");--> statement-breakpoint
CREATE UNIQUE INDEX "ingredient_name_unique" ON "ingredient" (lower("name"));--> statement-breakpoint
CREATE INDEX "purchase_order_supplier_id_idx" ON "purchase_order" ("supplier_id");--> statement-breakpoint
CREATE INDEX "purchase_order_item_offer_id_idx" ON "purchase_order_item" ("offer_id");--> statement-breakpoint
ALTER TABLE "ingredient_supplier" ADD CONSTRAINT "ingredient_supplier_ingredient_id_ingredient_id_fkey" FOREIGN KEY ("ingredient_id") REFERENCES "ingredient"("id");--> statement-breakpoint
ALTER TABLE "ingredient_supplier" ADD CONSTRAINT "ingredient_supplier_supplier_id_supplier_id_fkey" FOREIGN KEY ("supplier_id") REFERENCES "supplier"("id");--> statement-breakpoint
ALTER TABLE "ingredient_supplier" ADD CONSTRAINT "ingredient_supplier_modified_by_user_id_fkey" FOREIGN KEY ("modified_by") REFERENCES "user"("id");--> statement-breakpoint
ALTER TABLE "ingredient" ADD CONSTRAINT "ingredient_modified_by_user_id_fkey" FOREIGN KEY ("modified_by") REFERENCES "user"("id");--> statement-breakpoint
ALTER TABLE "purchase" ADD CONSTRAINT "purchase_created_by_user_id_fkey" FOREIGN KEY ("created_by") REFERENCES "user"("id");--> statement-breakpoint
ALTER TABLE "purchase" ADD CONSTRAINT "purchase_modified_by_user_id_fkey" FOREIGN KEY ("modified_by") REFERENCES "user"("id");--> statement-breakpoint
ALTER TABLE "purchase_order" ADD CONSTRAINT "purchase_order_purchase_id_purchase_id_fkey" FOREIGN KEY ("purchase_id") REFERENCES "purchase"("id");--> statement-breakpoint
ALTER TABLE "purchase_order" ADD CONSTRAINT "purchase_order_supplier_id_supplier_id_fkey" FOREIGN KEY ("supplier_id") REFERENCES "supplier"("id");--> statement-breakpoint
ALTER TABLE "purchase_order_item" ADD CONSTRAINT "purchase_order_item_purchase_order_id_purchase_order_id_fkey" FOREIGN KEY ("purchase_order_id") REFERENCES "purchase_order"("id");--> statement-breakpoint
ALTER TABLE "purchase_order_item" ADD CONSTRAINT "purchase_order_item_offer_id_ingredient_supplier_id_fkey" FOREIGN KEY ("offer_id") REFERENCES "ingredient_supplier"("id");