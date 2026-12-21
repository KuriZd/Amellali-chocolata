-- AlterTable
ALTER TABLE "quotations" ADD COLUMN     "idempotency_key" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "quotations_idempotency_key_key" ON "quotations"("idempotency_key");

