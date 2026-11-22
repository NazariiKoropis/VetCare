-- AlterTable
ALTER TABLE "reviews" ADD COLUMN     "service_ids" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- CreateIndex
CREATE UNIQUE INDEX "reviews_userId_vetId_key" ON "reviews"("userId", "vetId");
