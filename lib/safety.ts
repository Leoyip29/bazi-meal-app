import type { MealAdvice } from "./advice-schema";

const DISALLOWED_HEALTH_CLAIMS = [
  /治療|療效|診斷|疾病|排毒|抗炎|降血壓|降血糖|改善失眠|減肥/,
  /滋補|滋补|補氣|补气|補益|补益|活血|養顏|养颜|養胃|养胃|健脾|潤肺|润肺|體質|体质/,
  /滋陰|滋阴|潤燥|润燥|清熱|清热|解毒|脾胃|性溫|性温/,
];

const MEAT_TERMS = /雞|鸡|牛|豬|猪|羊|魚|鱼|蝦|虾|蟹|排骨|肉|火腿|臘味|腊味/;
const RESTRICTED_FOOD_TERMS = [
  "花生",
  "堅果",
  "坚果",
  "牛奶",
  "乳製品",
  "乳制品",
  "雞蛋",
  "鸡蛋",
  "蛋",
  "麩質",
  "麸质",
  "海鮮",
  "海鲜",
  "牛肉",
  "豬肉",
  "猪肉",
  "羊肉",
];

export function assertAdviceIsCulturallySafe(
  advice: MealAdvice,
  dietaryNotes = "",
): MealAdvice {
  const text = JSON.stringify(advice);
  if (DISALLOWED_HEALTH_CLAIMS.some((pattern) => pattern.test(text))) {
    throw new Error("模型輸出包含未允許的健康或醫療功效措辭。");
  }
  if (/素食|全素|純素|纯素|vegan|vegetarian/i.test(dietaryNotes)) {
    const mealsText = JSON.stringify(advice.meals);
    if (MEAT_TERMS.test(mealsText)) {
      throw new Error("模型輸出不符合使用者的素食限制。");
    }
  }
  const mealsText = JSON.stringify(advice.meals);
  const violatedRestriction = RESTRICTED_FOOD_TERMS.find(
    (term) => dietaryNotes.includes(term) && mealsText.includes(term),
  );
  if (violatedRestriction) {
    throw new Error(`模型輸出包含使用者限制的食材：${violatedRestriction}。`);
  }
  return advice;
}
