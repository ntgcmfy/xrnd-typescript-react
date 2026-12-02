import { z } from "zod";

export const draftRequestSchema = z.object({
  language: z.enum(["ja", "en"], { error: "Language must be ja or en." }),
});
