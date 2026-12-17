-- CreateTable
CREATE TABLE "service_categories" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "color" TEXT DEFAULT '#1E3F35',

    CONSTRAINT "service_categories_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "service_categories_name_key" ON "service_categories"("name");

-- Seed service_categories from existing distinct services.category values
INSERT INTO "service_categories" ("id", "name", "color")
SELECT gen_random_uuid()::text, cat."name", '#1E3F35'
FROM (
    SELECT DISTINCT ON (LOWER(TRIM("category"))) TRIM("category") AS "name"
    FROM "services"
    WHERE "category" IS NOT NULL AND TRIM("category") <> ''
    ORDER BY LOWER(TRIM("category")), TRIM("category")
) AS cat;

-- Ensure fallback category exists if any service had empty category
INSERT INTO "service_categories" ("id", "name", "color")
SELECT gen_random_uuid()::text, 'General', '#1E3F35'
WHERE EXISTS (
    SELECT 1 FROM "services" WHERE "category" IS NULL OR TRIM("category") = ''
)
AND NOT EXISTS (
    SELECT 1 FROM "service_categories" WHERE LOWER("name") = 'general'
);

-- AddForeignKeyColumn (nullable first for backfill)
ALTER TABLE "services" ADD COLUMN "category_id" TEXT;

-- Backfill category_id from service_categories
UPDATE "services" AS s
SET "category_id" = sc."id"
FROM "service_categories" AS sc
WHERE LOWER(sc."name") = LOWER(TRIM(COALESCE(NULLIF(TRIM(s."category"), ''), 'General')));

-- Enforce NOT NULL & Foreign Key
ALTER TABLE "services" ALTER COLUMN "category_id" SET NOT NULL;

ALTER TABLE "services" ADD CONSTRAINT "services_category_id_fkey" FOREIGN KEY ("category_id") REFERENCES "service_categories"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- Drop old string column
ALTER TABLE "services" DROP COLUMN "category";
