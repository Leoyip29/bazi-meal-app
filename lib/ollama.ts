import type { BaziFacts, BirthInput } from "./bazi";
import { adviceJsonSchema, adviceSchema, type MealAdvice } from "./advice-schema";
import { SYSTEM_PROMPT } from "./prompts";
import { assertAdviceIsCulturallySafe } from "./safety";

type OllamaChatResponse = {
  message?: {
    content?: string;
  };
};

export async function analyzeWithOllama(
  facts: BaziFacts,
  input: BirthInput,
): Promise<MealAdvice> {
  const baseUrl = (process.env.OLLAMA_BASE_URL || "http://127.0.0.1:11434").replace(/\/$/, "");
  const model = process.env.OLLAMA_MODEL || "qwen3:4b";
  let lastError: unknown;

  for (let attempt = 0; attempt < 2; attempt += 1) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 120_000);

    try {
      const response = await fetch(`${baseUrl}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model,
          stream: false,
          think: false,
          format: adviceJsonSchema,
          options: { temperature: attempt === 0 ? 0.35 : 0.1 },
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
        }),
        signal: controller.signal,
        cache: "no-store",
      });

      if (!response.ok) {
        const detail = await response.text();
        throw new Error(`Ollama 回應 ${response.status}: ${detail.slice(0, 180)}`);
      }

      const payload = (await response.json()) as OllamaChatResponse;
      if (!payload.message?.content) throw new Error("Ollama 沒有返回文字內容。");

      const parsed = adviceSchema.parse(JSON.parse(payload.message.content));
      return assertAdviceIsCulturallySafe(parsed, input.dietaryNotes);
    } catch (error) {
      lastError = error;
    } finally {
      clearTimeout(timeout);
    }
  }

  throw lastError instanceof Error ? lastError : new Error("Ollama 分析失敗。");
}
