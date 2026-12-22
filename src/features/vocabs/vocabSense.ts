import type { ChipProps } from "@mui/material";
import type { VocabSenseResponse } from "../../api/Learnup/models/VocabSenseResponse";
import { VocabType } from "../../api/Learnup/models/VocabType";

type VocabBadge = {
  label: string;
  labelFa: string;
  color: NonNullable<ChipProps["color"]>;
  legacyType?: VocabType;
};

export const VOCAB_BADGES: Record<VocabType, VocabBadge> = {
  [VocabType.UNKNOWN]: { label: "", labelFa: "", color: "default" },
  [VocabType.NOUN]: { label: "noun", labelFa: "اسم", color: "primary" },
  [VocabType.VERB]: { label: "verb", labelFa: "فعل", color: "secondary" },
  [VocabType.ADJECTIVE]: { label: "adjective", labelFa: "صفت", color: "success" },
  [VocabType.ADVERB]: { label: "adverb", labelFa: "قید", color: "warning" },
  [VocabType.PRONOUN]: { label: "pronoun", labelFa: "ضمیر", color: "primary" },
  [VocabType.DETERMINER]: { label: "determiner", labelFa: "تعیین‌کننده", color: "success" },
  [VocabType.ARTICLE]: { label: "article", labelFa: "حرف تعریف", color: "success" },
  [VocabType.PREPOSITION]: { label: "preposition", labelFa: "حرف اضافه", color: "info" },
  [VocabType.CONJUNCTION]: { label: "conjunction", labelFa: "حرف ربط", color: "info" },
  [VocabType.INTERJECTION]: { label: "interjection", labelFa: "شبه‌جمله", color: "warning" },
  [VocabType.AUXILIARY_VERB]: { label: "auxiliary verb", labelFa: "فعل کمکی", color: "secondary", legacyType: VocabType.VERB },
  [VocabType.MODAL_VERB]: { label: "modal verb", labelFa: "فعل وجهی", color: "secondary", legacyType: VocabType.VERB },
  [VocabType.NUMERAL]: { label: "numeral", labelFa: "عدد", color: "primary" },
  [VocabType.PARTICLE]: { label: "particle", labelFa: "ادات", color: "info" },
  [VocabType.PHRASAL_VERB]: { label: "phrasal verb", labelFa: "فعل عبارتی", color: "secondary", legacyType: VocabType.VERB },
  [VocabType.PHRASE]: { label: "phrase", labelFa: "عبارت", color: "info" },
  [VocabType.PROPER_NOUN]: { label: "proper noun", labelFa: "اسم خاص", color: "primary", legacyType: VocabType.NOUN },
};

const typesByLabel = new Map(
  Object.entries(VOCAB_BADGES).map(([type, badge]) => [badge.label, Number(type) as VocabType])
);

// Older imports prefixed definitions with the precise type, e.g. "(modal verb) ...".
export function normalizeVocabSense (sense: VocabSenseResponse): VocabSenseResponse {
  if (!sense.description) return sense;
  const prefix = sense.description.match(/^\(([^)]+)\)(?:\s+|$)/);
  if (!prefix) return sense;

  const type = typesByLabel.get(prefix[1].toLowerCase());
  if (type === undefined) return sense;
  if (sense.type !== VocabType.UNKNOWN && sense.type !== type && sense.type !== VOCAB_BADGES[type].legacyType) {
    return sense;
  }

  return { ...sense, type, description: sense.description.slice(prefix[0].length) || null };
}

type LessonMeaning = {
  type: VocabType;
  translation: string;
  senses: VocabSenseResponse[];
};

function splitTranslation (text: string | null) {
  return text?.split(/[,،]/).map((part) => part.trim()).filter(Boolean) ?? [];
}

export function lessonMeanings (summary: string | null, senses: VocabSenseResponse[]): LessonMeaning[] {
  const remaining = new Set(splitTranslation(summary));
  const rows: LessonMeaning[] = [];

  // The same Persian term can have more than one grammatical role.
  const byTerm = new Map<string, LessonMeaning>();
  for (const sense of senses) {
    const parts = [...new Set(splitTranslation(sense.translation))];
    const key = (part: string) => `${sense.type}:${part}`;
    parts.forEach((part) => remaining.delete(part));

    const fresh = parts.filter((part) => !byTerm.has(key(part)));
    const existing = parts.length && !fresh.length && byTerm.get(key(parts[0]));
    if (existing) {
      existing.senses.push(sense);
      continue;
    }

    const row = { type: sense.type, translation: fresh.join("، "), senses: [sense] };
    rows.push(row);
    fresh.forEach((part) => byTerm.set(key(part), row));
  }

  // Some older entries carry meanings only in the word-level summary.
  if (remaining.size && rows.length === 1) {
    rows[0].translation = [rows[0].translation, ...remaining].filter(Boolean).join("، ");
  } else if (remaining.size) {
    rows.push({ type: VocabType.UNKNOWN, translation: [...remaining].join("، "), senses: [] });
  }
  return rows;
}
