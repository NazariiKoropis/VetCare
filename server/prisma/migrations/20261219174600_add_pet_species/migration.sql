-- CreateTable
CREATE TABLE "pet_species" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "pet_species_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "pet_species_code_key" ON "pet_species"("code");

-- CreateIndex
CREATE UNIQUE INDEX "pet_species_name_key" ON "pet_species"("name");

-- Seed 10 base species + fallback 'other'
INSERT INTO "pet_species" ("id", "code", "name")
VALUES
    (gen_random_uuid()::text, 'cat', 'Кіт'),
    (gen_random_uuid()::text, 'dog', 'Собака'),
    (gen_random_uuid()::text, 'rabbit', 'Кролик'),
    (gen_random_uuid()::text, 'bird', 'Птах'),
    (gen_random_uuid()::text, 'hamster', 'Хомʼяк'),
    (gen_random_uuid()::text, 'guinea-pig', 'Морська свинка'),
    (gen_random_uuid()::text, 'ferret', 'Тхір'),
    (gen_random_uuid()::text, 'turtle', 'Черепаха'),
    (gen_random_uuid()::text, 'reptile', 'Рептилія'),
    (gen_random_uuid()::text, 'fish', 'Риба'),
    (gen_random_uuid()::text, 'other', 'Інше')
ON CONFLICT ("code") DO NOTHING;

-- AddForeignKeyColumn (nullable first for backfill)
ALTER TABLE "pets" ADD COLUMN "species_id" TEXT;

-- Backfill species_id from existing pets.species with synonym mapping and fallback to 'other'
UPDATE "pets" AS p
SET "species_id" = ps."id"
FROM "pet_species" AS ps
WHERE ps."code" = CASE LOWER(TRIM(COALESCE(p."species", '')))
    WHEN 'cat' THEN 'cat'
    WHEN 'кіт' THEN 'cat'
    WHEN 'кішка' THEN 'cat'
    WHEN 'dog' THEN 'dog'
    WHEN 'собака' THEN 'dog'
    WHEN 'пес' THEN 'dog'
    WHEN 'rabbit' THEN 'rabbit'
    WHEN 'кролик' THEN 'rabbit'
    WHEN 'bird' THEN 'bird'
    WHEN 'птах' THEN 'bird'
    WHEN 'папуга' THEN 'bird'
    WHEN 'hamster' THEN 'hamster'
    WHEN 'хомʼяк' THEN 'hamster'
    WHEN 'хомяк' THEN 'hamster'
    WHEN 'хом''як' THEN 'hamster'
    WHEN 'guinea-pig' THEN 'guinea-pig'
    WHEN 'guinea pig' THEN 'guinea-pig'
    WHEN 'морська свинка' THEN 'guinea-pig'
    WHEN 'ferret' THEN 'ferret'
    WHEN 'тхір' THEN 'ferret'
    WHEN 'turtle' THEN 'turtle'
    WHEN 'черепаха' THEN 'turtle'
    WHEN 'reptile' THEN 'reptile'
    WHEN 'рептилія' THEN 'reptile'
    WHEN 'ящірка' THEN 'reptile'
    WHEN 'змія' THEN 'reptile'
    WHEN 'fish' THEN 'fish'
    WHEN 'риба' THEN 'fish'
    WHEN 'рибка' THEN 'fish'
    ELSE 'other'
END;

-- Enforce NOT NULL & Foreign Key
ALTER TABLE "pets" ALTER COLUMN "species_id" SET NOT NULL;

ALTER TABLE "pets" ADD CONSTRAINT "pets_species_id_fkey" FOREIGN KEY ("species_id") REFERENCES "pet_species"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- Drop old string column
ALTER TABLE "pets" DROP COLUMN "species";
