import "server-only";
import { prisma } from "@/lib/prisma";
import type { ApplicantInput } from "@/lib/validation/applicant";
import type { InterviewInput } from "@/lib/validation/interview";

// Parse an id from a URL. Returns null for anything that is not a positive integer (-> not found).
export function parseId(value: string): number | null {
  if (!/^\d{1,9}$/.test(value)) return null;
  const id = Number(value);
  return id > 0 ? id : null;
}

export function listApplicants(userId: string) {
  return prisma.applicant.findMany({
    where: { userId },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    select: { id: true, name: true, position: true, status: true },
  });
}

export function createApplicant(userId: string, input: ApplicantInput) {
  return prisma.applicant.create({ data: { ...input, userId } });
}

// null when the applicant does not exist or belongs to someone else
export async function getApplicantWithInterviews(userId: string, id: number) {
  const applicant = await prisma.applicant.findFirst({ where: { id, userId } });
  if (!applicant) return null;
  const interviews = await prisma.interview.findMany({
    where: { applicantId: id },
    orderBy: [{ interviewDate: "desc" }, { id: "desc" }],
    select: {
      id: true,
      interviewDate: true,
      interviewer: true,
      evaluation: {
        select: {
          communicationScore: true,
          skillsScore: true,
          problemSolvingScore: true,
          motivationScore: true,
          recommendation: true,
          summary: true,
        },
      },
    },
  });
  const comparison = interviews
    .filter((i) => i.evaluation)
    .map((i) => ({
      interviewId: i.id,
      interviewDate: i.interviewDate,
      interviewer: i.interviewer,
      scores: {
        communication: i.evaluation!.communicationScore,
        skills: i.evaluation!.skillsScore,
        problemSolving: i.evaluation!.problemSolvingScore,
        motivation: i.evaluation!.motivationScore,
      },
      recommendation: i.evaluation!.recommendation,
      summary: i.evaluation!.summary,
    }))
    .reverse(); // interviews are newest first; the table is oldest first
  return {
    applicant,
    interviews: interviews.map(({ evaluation, ...i }) => ({ ...i, hasEvaluation: !!evaluation })),
    comparison,
  };
}

export async function createInterview(userId: string, applicantId: number, input: InterviewInput) {
  const applicant = await prisma.applicant.findFirst({ where: { id: applicantId, userId } });
  if (!applicant) return null;
  return prisma.interview.create({
    data: {
      applicantId,
      interviewer: input.interviewer,
      notes: input.notes,
      interviewDate: new Date(input.interviewDate),
    },
  });
}

export async function getInterview(userId: string, id: number) {
  const interview = await prisma.interview.findFirst({
    where: { id, applicant: { userId } },
    include: { applicant: { select: { id: true, name: true, position: true } } },
  });
  if (!interview) return null;
  const { applicant, ...rest } = interview;
  return { interview: rest, applicant };
}
