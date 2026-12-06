/**
 * Vietnamese text normalization for TTS narration.
 * Keeps subtitle display text untouched while transforming numbers, decimals,
 * percentages, dates, Roman numerals, centuries, units, abbreviations, and
 * scientific/proper terms into natural spoken Vietnamese.
 */

export const DEFAULT_PRONUNCIATION_DICTIONARY: Record<string, string> = {
  NASA: "Na-xa",
  ESA: "Ê-xa",
  IAU: "I-A-U",
  NIST: "Nít",
  UNESCO: "U-nét-cô",
  DNA: "Đê-en-a",
  RNA: "Rê-en-a",
  CO2: "Cê-ô-hai",
  H2O: "Hát-hai-ô",
  "TP.HCM": "Thành phố Hồ Chí Minh",
  Socotra: "Xô-cô-tra",
  Yemen: "Y-ê-men",
  Dixam: "Đích-xam",
  Hajhir: "Ha-hia",
  Hoq: "Hốc",
  Arher: "A-he",
  Detwah: "Đét-oa",
  "Dragon Blood Tree": "cây huyết rồng",
  "Dracaena cinnabari": "Đra-xê-na xi-na-ba-ri",
  "Adenium socotranum": "A-đê-ni-um xô-cô-tra-num",
  Natron: "Na-trôn",
  Tanzania: "Tan-da-ni-a",
  Kenya: "Kê-ni-a",
  "Ol Doinyo Lengai": "Ôn Đoi-nhô Len-gai",
  Haloarchaea: "Ha-lô-a-kê-a",
  Arthrospira: "A-thrô-spi-ra",
  pH: "pê hát",
};

const ROMAN_MAP: Record<string, number> = {
  I: 1,
  V: 5,
  X: 10,
  L: 50,
  C: 100,
};

export function romanToArabic(roman: string): number | null {
  const upper = roman.toUpperCase();
  if (!/^[IVXLC]+$/.test(upper)) return null;
  let total = 0;
  for (let i = 0; i < upper.length; i++) {
    const curr = ROMAN_MAP[upper[i]];
    const next = ROMAN_MAP[upper[i + 1]] ?? 0;
    total += curr < next ? -curr : curr;
  }
  return total > 0 && total <= 50 ? total : null;
}

const UNITS_AND_ABBREVIATIONS: Array<[RegExp, string]> = [
  [/\bkm\/s\b/gi, "ki-lô-mét trên giây"],
  [/\bkm\/h\b/gi, "ki-lô-mét trên giờ"],
  [/\bkm\b/gi, "ki-lô-mét"],
  [/\bm\/s\b/gi, "mét trên giây"],
  [/\bcm\b/gi, "xăng-ti-mét"],
  [/\bmm\b/gi, "mi-li-mét"],
  [/\bkg\b/gi, "ki-lô-gam"],
  [/\bAU\b/g, "đơn vị thiên văn"],
  [/\bTCN\b/g, "trước Công nguyên"],
  [/\bSCN\b/g, "sau Công nguyên"],
  [/°C/g, " độ C"],
  [/°K/g, " độ K"],
  [/%/g, " phần trăm"],
];

export function normalizeVietnameseForTTS(
  text: string,
  customPronunciationDict?: Record<string, string>
): string {
  let normalized = text
    .replace(/\*\*(.*?)\*\*/g, "$1")
    .replace(/\[pause\s+[\d.]+s\]/gi, ", ")
    // Dates: dd/mm/yyyy -> ngày dd tháng mm năm yyyy
    .replace(/\b(\d{1,2})\/(\d{1,2})\/(\d{4})\b/g, "ngày $1 tháng $2 năm $3")
    // Centuries with Roman numerals: thế kỷ XXI -> thế kỷ 21
    .replace(/\bthế kỷ\s+([IVXLC]+)\b/gi, (match, roman: string) => {
      const arabic = romanToArabic(roman);
      return arabic ? `thế kỷ ${arabic}` : match;
    })
    // Vietnamese decimal comma between digits: 149,6 -> 149 phẩy 6
    .replace(/(\d),(\d)/g, "$1 phẩy $2")
    .replace(/\s+/g, " ")
    .trim();

  const mergedDict = {
    ...DEFAULT_PRONUNCIATION_DICTIONARY,
    ...(customPronunciationDict ?? {}),
  };

  for (const [term, spoken] of Object.entries(mergedDict)) {
    const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    normalized = normalized.replace(new RegExp(`\\b${escaped}\\b`, "g"), spoken);
  }

  for (const [pattern, replacement] of UNITS_AND_ABBREVIATIONS) {
    normalized = normalized.replace(pattern, replacement);
  }

  return normalized.replace(/\s+/g, " ").trim();
}
