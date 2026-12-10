ALTER TABLE "purchase_order_item" ADD COLUMN "purchase_id" text;--> statement-breakpoint
ALTER TABLE "purchase_order_item" ADD COLUMN "ingredient_id" text;--> statement-breakpoint
UPDATE "purchase_order_item" AS "item"
SET "purchase_id" = "purchase_order"."purchase_id",
    "ingredient_id" = "ingredient_supplier"."ingredient_id"
FROM "purchase_order", "ingredient_supplier"
WHERE "item"."purchase_order_id" = "purchase_order"."id"
  AND "item"."offer_id" = "ingredient_supplier"."id";--> statement-breakpoint
ALTER TABLE "purchase_order_item" ALTER COLUMN "purchase_id" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "purchase_order_item" ALTER COLUMN "ingredient_id" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "ingredient_supplier" ADD CONSTRAINT "ingredient_supplier_id_ingredient_unique" UNIQUE("id","ingredient_id");--> statement-breakpoint
ALTER TABLE "purchase_order" ADD CONSTRAINT "purchase_order_id_purchase_unique" UNIQUE("id","purchase_id");--> statement-breakpoint
ALTER TABLE "purchase_order_item" ADD CONSTRAINT "purchase_order_item_purchase_ingredient_unique" UNIQUE("purchase_id","ingredient_id");--> statement-breakpoint
ALTER TABLE "purchase_order_item" ADD CONSTRAINT "purchase_order_item_purchase_id_purchase_id_fkey" FOREIGN KEY ("purchase_id") REFERENCES "purchase"("id");--> statement-breakpoint
ALTER TABLE "purchase_order_item" ADD CONSTRAINT "purchase_order_item_order_purchase_fk" FOREIGN KEY ("purchase_order_id","purchase_id") REFERENCES "purchase_order"("id","purchase_id");--> statement-breakpoint
ALTER TABLE "purchase_order_item" ADD CONSTRAINT "purchase_order_item_offer_ingredient_fk" FOREIGN KEY ("offer_id","ingredient_id") REFERENCES "ingredient_supplier"("id","ingredient_id");