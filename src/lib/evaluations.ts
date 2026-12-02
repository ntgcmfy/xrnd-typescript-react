import "server-only";
import { prisma } from "@/lib/prisma";
import type { EvaluationInput } from "@/lib/validation/evaluation";

// The saved sheet of an interview (ownership is checked by the caller), or null.
// evidence and checkResults are stored as JSON text and returned as data.
export async function getEvaluation(interviewId: number) {
  const row = await prisma.evaluation.findUnique({ where: { interviewId } });
  if (!row) return null;
  return {
    ...row,
    evidence: JSON.parse(row.evidence) as unknown,
    checkResults: JSON.parse(row.checkResults) as unknown,
  };
}

// Create or replace the sheet of an interview (one per interview). Ownership is checked by the caller.
export async function saveEvaluation(interviewId: number, input: EvaluationInput) {
  const data = {
    communicationScore: input.scores.communication,
    communicationComment: input.comments.communication,
    skillsScore: input.scores.skills,
    skillsComment: input.comments.skills,
    problemSolvingScore: input.scores.problemSolving,
    problemSolvingComment: input.comments.problemSolving,
    motivationScore: input.scores.motivation,
    motivationComment: input.comments.motivation,
    strengths: input.strengths,
    concerns: input.concerns,
    recommendation: input.recommendation,
    summary: input.summary,
    evidence: JSON.stringify(input.evidence),
    checkResults: JSON.stringify(input.checkResults),
  };
  const row = await prisma.evaluation.upsert({
    where: { interviewId },
    create: { interviewId, ...data },
    update: data,
  });
  return {
    ...row,
    evidence: JSON.parse(row.evidence) as unknown,
    checkResults: JSON.parse(row.checkResults) as unknown,
  };
}

export async function deleteEvaluation(interviewId: number) {
  await prisma.evaluation.deleteMany({ where: { interviewId } });
}
