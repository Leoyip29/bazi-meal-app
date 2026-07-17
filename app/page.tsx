"use client";

import { FormEvent, useState } from "react";

type Result = {
  facts: {
    pillars: { year: string; month: string; day: string; time: string };
    dayMaster: { gan: string; element: string };
    surfaceElementCounts: Record<string, number>;
    calculationMethod: string;
  };
  advice: {
    headline: string;
    summary: string;
    focusElements: string[];
    meals: Array<{ category: string; name: string; ingredients: string; reason: string }>;
    caution: string;
  };
  source: "ollama" | "openai" | "cloudflare" | "local-fallback";
  notice: string | null;
};

const fieldClass = "mt-2 w-full rounded-xl border border-line bg-white px-4 py-3 text-sm outline-none transition focus:border-jade focus:ring-2 focus:ring-jade/15";

export default function Home() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<Result | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");

    const formData = new FormData(event.currentTarget);
    const payload = Object.fromEntries(formData.entries());

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data: unknown = await response.json();
      if (!response.ok) {
        const message = typeof data === "object" && data !== null && "error" in data
          ? String(data.error)
          : "未能完成分析。";
        throw new Error(message);
      }
      setResult(data as Result);
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : "未能完成分析。");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto min-h-screen max-w-5xl px-5 py-8 sm:px-8 sm:py-12">
      <header className="mb-10 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="grid size-11 place-items-center rounded-full bg-jade text-lg font-medium text-white">食</div>
          <div>
            <p className="font-medium">食序</p>
            <p className="text-sm text-black/55">先排命盤，再找今晚的餐食方向</p>
          </div>
        </div>
        <span className="rounded-full bg-jade-soft px-3 py-1 text-xs font-medium text-jade">AI 餐食顧問</span>
      </header>

      {!result ? (
        <section className="mx-auto max-w-2xl rounded-3xl border border-line bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-7">
            <p className="mb-2 text-xs font-medium tracking-widest text-jade uppercase">Birth profile</p>
            <h1 className="text-2xl font-medium tracking-tight">輸入出生資料</h1>
            <p className="mt-2 text-sm leading-6 text-black/55">四柱由程式計算，AI 只分析已確認的命盤事實。</p>
          </div>

          <form onSubmit={handleSubmit} className="grid gap-5 sm:grid-cols-2">
            <label className="text-sm font-medium">稱呼（選填）
              <input name="name" className={fieldClass} placeholder="例如：阿明" />
            </label>
            <label className="text-sm font-medium">性別
              <select name="gender" className={fieldClass} defaultValue="unspecified">
                <option value="female">女</option>
                <option value="male">男</option>
                <option value="unspecified">不指定</option>
              </select>
            </label>
            <label className="text-sm font-medium">出生日期（公曆）
              <input name="birthDate" type="date" className={fieldClass} defaultValue="1990-01-01" required />
            </label>
            <label className="text-sm font-medium">出生時間
              <input name="birthTime" type="time" className={fieldClass} defaultValue="12:00" required />
            </label>
            <label className="text-sm font-medium">出生地點
              <input name="birthPlace" className={fieldClass} defaultValue="香港" required />
            </label>
            <label className="text-sm font-medium">時區
              <select name="timezone" className={fieldClass} defaultValue="UTC+8">
                <option value="UTC+8">UTC+8 · 香港／台北／新加坡</option>
              </select>
            </label>
            <label className="text-sm font-medium sm:col-span-2">飲食限制（選填）
              <textarea name="dietaryNotes" className={`${fieldClass} min-h-24 resize-y`} placeholder="例如：素食、花生過敏、不吃牛肉" />
            </label>

            <div className="rounded-2xl bg-paper p-4 text-xs leading-5 text-black/55 sm:col-span-2">
              目前按 UTC+8 民用時間及晚子時流派二排盤。正式專業版本可加入經緯度及真太陽時校正。
            </div>

            {error && <p className="text-sm text-red-700 sm:col-span-2" role="alert">{error}</p>}

            <button disabled={loading} className="rounded-xl bg-jade px-5 py-3.5 text-sm font-medium text-white transition hover:bg-jade/90 disabled:cursor-wait disabled:opacity-60 sm:col-span-2">
              {loading ? "正在排盤及分析…" : "排盤並取得餐食建議"}
            </button>
          </form>
        </section>
      ) : (
        <section className="space-y-7">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="mb-2 text-xs font-medium tracking-widest text-jade uppercase">Your meal direction</p>
              <h1 className="text-3xl font-medium tracking-tight">{result.advice.headline}</h1>
            </div>
            <button onClick={() => setResult(null)} className="rounded-xl border border-line bg-white px-4 py-2.5 text-sm font-medium hover:bg-white/60">修改資料</button>
          </div>

          <div className="rounded-3xl border border-line bg-white p-6 shadow-sm sm:p-8">
            <div className="grid grid-cols-2 gap-5 border-b border-line pb-6 sm:grid-cols-4">
              {Object.entries(result.facts.pillars).map(([label, value]) => (
                <div key={label} className="text-center">
                  <p className="text-xs text-black/45">{{ year: "年柱", month: "月柱", day: "日柱", time: "時柱" }[label]}</p>
                  <p className="mt-2 text-xl font-medium">{value}</p>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-6 text-sm">
              <span className="rounded-full bg-jade-soft px-3 py-1.5 font-medium text-jade">日主：{result.facts.dayMaster.gan}{result.facts.dayMaster.element}</span>
              {Object.entries(result.facts.surfaceElementCounts).map(([element, count]) => (
                <span key={element} className="text-black/55">{element} {count}</span>
              ))}
              <span className="text-xs text-black/40">{result.facts.calculationMethod}</span>
            </div>
          </div>

          {result.notice && <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">{result.notice}</div>}

          <div className="grid gap-7 lg:grid-cols-[0.8fr_1.2fr]">
            <aside className="rounded-3xl bg-jade p-6 text-white sm:p-8">
              <p className="text-xs tracking-widest text-white/60 uppercase">
                {result.source === "ollama"
                  ? "Ollama local analysis"
                  : result.source === "openai"
                    ? "OpenAI analysis"
                    : result.source === "cloudflare"
                      ? "Cloudflare Workers AI"
                      : "Local rules preview"}
              </p>
              <p className="mt-4 text-lg leading-8">{result.advice.summary}</p>
              <div className="mt-6 flex gap-2">
                {result.advice.focusElements.map((element) => <span key={element} className="rounded-full bg-white/15 px-3 py-1 text-sm">{element}意象</span>)}
              </div>
              <p className="mt-8 text-xs leading-5 text-white/65">{result.advice.caution}</p>
            </aside>

            <div className="divide-y divide-line rounded-3xl border border-line bg-white px-6 shadow-sm sm:px-8">
              {result.advice.meals.map((meal) => (
                <article key={`${meal.category}-${meal.name}`} className="py-6">
                  <div className="flex items-start justify-between gap-4">
                    <h2 className="text-lg font-medium">{meal.name}</h2>
                    <span className="rounded-full bg-jade-soft px-3 py-1 text-xs font-medium text-jade">{meal.category}</span>
                  </div>
                  <p className="mt-2 text-sm text-black/55">{meal.ingredients}</p>
                  <p className="mt-3 text-sm leading-6">{meal.reason}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      <footer className="mt-10 text-center text-xs leading-5 text-black/40">
        八字與餐食建議屬文化及生活靈感，不構成醫療、營養或其他專業意見。
      </footer>
    </main>
  );
}
