-- Clear legacy weekly template schedules before switching to specific calendar dates
DELETE FROM "schedules";

-- DropIndex
DROP INDEX "schedules_vetId_dayOfWeek_key";

-- AlterTable
ALTER TABLE "schedules" DROP COLUMN "dayOfWeek",
ADD COLUMN     "date" DATE NOT NULL;

-- DropEnum
DROP TYPE "DayOfWeek";

-- CreateIndex
CREATE UNIQUE INDEX "schedules_vetId_date_key" ON "schedules"("vetId", "date");
