import "server-only";
import { normalizeSearch, PAGE_SIZE, totalPagesFor } from "@/lib/paging";
import { prisma } from "@/lib/prisma";
import { APPLICANT_STATUSES, type ApplicantStatus } from "@/lib/validation/applicant";
import type { ApplicantInput } from "@/lib/validation/applicant";
import type { InterviewInput } from "@/lib/validation/interview";

// Parse an id from a URL. Returns null for anything that is not a positive integer (-> not found).
export function parseId(value: string): number | null {
  if (!/^\d{1,9}$/.test(value)) return null;
  const id = Number(value);
  return id > 0 ? id : null;
}

// "all" or one status; anything else counts as "all".
export function parseStatusFilter(value: string | null | undefined): ApplicantStatus | "all" {
  return APPLICANT_STATUSES.find((s) => s === value) ?? "all";
}

// One page of the user's applicants, newest first. q: partial, case-insensitive, spaces ignored.
// status: one status, or "all" (the default of this function; the list screen starts on inProgress).
export async function listApplicants(
  userId: string,
  q = "",
  page = 1,
  status: ApplicantStatus | "all" = "all",
) {
  const all = await prisma.applicant.findMany({
    where: { userId },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    select: { id: true, name: true, position: true, status: true },
  });
  const needle = normalizeSearch(q);
  const byStatus = status === "all" ? all : all.filter((a) => a.status === status);
  const matched = needle
    ? byStatus.filter((a) => normalizeSearch(a.name).includes(needle))
    : byStatus;
  const totalPages = totalPagesFor(matched.length);
  const current = Math.min(Math.max(1, page), totalPages);
  // the status column only ever holds one of APPLICANT_STATUSES
  const items = matched
    .slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE)
    .map((a) => ({ ...a, status: a.status as ApplicantStatus }));
  return { items, page: current, totalPages, total: matched.length, hasAny: all.length > 0 };
}

export function createApplicant(userId: string, input: ApplicantInput) {
  return prisma.applicant.create({ data: { ...input, userId } });
}

// null when the applicant does not exist or belongs to someone else
export async function updateApplicantStatus(userId: string, id: number, status: ApplicantStatus) {
  const { count } = await prisma.applicant.updateMany({ where: { id, userId }, data: { status } });
  if (count === 0) return null;
  return prisma.applicant.findFirst({ where: { id, userId } });
}

export async function applicantExists(userId: string, id: number) {
  const found = await prisma.applicant.findFirst({ where: { id, userId }, select: { id: true } });
  return found !== null;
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

// null when the applicant does not exist or belongs to someone else
export async function updateApplicant(userId: string, id: number, input: ApplicantInput) {
  const { count } = await prisma.applicant.updateMany({ where: { id, userId }, data: input });
  if (count === 0) return null;
  return prisma.applicant.findFirst({ where: { id, userId } });
}

// Interviews and sheets go with it (onDelete: Cascade). false when not found / not yours.
export async function deleteApplicant(userId: string, id: number) {
  const { count } = await prisma.applicant.deleteMany({ where: { id, userId } });
  return count > 0;
}

// The saved evaluation sheet is not touched. null when not found / not yours.
export async function updateInterview(userId: string, id: number, input: InterviewInput) {
  const { count } = await prisma.interview.updateMany({
    where: { id, applicant: { userId } },
    data: {
      interviewer: input.interviewer,
      notes: input.notes,
      interviewDate: new Date(input.interviewDate),
    },
  });
  if (count === 0) return null;
  return prisma.interview.findFirst({ where: { id, applicant: { userId } } });
}

// Its sheet goes with it (onDelete: Cascade). null when not found / not yours, else the applicant id.
export async function deleteInterview(userId: string, id: number) {
  const found = await prisma.interview.findFirst({
    where: { id, applicant: { userId } },
    select: { applicantId: true },
  });
  if (!found) return null;
  await prisma.interview.deleteMany({ where: { id, applicant: { userId } } });
  return found.applicantId;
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
