/*
  Warnings:

  - Added the required column `errorMessage` to the `Submission` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Submission" ADD COLUMN     "errorMessage" TEXT NOT NULL;
