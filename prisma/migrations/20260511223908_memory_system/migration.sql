-- AlterTable
ALTER TABLE "Message" ADD COLUMN     "errorType" TEXT;

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "fluencyScore" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "totalMessages" INTEGER NOT NULL DEFAULT 0;
