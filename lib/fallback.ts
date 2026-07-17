import type { BaziFacts, ElementName } from "./bazi";
import type { MealAdvice } from "./advice-schema";

const profiles: Record<ElementName, Omit<MealAdvice, "focusElements">> = {
  木: {
    headline: "今晚走清香、青綠與舒展口感",
    summary: "以青綠蔬菜、香草、菇菌和少量酸香組合一餐，味道保持明快。",
    meals: [
      { category: "主食", name: "香草菌菇糙米飯", ingredients: "糙米、冬菇、青蔥、紫蘇", reason: "以清香和青綠意象作輕量呼應。" },
      { category: "配菜", name: "檸香蒸時蔬", ingredients: "西蘭花、豆角、少量檸檬", reason: "增加清爽與酸香層次。" },
      { category: "湯品", name: "青菜豆腐清湯", ingredients: "時菜、滑豆腐、薑絲", reason: "讓整餐保持簡潔。" },
    ],
    caution: "這是文化餐食靈感，不是營養或醫療建議。",
  },
  火: {
    headline: "今晚走溫暖、明亮與焦香口感",
    summary: "以薑、甜椒、番茄和烤焗菜式組合一餐，保留適度暖香。",
    meals: [
      { category: "主食", name: "薑香雞肉煲仔飯", ingredients: "雞髀肉、薑、冬菇、米飯", reason: "以暖香和焦香作味覺主軸。" },
      { category: "配菜", name: "烤甜椒南瓜", ingredients: "甜椒、日本南瓜、芝麻", reason: "加入明亮色澤與烤香。" },
      { category: "湯品", name: "番茄豆腐湯", ingredients: "番茄、滑豆腐、白胡椒", reason: "平衡主食的濃郁感。" },
    ],
    caution: "這是文化餐食靈感，不是營養或醫療建議。",
  },
  土: {
    headline: "今晚走穀香、根莖與踏實口感",
    summary: "以南瓜、薏米、粟米和根莖類組成味道厚實但不複雜的一餐。",
    meals: [
      { category: "主食", name: "南瓜薏米暖碗", ingredients: "日本南瓜、珍珠薏米、芝麻", reason: "穀香和根莖意象清楚。" },
      { category: "配菜", name: "味噌烤根菜", ingredients: "紅蘿蔔、蓮藕、馬鈴薯", reason: "延續踏實口感。" },
      { category: "湯品", name: "粟米冬菇湯", ingredients: "粟米、冬菇、豆腐", reason: "用柔和湯味收結。" },
    ],
    caution: "這是文化餐食靈感，不是營養或醫療建議。",
  },
  金: {
    headline: "今晚走清爽、俐落與微脆口感",
    summary: "以白蘿蔔、蓮藕、椰菜和白芝麻組合，調味保持乾淨。",
    meals: [
      { category: "主食", name: "白芝麻雞絲飯", ingredients: "雞絲、白芝麻、椰菜、米飯", reason: "清爽而有層次。" },
      { category: "配菜", name: "清炒蓮藕百合", ingredients: "蓮藕、百合、甜豆", reason: "加入微脆口感。" },
      { category: "湯品", name: "白蘿蔔冬菇湯", ingredients: "白蘿蔔、冬菇、薑片", reason: "以清湯收結整餐。" },
    ],
    caution: "這是文化餐食靈感，不是營養或醫療建議。",
  },
  水: {
    headline: "今晚走深味、柔和與湯汁感",
    summary: "以紫菜、黑芝麻、菇菌和燉煮菜式組合較深層但柔和的味道。",
    meals: [
      { category: "主食", name: "紫菜菇菌炊飯", ingredients: "紫菜、冬菇、舞茸、米飯", reason: "以菇菌和海藻的深味作主軸。" },
      { category: "配菜", name: "黑芝麻豆腐", ingredients: "滑豆腐、黑芝麻、青蔥", reason: "延續柔和口感。" },
      { category: "湯品", name: "昆布蘿蔔湯", ingredients: "昆布、白蘿蔔、冬菇", reason: "讓湯汁感更完整。" },
    ],
    caution: "這是文化餐食靈感，不是營養或醫療建議。",
  },
};

export function createFallbackAdvice(facts: BaziFacts): MealAdvice {
  const counts = facts.surfaceElementCounts;
  const minimum = Math.min(...Object.values(counts));
  const focus = (Object.keys(counts) as ElementName[]).find((element) => counts[element] === minimum) ?? "木";
  return { ...profiles[focus], focusElements: [focus] };
}
