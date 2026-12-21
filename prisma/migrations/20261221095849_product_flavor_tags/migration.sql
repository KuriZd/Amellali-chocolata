-- AlterTable
ALTER TABLE "products" ADD COLUMN     "flavor_tags" TEXT[] DEFAULT ARRAY[]::TEXT[];
