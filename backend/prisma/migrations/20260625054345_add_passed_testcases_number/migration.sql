-- AlterTable
ALTER TABLE "Submission" ADD COLUMN     "failedTestCaseId" TEXT,
ADD COLUMN     "passedTestCases" INTEGER NOT NULL DEFAULT 0;
