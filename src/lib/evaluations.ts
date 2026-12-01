import "server-only";
import { prisma } from "@/lib/prisma";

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
