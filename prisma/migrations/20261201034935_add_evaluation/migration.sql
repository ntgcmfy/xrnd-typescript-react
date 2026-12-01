-- CreateTable
CREATE TABLE "evaluation" (
    "id" SERIAL NOT NULL,
    "interviewId" INTEGER NOT NULL,
    "communicationScore" INTEGER NOT NULL,
    "communicationComment" TEXT NOT NULL,
    "skillsScore" INTEGER NOT NULL,
    "skillsComment" TEXT NOT NULL,
    "problemSolvingScore" INTEGER NOT NULL,
    "problemSolvingComment" TEXT NOT NULL,
    "motivationScore" INTEGER NOT NULL,
    "motivationComment" TEXT NOT NULL,
    "strengths" TEXT,
    "concerns" TEXT,
    "recommendation" TEXT NOT NULL,
    "summary" TEXT NOT NULL,
    "evidence" TEXT NOT NULL,
    "checkResults" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "evaluation_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "evaluation_interviewId_key" ON "evaluation"("interviewId");

-- AddForeignKey
ALTER TABLE "evaluation" ADD CONSTRAINT "evaluation_interviewId_fkey" FOREIGN KEY ("interviewId") REFERENCES "interview"("id") ON DELETE CASCADE ON UPDATE CASCADE;
