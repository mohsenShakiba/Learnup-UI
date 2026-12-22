import { expect, test } from "bun:test";
import { VocabType } from "../src/api/Learnup/models/VocabType";
import { lessonMeanings, normalizeVocabSense, VOCAB_BADGES } from "../src/features/vocabs/vocabSense";

function sense (type: VocabType, description: string | null) {
  return { id: 1, type, description, translation: "سلام", example: null, exampleTranslation: null };
}

test("every known type has a readable badge and preserves ordinary definitions", () => {
  for (const type of Object.values(VocabType)) {
    if (typeof type !== "number" || type === VocabType.UNKNOWN) continue;
    expect(VOCAB_BADGES[type].label).toBe(VocabType[type].toLowerCase().replaceAll("_", " "));
    const original = sense(type, "a definition");
    expect(normalizeVocabSense(original)).toBe(original);
  }
});

test("lesson badges use Persian labels for all known types", () => {
  expect(VOCAB_BADGES[VocabType.UNKNOWN].labelFa).toBe("");
  expect(VOCAB_BADGES[VocabType.NOUN].labelFa).toBe("اسم");
  expect(VOCAB_BADGES[VocabType.VERB].labelFa).toBe("فعل");
  for (const type of Object.values(VocabType)) {
    if (typeof type !== "number" || type === VocabType.UNKNOWN) continue;
    expect(VOCAB_BADGES[type].labelFa).toMatch(/^\p{Script=Arabic}[\p{Script=Arabic}\u200c ]*$/u);
  }
});

test("older imports show the precise type without repeating it in the definition", () => {
  for (const [original, expected] of [
    [VocabType.UNKNOWN, VocabType.INTERJECTION],
    [VocabType.UNKNOWN, VocabType.PRONOUN],
    [VocabType.UNKNOWN, VocabType.DETERMINER],
    [VocabType.UNKNOWN, VocabType.PHRASE],
    [VocabType.NOUN, VocabType.PROPER_NOUN],
    [VocabType.VERB, VocabType.AUXILIARY_VERB],
    [VocabType.VERB, VocabType.MODAL_VERB],
    [VocabType.VERB, VocabType.PHRASAL_VERB],
  ]) {
    const input = sense(original, `(${VOCAB_BADGES[expected].label}) a definition`);
    expect(normalizeVocabSense(input)).toEqual(sense(expected, "a definition"));
  }
});

test("unrelated parentheses and conflicting type hints are left alone", () => {
  for (const description of [null, "(informal) a greeting", "(pronoun) a previous label"]) {
    const input = sense(VocabType.NOUN, description);
    expect(normalizeVocabSense(input)).toBe(input);
  }
  expect(normalizeVocabSense(sense(VocabType.UNKNOWN, "(article)"))).toEqual(sense(VocabType.ARTICLE, null));
});

test("lesson rows show each sense without repeating the combined translation", () => {
  const first = { ...sense(VocabType.ADJECTIVE, "amusing"), translation: "خنده‌دار" };
  const second = { ...sense(VocabType.ADJECTIVE, "strange"), id: 2, translation: "عجیب، غریب" };
  expect(lessonMeanings("خنده‌دار, عجیب، غریب", [first, second])).toEqual([
    { type: VocabType.ADJECTIVE, translation: "خنده‌دار", senses: [first] },
    { type: VocabType.ADJECTIVE, translation: "عجیب، غریب", senses: [second] },
  ]);
});

test("repeated meanings keep all examples and distinct parts of speech", () => {
  const first = { ...sense(VocabType.NOUN, "a greeting"), example: "We said hello." };
  const second = { ...first, id: 2, example: "A friendly hello." };
  const third = { ...first, id: 3, type: VocabType.INTERJECTION, example: "Hello!" };
  expect(lessonMeanings("سلام، درود", [first, second])).toEqual([
    { type: VocabType.NOUN, translation: "سلام، درود", senses: [first, second] },
  ]);
  expect(lessonMeanings(null, [first, second, third])).toEqual([
    { type: VocabType.NOUN, translation: "سلام", senses: [first, second] },
    { type: VocabType.INTERJECTION, translation: "سلام", senses: [third] },
  ]);
});

test("summary-only translations survive when senses are missing or incomplete", () => {
  const greeting = sense(VocabType.INTERJECTION, "a greeting");
  const unknown = { type: VocabType.UNKNOWN, translation: "درود", senses: [] };
  expect(lessonMeanings("درود، درود", [])).toEqual([unknown]);
  expect(lessonMeanings("سلام، درود", [greeting])[0].translation).toBe("سلام، درود");
  expect(lessonMeanings("سلام، درود", [greeting, { ...greeting, type: VocabType.NOUN }]).at(-1)).toEqual(unknown);
  expect(lessonMeanings(null, [])).toEqual([]);
});

test("overlapping synonyms appear once per part of speech", () => {
  const first = { ...sense(VocabType.VERB, "to notice"), translation: "دیدن" };
  const second = { ...sense(VocabType.VERB, "to meet"), id: 2, translation: "ملاقات کردن، دیدن" };
  const rows = lessonMeanings("دیدن، ملاقات کردن", [first, second]);
  expect(rows.map((row) => row.translation)).toEqual(["دیدن", "ملاقات کردن"]);
  expect(rows[1].senses).toEqual([second]);
});
