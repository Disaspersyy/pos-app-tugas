-- AlterTable
ALTER TABLE "store_settings" ADD COLUMN     "points_per_amount" INTEGER NOT NULL DEFAULT 10000;

-- AlterTable
ALTER TABLE "transactions" ADD COLUMN     "points_earned" INTEGER NOT NULL DEFAULT 0;
