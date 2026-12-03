ALTER TABLE "Bien" ADD COLUMN "titreNl" TEXT;
ALTER TABLE "Bien" ADD COLUMN "descriptionNl" TEXT;
ALTER TABLE "Client" ADD COLUMN "facturationManuelle" BOOLEAN NOT NULL DEFAULT false;
