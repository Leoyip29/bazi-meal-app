import { Solar } from "lunar-javascript";

const ELEMENTS = ["木", "火", "土", "金", "水"] as const;
export type ElementName = (typeof ELEMENTS)[number];

const GAN_ELEMENT: Record<string, ElementName> = {
  甲: "木",
  乙: "木",
  丙: "火",
  丁: "火",
  戊: "土",
  己: "土",
  庚: "金",
  辛: "金",
  壬: "水",
  癸: "水",
};

const ZHI_ELEMENT: Record<string, ElementName> = {
  寅: "木",
  卯: "木",
  巳: "火",
  午: "火",
  辰: "土",
  丑: "土",
  戌: "土",
  未: "土",
  申: "金",
  酉: "金",
  亥: "水",
  子: "水",
};

export type BirthInput = {
  name?: string;
  gender: "female" | "male" | "unspecified";
  birthDate: string;
  birthTime: string;
  birthPlace: string;
  timezone: "UTC+8";
  dietaryNotes?: string;
};

export type BaziFacts = {
  pillars: {
    year: string;
    month: string;
    day: string;
    time: string;
  };
  dayMaster: {
    gan: string;
    element: ElementName;
  };
  surfaceElementCounts: Record<ElementName, number>;
  calculationMethod: string;
  birthPlace: string;
  dietaryNotes: string;
};

export function calculateBazi(input: BirthInput): BaziFacts {
  const [year, month, day] = input.birthDate.split("-").map(Number);
  const [hour, minute] = input.birthTime.split(":").map(Number);

  if ([year, month, day, hour, minute].some(Number.isNaN)) {
    throw new Error("出生日期或時間格式不正確。");
  }

  const eightChar = Solar.fromYmdHms(year, month, day, hour, minute, 0)
    .getLunar()
    .getEightChar();

  // Sect 2: 23:00–23:59 keeps the current day pillar; the time pillar still rolls forward.
  eightChar.setSect(2);

  const chars = [
    eightChar.getYearGan(),
    eightChar.getYearZhi(),
    eightChar.getMonthGan(),
    eightChar.getMonthZhi(),
    eightChar.getDayGan(),
    eightChar.getDayZhi(),
    eightChar.getTimeGan(),
    eightChar.getTimeZhi(),
  ];

  const counts = Object.fromEntries(ELEMENTS.map((element) => [element, 0])) as Record<
    ElementName,
    number
  >;

  for (const char of chars) {
    const element = GAN_ELEMENT[char] ?? ZHI_ELEMENT[char];
    if (element) counts[element] += 1;
  }

  const dayGan = eightChar.getDayGan();

  return {
    pillars: {
      year: eightChar.getYear(),
      month: eightChar.getMonth(),
      day: eightChar.getDay(),
      time: eightChar.getTime(),
    },
    dayMaster: {
      gan: dayGan,
      element: GAN_ELEMENT[dayGan],
    },
    surfaceElementCounts: counts,
    calculationMethod: "公曆 · UTC+8 民用時間 · 晚子時流派二",
    birthPlace: input.birthPlace,
    dietaryNotes: input.dietaryNotes?.trim() || "無",
  };
}
