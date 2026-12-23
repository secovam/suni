CREATE TABLE "ingredient_price_history" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "ingredient_price_history_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"ingredient_id" text NOT NULL,
	"offer_id" text,
	"presentation_id" text,
	"price" numeric(16,6),
	"content" numeric(11,3),
	"changed_at" timestamp DEFAULT clock_timestamp() NOT NULL,
	"modified_by" text NOT NULL,
	CONSTRAINT "ingredient_price_history_source" CHECK (("presentation_id" is null and "offer_id" is not null and "content" is null)
        or ("presentation_id" is not null and "content" is not null and "content" > 0 and "price" is not null)),
	CONSTRAINT "ingredient_price_history_nonnegative" CHECK ("price" >= 0)
);
--> statement-breakpoint
ALTER TABLE "ingredient_presentation" ADD COLUMN "offer_id" text;--> statement-breakpoint
DROP INDEX "ingredient_presentation_name_unique";--> statement-breakpoint
CREATE UNIQUE INDEX "ingredient_presentation_name_unique" ON "ingredient_presentation" ("ingredient_id",coalesce("offer_id", ''),lower("name"));--> statement-breakpoint
CREATE INDEX "ingredient_price_history_series_idx" ON "ingredient_price_history" ("ingredient_id","offer_id","presentation_id","id");--> statement-breakpoint
ALTER TABLE "ingredient_presentation" ADD CONSTRAINT "ingredient_presentation_offer_id_ingredient_supplier_id_fkey" FOREIGN KEY ("offer_id") REFERENCES "ingredient_supplier"("id");--> statement-breakpoint
ALTER TABLE "ingredient_presentation" ADD CONSTRAINT "ingredient_presentation_offer_fk" FOREIGN KEY ("offer_id","ingredient_id") REFERENCES "ingredient_supplier"("id","ingredient_id");--> statement-breakpoint
ALTER TABLE "ingredient_price_history" ADD CONSTRAINT "ingredient_price_history_ingredient_id_ingredient_id_fkey" FOREIGN KEY ("ingredient_id") REFERENCES "ingredient"("id");--> statement-breakpoint
ALTER TABLE "ingredient_price_history" ADD CONSTRAINT "ingredient_price_history_offer_id_ingredient_supplier_id_fkey" FOREIGN KEY ("offer_id") REFERENCES "ingredient_supplier"("id");--> statement-breakpoint
ALTER TABLE "ingredient_price_history" ADD CONSTRAINT "ingredient_price_history_MjyAGF7GabWg_fkey" FOREIGN KEY ("presentation_id") REFERENCES "ingredient_presentation"("id");--> statement-breakpoint
ALTER TABLE "ingredient_price_history" ADD CONSTRAINT "ingredient_price_history_modified_by_user_id_fkey" FOREIGN KEY ("modified_by") REFERENCES "user"("id");--> statement-breakpoint
ALTER TABLE "ingredient_price_history" ADD CONSTRAINT "ingredient_price_history_offer_fk" FOREIGN KEY ("offer_id","ingredient_id") REFERENCES "ingredient_supplier"("id","ingredient_id");--> statement-breakpoint
ALTER TABLE "ingredient_price_history" ADD CONSTRAINT "ingredient_price_history_presentation_fk" FOREIGN KEY ("presentation_id","ingredient_id") REFERENCES "ingredient_presentation"("id","ingredient_id");