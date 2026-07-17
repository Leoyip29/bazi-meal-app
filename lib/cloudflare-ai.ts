import { getCloudflareContext } from "@opennextjs/cloudflare";
import type { BaziFacts, BirthInput } from "./bazi";
import { adviceJsonSchema, adviceSchema, type MealAdvice } from "./advice-schema";
import { SYSTEM_PROMPT } from "./prompts";
import { assertAdviceIsCulturallySafe } from "./safety";

type WorkersAIResponse = {
  response?: unknown;
  choices?: Array<{
    message?: { content?: string };
    text?: string;
  }>;
};

type WorkersAIBinding = {
  run(model: string, input: Record<string, unknown>): Promise<unknown>;
};

export async function analyzeWithCloudflare(
  facts: BaziFacts,
  input: BirthInput,
): Promise<MealAdvice> {
  const { AI: ai } = getCloudflareContext().env as unknown as { AI?: WorkersAIBinding };
  if (!ai) throw new Error("Cloudflare Workers AI binding 未設定。");

  let lastError: unknown;

  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const result = (await ai.run("@cf/qwen/qwen3-30b-a3b-fp8", {
        messages: [
          {
            role: "system",
            content: `${SYSTEM_PROMPT}\n嚴禁使用滋補、養胃、活血、養顏、潤肺、健脾、改善體質等健康功效措辭；只可描述食材、烹調方法、味道及文化意象。`,
          },
          {
            role: "user",
            content: JSON.stringify({
              confirmedBaziFacts: facts,
              userContext: {
                name: input.name || "未提供",
                gender: input.gender,
                dietaryNotes: input.dietaryNotes || "無",
              },
              requiredOutputSchema: adviceJsonSchema,
              retryInstruction: attempt === 1
                ? "上一版未通過安全檢查。請完全移除健康、醫療、營養療效及體質聲稱。"
                : undefined,
            }),
          },
        ],
        response_format: {
          type: "json_schema",
          json_schema: adviceJsonSchema,
        },
        max_tokens: 900,
        temperature: attempt === 0 ? 0.3 : 0.1,
      })) as WorkersAIResponse | string;

      const raw = typeof result === "string"
        ? result
        : result.response ?? result.choices?.[0]?.message?.content ?? result.choices?.[0]?.text;
      if (raw === undefined) throw new Error("Workers AI 沒有返回文字內容。");
      const value = typeof raw === "string" ? JSON.parse(raw) : raw;
      const parsed = adviceSchema.parse(value);
      return assertAdviceIsCulturallySafe(parsed, input.dietaryNotes);
    } catch (error) {
      lastError = error;
    }
  }

  throw lastError instanceof Error ? lastError : new Error("Cloudflare Workers AI 分析失敗。");
}
