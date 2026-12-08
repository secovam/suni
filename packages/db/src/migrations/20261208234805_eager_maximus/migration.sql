ALTER TABLE "purchase_order_item" ADD COLUMN "purchase_id" text NOT NULL;--> statement-breakpoint
ALTER TABLE "purchase_order_item" ADD COLUMN "ingredient_id" text NOT NULL;--> statement-breakpoint
ALTER TABLE "ingredient_supplier" ADD CONSTRAINT "ingredient_supplier_id_ingredient_unique" UNIQUE("id","ingredient_id");--> statement-breakpoint
ALTER TABLE "purchase_order" ADD CONSTRAINT "purchase_order_id_purchase_unique" UNIQUE("id","purchase_id");--> statement-breakpoint
ALTER TABLE "purchase_order_item" ADD CONSTRAINT "purchase_order_item_purchase_ingredient_unique" UNIQUE("purchase_id","ingredient_id");--> statement-breakpoint
ALTER TABLE "purchase_order_item" ADD CONSTRAINT "purchase_order_item_purchase_id_purchase_id_fkey" FOREIGN KEY ("purchase_id") REFERENCES "purchase"("id");--> statement-breakpoint
ALTER TABLE "purchase_order_item" ADD CONSTRAINT "purchase_order_item_order_purchase_fk" FOREIGN KEY ("purchase_order_id","purchase_id") REFERENCES "purchase_order"("id","purchase_id");--> statement-breakpoint
ALTER TABLE "purchase_order_item" ADD CONSTRAINT "purchase_order_item_offer_ingredient_fk" FOREIGN KEY ("offer_id","ingredient_id") REFERENCES "ingredient_supplier"("id","ingredient_id");