-- AlterTable
ALTER TABLE "orders" ADD COLUMN     "preferred_payment_method_id" UUID;

-- CreateTable
CREATE TABLE "quotation_attachments" (
    "id" UUID NOT NULL,
    "quotation_id" UUID NOT NULL,
    "media_file_id" UUID NOT NULL,
    "caption" TEXT,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "quotation_attachments_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "quotation_attachments_quotation_id_media_file_id_key" ON "quotation_attachments"("quotation_id", "media_file_id");

-- AddForeignKey
ALTER TABLE "orders" ADD CONSTRAINT "orders_preferred_payment_method_id_fkey" FOREIGN KEY ("preferred_payment_method_id") REFERENCES "payment_methods"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "quotation_attachments" ADD CONSTRAINT "quotation_attachments_quotation_id_fkey" FOREIGN KEY ("quotation_id") REFERENCES "quotations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "quotation_attachments" ADD CONSTRAINT "quotation_attachments_media_file_id_fkey" FOREIGN KEY ("media_file_id") REFERENCES "media_files"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
