import OpenAI from "openai";
import { zodTextFormat } from "openai/helpers/zod";
import { NextResponse } from "next/server";
import { z } from "zod";
import { calculateBazi } from "@/lib/bazi";
import { createFallbackAdvice } from "@/lib/fallback";
import { adviceSchema } from "@/lib/advice-schema";
import { analyzeWithOllama } from "@/lib/ollama";
import { analyzeWithCloudflare } from "@/lib/cloudflare-ai";
import { SYSTEM_PROMPT } from "@/lib/prompts";
import { assertAdviceIsCulturallySafe } from "@/lib/safety";

export const runtime = "nodejs";

const requestSchema = z.object({
  name: z.string().trim().max(60).optional(),
  gender: z.enum(["female", "male", "unspecified"]),
  birthDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  birthTime: z.string().regex(/^\d{2}:\d{2}$/),
  birthPlace: z.string().trim().min(1).max(100),
  timezone: z.literal("UTC+8"),
  dietaryNotes: z.string().trim().max(500).optional(),
});

export async function POST(request: Request) {
  try {
    const input = requestSchema.parse(await request.json());
    const facts = calculateBazi(input);
    const provider = (process.env.LLM_PROVIDER || "ollama").toLowerCase();

    if (provider === "cloudflare") {
      try {
        const advice = await analyzeWithCloudflare(facts, input);
        return NextResponse.json({ facts, advice, source: "cloudflare", notice: null });
      } catch (cloudflareError) {
        const reason = cloudflareError instanceof Error
          ? cloudflareError.message
          : "無法連接 Cloudflare Workers AI。";
        return NextResponse.json({
          facts,
          advice: createFallbackAdvice(facts),
          source: "local-fallback",
          notice: reason.includes("安全")
            ? `AI 建議未通過安全文字檢查，已改用本地規則：${reason}`
            : `Workers AI 暫時不可用，已改用本地規則：${reason}`,
        });
      }
    }

    if (provider === "ollama") {
      try {
        const advice = await analyzeWithOllama(facts, input);
        return NextResponse.json({ facts, advice, source: "ollama", notice: null });
      } catch (ollamaError) {
        const reason = ollamaError instanceof Error ? ollamaError.message : "無法連接 Ollama。";
        return NextResponse.json({
          facts,
          advice: createFallbackAdvice(facts),
          source: "local-fallback",
          notice: `Ollama 暫時不可用，已改用本地規則：${reason}`,
        });
      }
    }

    if (provider !== "openai" || !process.env.OPENAI_API_KEY) {
      return NextResponse.json({
        facts,
        advice: createFallbackAdvice(facts),
        source: "local-fallback",
        notice: "目前使用本地規則建議。設定 LLM_PROVIDER=ollama 或 openai 可啟用模型分析。",
      });
    }

    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const response = await openai.responses.parse({
      model: process.env.OPENAI_MODEL || "gpt-5.6",
      instructions: SYSTEM_PROMPT,
      input: JSON.stringify({
        confirmedBaziFacts: facts,
        userContext: {
          name: input.name || "未提供",
          gender: input.gender,
          dietaryNotes: input.dietaryNotes || "無",
        },
      }),
      text: {
        format: zodTextFormat(adviceSchema, "bazi_meal_advice"),
      },
    });

    if (!response.output_parsed) {
      throw new Error("AI 沒有返回可用的結構化結果。");
    }

    return NextResponse.json({
      facts,
      advice: assertAdviceIsCulturallySafe(response.output_parsed, input.dietaryNotes),
      source: "openai",
      notice: null,
    });
  } catch (error) {
    const message = error instanceof z.ZodError
      ? "輸入資料格式不正確。"
      : error instanceof Error
        ? error.message
        : "分析時發生錯誤。";

    return NextResponse.json({ error: message }, { status: 400 });
  }
}
