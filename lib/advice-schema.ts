import { z } from "zod";

export const adviceSchema = z.object({
  headline: z.string(),
  summary: z.string(),
  focusElements: z.array(z.enum(["木", "火", "土", "金", "水"])).min(1).max(2),
  meals: z.array(
    z.object({
      category: z.string(),
      name: z.string(),
      ingredients: z.string(),
      reason: z.string(),
    }),
  ).length(3),
  caution: z.string(),
});

export const adviceJsonSchema = {
  type: "object",
  additionalProperties: false,
  properties: {
    headline: { type: "string" },
    summary: { type: "string" },
    focusElements: {
      type: "array",
      minItems: 1,
      maxItems: 2,
      items: { type: "string", enum: ["木", "火", "土", "金", "水"] },
    },
    meals: {
      type: "array",
      minItems: 3,
      maxItems: 3,
      items: {
        type: "object",
        additionalProperties: false,
        properties: {
          category: { type: "string" },
          name: { type: "string" },
          ingredients: { type: "string" },
          reason: { type: "string" },
        },
        required: ["category", "name", "ingredients", "reason"],
      },
    },
    caution: { type: "string" },
  },
  required: ["headline", "summary", "focusElements", "meals", "caution"],
} as const;

export type MealAdvice = z.infer<typeof adviceSchema>;
