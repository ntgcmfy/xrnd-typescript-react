import type { AiDraftOutput } from "@/lib/ai/draft-schema";

// Fixed sample sheet for AI_MOCK=true (the example of docs/requirements.md)
export const mockDraftOutput: AiDraftOutput = {
  criteria: {
    communication: {
      score: 4,
      comment: "Clear answers with concrete examples.",
      evidence: ["I handled about 30 accounts"],
    },
    skills: {
      score: 4,
      comment: "Solid sales results over 3 years.",
      evidence: ["reached 110% of my target"],
    },
    problemSolving: {
      score: 4,
      comment: "Kept a client who wanted to cancel.",
      evidence: ["I visited twice, listened to their problem, and offered a cheaper plan"],
    },
    motivation: {
      score: 3,
      comment: "Likes the product; knowledge of the market is limited.",
      evidence: ["I like your product", "I'm not sure about the details of the market yet"],
    },
  },
  strengths: ["Concrete results", "Careful with clients"],
  concerns: ["Limited knowledge of our market"],
  recommendation: "advance",
  summary: "Three years of sales with measurable results; needs to learn the market.",
  checks: [
    {
      kind: "personality",
      sentence: "Seemed a bit nervous at the start.",
      reason: "This is an impression, not a fact.",
    },
  ],
};
