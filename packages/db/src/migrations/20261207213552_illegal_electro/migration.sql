CREATE TYPE "ingredient_category" AS ENUM('reagent', 'essence', 'colorant', 'jug');--> statement-breakpoint
ALTER TYPE "ingredient_unit" ADD VALUE 'piece';--> statement-breakpoint
ALTER TABLE "ingredient" ADD COLUMN "category" "ingredient_category";--> statement-breakpoint
UPDATE "ingredient" SET "category" = 'reagent' WHERE "category" IS NULL;--> statement-breakpoint
ALTER TABLE "ingredient" ALTER COLUMN "category" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "ingredient_supplier" ALTER COLUMN "price" SET DATA TYPE numeric(16,6) USING "price"::numeric(16,6);--> statement-breakpoint
ALTER TABLE "purchase_order_item" ALTER COLUMN "unit_price" SET DATA TYPE numeric(16,6) USING "unit_price"::numeric(16,6);