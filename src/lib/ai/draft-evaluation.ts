import "server-only";
import { zodTextFormat } from "openai/helpers/zod";
import { getModel, getOpenAI, isAiMock } from "@/lib/ai/client";
import { AiOutputError, aiDraftSchema } from "@/lib/ai/draft-schema";
import { mockDraftOutput } from "@/lib/ai/mocks/draft-evaluation";
import { buildDraftInput, buildDraftInstructions } from "@/lib/ai/prompts/draft-evaluation";
import { verifyDraft } from "@/lib/ai/verify-draft";
import type { DraftLanguage, DraftResult } from "@/lib/evaluation";

// Makes an evaluation sheet draft from the notes. Nothing is saved.
export async function draftEvaluation(args: {
  notes: string;
  position: string;
  language: DraftLanguage;
}): Promise<DraftResult> {
  const { notes, position, language } = args;
  if (isAiMock()) return verifyDraft(mockDraftOutput, notes);

  const model = getModel();
  const response = await getOpenAI().responses.parse(
    {
      model,
      instructions: buildDraftInstructions(language),
      input: buildDraftInput(position, language, notes),
      text: { format: zodTextFormat(aiDraftSchema, "evaluation_draft") },
      store: false,
      max_output_tokens: 2000,
    },
    { timeout: 60_000, maxRetries: 0 },
  );
  if (!response.output_parsed) throw new AiOutputError("No parsed output");
  return verifyDraft(response.output_parsed, notes);
}
