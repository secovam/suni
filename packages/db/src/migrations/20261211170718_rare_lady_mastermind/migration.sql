ALTER TABLE "customer" ALTER COLUMN "acquisition" SET DATA TYPE text;--> statement-breakpoint
DROP TYPE "acquisition";--> statement-breakpoint
CREATE TYPE "acquisition" AS ENUM('Redes sociales', 'Recomendación', 'Prospección', 'Teléfono', 'Correo', 'Página web', 'Díptico');--> statement-breakpoint
ALTER TABLE "customer" ALTER COLUMN "acquisition" SET DATA TYPE "acquisition" USING "acquisition"::"acquisition";