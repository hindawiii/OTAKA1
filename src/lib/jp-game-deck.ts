import {
  JP_LEARNING_UNITS,
  getJpUnitText,
  type JpLearningUnit,
  type JpVocabEntry,
} from "@/components/rooms/jp-units";
import {
  LANGUAGE_CURRICULA,
  type CurriculumCharItem,
} from "@/components/rooms/language-curriculum";
import type { DashQuestion } from "@/components/rooms/quiz/quiz-bank";
import { loadRoomProgress, markItemPracticed, saveRoomProgress } from "@/lib/language-progress";
import type { SpeakLang } from "@/lib/speak";

export const JP_MISTAKES_KEY = "otaka:learn:mistakes:jp";
const MAX_STORED_MISTAKES = 40;

export interface DynamicListenOption {
  label: string;
  sub?: string;
}

export interface DynamicListenQuestion {
  id: string;
  curriculumId?: string;
  track: "jp" | "en";
  lang: SpeakLang;
  badge: string;
  badgeEn: string;
  speakText: string;
  targetDisplay: string;
  meaningAr: string;
  meaningEn: string;
  options: DynamicListenOption[];
  optionsEn?: DynamicListenOption[];
  correctIdx: number;
}

export interface DynamicAudioPairSeed {
  id: string;
  curriculumId?: string;
  native: string;
  meaning: string;
  meaningEn: string;
  speakText: string;
}

interface KanaEntry {
  id: string;
  groupKind: "hiragana" | "katakana" | "dakuten" | "katakana_compounds";
  ch: string;
  romaji: string;
  speakText: string;
  badgeAr: string;
  badgeEn: string;
}

interface UnitVocabItem {
  id: string;
  unit: JpLearningUnit;
  entry: JpVocabEntry;
}

function shuffleWithRng<T>(items: readonly T[], rng: () => number = Math.random): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Strips variant hints like "(di)" or "/ shi" so homophone kana such as じ and ぢ
 * never appear together as ambiguous options in an audio-recognition round.
 */
function canonicalSoundKey(rawRomaji: string): string {
  const base = rawRomaji.split("(")[0].split("/")[0].trim().toLowerCase();
  if (base === "wo") return "o";
  return base;
}

function cleanShortMeaning(raw: string): string {
  return raw.replace(/\s*\([^)]*\)/g, "").trim();
}

export function loadJpMistakeIds(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(JP_MISTAKES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return Array.from(
      new Set(parsed.filter((x): x is string => typeof x === "string" && x.length > 0)),
    ).slice(0, MAX_STORED_MISTAKES);
  } catch {
    return [];
  }
}

export function saveJpMistakeIds(ids: readonly string[]): void {
  if (typeof window === "undefined") return;
  try {
    const clean = Array.from(
      new Set(ids.filter((x) => typeof x === "string" && x.length > 0)),
    ).slice(0, MAX_STORED_MISTAKES);
    window.localStorage.setItem(JP_MISTAKES_KEY, JSON.stringify(clean));
  } catch {
    // Ignore storage quota or private-mode restrictions
  }
}

export function recordJpCurriculumOutcome(input: { itemId?: string; correct: boolean }): {
  newlyPracticed: boolean;
} {
  const { itemId, correct } = input;
  if (!itemId || typeof window === "undefined") {
    return { newlyPracticed: false };
  }

  const currentMistakes = loadJpMistakeIds();

  if (correct) {
    const progress = loadRoomProgress("jp");
    const alreadyPracticed = progress.practicedIds.includes(itemId);
    if (!alreadyPracticed) {
      saveRoomProgress("jp", markItemPracticed(progress, itemId));
    }
    if (currentMistakes.includes(itemId)) {
      saveJpMistakeIds(currentMistakes.filter((id) => id !== itemId));
    }
    return { newlyPracticed: !alreadyPracticed };
  }

  const nextMistakes = [itemId, ...currentMistakes.filter((id) => id !== itemId)].slice(
    0,
    MAX_STORED_MISTAKES,
  );
  saveJpMistakeIds(nextMistakes);
  return { newlyPracticed: false };
}

/**
 * Orders curriculum entries into three review tiers:
 * 1) Weak items the learner missed previously
 * 2) Unpracticed curriculum items
 * 3) Already practiced items for retention
 * Shuffles inside each tier so consecutive rounds stay varied.
 */
export function prioritizeCurriculumEntries<T extends { id: string }>(
  entries: readonly T[],
  practicedIds: ReadonlySet<string>,
  mistakeIds: ReadonlySet<string>,
  rng: () => number = Math.random,
): T[] {
  const mistakes: T[] = [];
  const unpracticed: T[] = [];
  const practiced: T[] = [];

  for (const item of entries) {
    if (mistakeIds.has(item.id)) {
      mistakes.push(item);
    } else if (!practicedIds.has(item.id)) {
      unpracticed.push(item);
    } else {
      practiced.push(item);
    }
  }

  return [
    ...shuffleWithRng(mistakes, rng),
    ...shuffleWithRng(unpracticed, rng),
    ...shuffleWithRng(practiced, rng),
  ];
}

function getAllKanaEntries(): KanaEntry[] {
  const groupMeta: Record<KanaEntry["groupKind"], { badgeAr: string; badgeEn: string }> = {
    hiragana: { badgeAr: "هيراغانا", badgeEn: "Hiragana" },
    katakana: { badgeAr: "كاتاكانا", badgeEn: "Katakana" },
    dakuten: { badgeAr: "هيراغانا مركّبة", badgeEn: "Hiragana Compounds" },
    katakana_compounds: { badgeAr: "كاتاكانا مركّبة", badgeEn: "Katakana Compounds" },
  };

  const out: KanaEntry[] = [];
  for (const group of LANGUAGE_CURRICULA.jp.scriptGroups) {
    if (
      group.id !== "hiragana" &&
      group.id !== "katakana" &&
      group.id !== "dakuten" &&
      group.id !== "katakana_compounds"
    ) {
      continue;
    }
    const meta = groupMeta[group.id];
    for (const item of group.items as CurriculumCharItem[]) {
      out.push({
        id: item.id,
        groupKind: group.id,
        ch: item.ch,
        romaji: item.romaji,
        speakText: item.speakText || item.ch,
        badgeAr: meta.badgeAr,
        badgeEn: meta.badgeEn,
      });
    }
  }
  return out;
}

function getAllUnitVocabEntries(): UnitVocabItem[] {
  return JP_LEARNING_UNITS.flatMap((unit) =>
    unit.items.map((entry) => ({
      id: entry.id,
      unit,
      entry,
    })),
  );
}

function pickKanaDistractors(
  target: KanaEntry,
  pool: readonly KanaEntry[],
  rng: () => number,
): KanaEntry[] {
  const seenSounds = new Set<string>([canonicalSoundKey(target.romaji)]);
  const seenChars = new Set<string>([target.ch]);
  const sameScript = pool.filter((item) => item.groupKind === target.groupKind);
  const candidates = shuffleWithRng(sameScript.length >= 10 ? sameScript : pool, rng);
  const chosen: KanaEntry[] = [];

  for (const item of candidates) {
    const sound = canonicalSoundKey(item.romaji);
    if (seenSounds.has(sound) || seenChars.has(item.ch)) continue;
    seenSounds.add(sound);
    seenChars.add(item.ch);
    chosen.push(item);
    if (chosen.length === 3) break;
  }

  return chosen;
}

function pickVocabDistractors(
  target: UnitVocabItem,
  pool: readonly UnitVocabItem[],
  rng: () => number,
): UnitVocabItem[] {
  const seenAr = new Set<string>([cleanShortMeaning(target.entry.ar)]);
  const seenEn = new Set<string>([cleanShortMeaning(target.entry.en).toLowerCase()]);
  const sameUnit = pool.filter((x) => x.unit.id === target.unit.id && x.id !== target.id);
  const otherUnits = pool.filter((x) => x.unit.id !== target.unit.id);
  const candidates = [...shuffleWithRng(sameUnit, rng), ...shuffleWithRng(otherUnits, rng)];
  const chosen: UnitVocabItem[] = [];

  for (const item of candidates) {
    const ar = cleanShortMeaning(item.entry.ar);
    const en = cleanShortMeaning(item.entry.en).toLowerCase();
    if (!ar || !en || seenAr.has(ar) || seenEn.has(en)) continue;
    seenAr.add(ar);
    seenEn.add(en);
    chosen.push(item);
    if (chosen.length === 3) break;
  }

  return chosen;
}

function buildKanaDashQuestion(
  target: KanaEntry,
  allKana: readonly KanaEntry[],
  rng: () => number,
): DashQuestion | null {
  const distractors = pickKanaDistractors(target, allKana, rng);
  if (distractors.length < 3) return null;

  const combined = shuffleWithRng([target, ...distractors], rng);
  const correctIdx = combined.findIndex((item) => item.id === target.id);

  return {
    id: `dyn-dash-${target.id}`,
    curriculumId: target.id,
    badge: target.badgeAr,
    badgeEn: target.badgeEn,
    prompt: "اختر النطق الصحيح للحرف الياباني",
    promptEn: "Choose the correct reading for this Japanese character",
    target: target.ch,
    speakText: target.speakText,
    options: combined.map((item) => item.romaji),
    correctIdx,
    meaningAr: `حرف ${target.ch} يُنطق (${target.romaji})`,
    meaningEn: `${target.ch} is pronounced (${target.romaji})`,
  };
}

function buildVocabDashQuestion(
  item: UnitVocabItem,
  allVocab: readonly UnitVocabItem[],
  rng: () => number,
): DashQuestion | null {
  const distractors = pickVocabDistractors(item, allVocab, rng);
  if (distractors.length < 3) return null;

  const combined = shuffleWithRng([item, ...distractors], rng);
  const correctIdx = combined.findIndex((x) => x.id === item.id);
  const unitAr = getJpUnitText(item.unit, "ar").title;
  const unitEn = getJpUnitText(item.unit, "en").title;

  const targetDisplay =
    item.entry.furigana && item.entry.furigana !== item.entry.jp
      ? `${item.entry.jp} (${item.entry.furigana})`
      : item.entry.jp;

  return {
    id: `dyn-dash-${item.id}`,
    curriculumId: item.id,
    badge: unitAr,
    badgeEn: unitEn,
    prompt: "اختر المعنى الصحيح لهذه الكلمة من المنهج",
    promptEn: "Pick the matching meaning from your Japanese path",
    target: targetDisplay,
    speakText: item.entry.speakText,
    options: combined.map((x) => cleanShortMeaning(x.entry.ar)),
    optionsEn: combined.map((x) => cleanShortMeaning(x.entry.en)),
    correctIdx,
    meaningAr: `${item.entry.jp} (${item.entry.romaji}) — ${item.entry.ar}`,
    meaningEn: `${item.entry.jp} (${item.entry.romaji}) — ${item.entry.en}`,
  };
}

export function buildDynamicJpDashDeck(
  practicedIds: ReadonlySet<string>,
  mistakeIds: ReadonlySet<string>,
  maxCards = 32,
  rng: () => number = Math.random,
): DashQuestion[] {
  const allKana = getAllKanaEntries();
  const allVocab = getAllUnitVocabEntries();

  const prioritizedKana = prioritizeCurriculumEntries(allKana, practicedIds, mistakeIds, rng);
  const prioritizedVocab = prioritizeCurriculumEntries(allVocab, practicedIds, mistakeIds, rng);

  // Interleave within mistake tier first, then unpracticed + practiced balanced across kana and vocab
  const kanaMistakes = prioritizedKana.filter((x) => mistakeIds.has(x.id));
  const vocabMistakes = prioritizedVocab.filter((x) => mistakeIds.has(x.id));
  const kanaRest = prioritizedKana.filter((x) => !mistakeIds.has(x.id));
  const vocabRest = prioritizedVocab.filter((x) => !mistakeIds.has(x.id));

  const ordered: Array<{ kind: "kana"; item: KanaEntry } | { kind: "vocab"; item: UnitVocabItem }> =
    [];

  const maxMistakes = Math.max(kanaMistakes.length, vocabMistakes.length);
  for (let i = 0; i < maxMistakes; i++) {
    if (vocabMistakes[i]) ordered.push({ kind: "vocab", item: vocabMistakes[i] });
    if (kanaMistakes[i]) ordered.push({ kind: "kana", item: kanaMistakes[i] });
  }

  const maxRest = Math.max(kanaRest.length, vocabRest.length);
  for (let i = 0; i < maxRest; i++) {
    if (kanaRest[i]) ordered.push({ kind: "kana", item: kanaRest[i] });
    if (vocabRest[i]) ordered.push({ kind: "vocab", item: vocabRest[i] });
  }

  const questions: DashQuestion[] = [];
  for (const entry of ordered) {
    if (questions.length >= maxCards) break;
    const q =
      entry.kind === "kana"
        ? buildKanaDashQuestion(entry.item, allKana, rng)
        : buildVocabDashQuestion(entry.item, allVocab, rng);
    if (q) questions.push(q);
  }

  return questions;
}

function buildKanaListenQuestion(
  target: KanaEntry,
  allKana: readonly KanaEntry[],
  rng: () => number,
): DynamicListenQuestion | null {
  const distractors = pickKanaDistractors(target, allKana, rng);
  if (distractors.length < 3) return null;

  const combined = shuffleWithRng([target, ...distractors], rng);
  const correctIdx = combined.findIndex((x) => x.id === target.id);

  return {
    id: `dyn-lp-${target.id}`,
    curriculumId: target.id,
    track: "jp",
    lang: "ja-JP",
    badge: target.badgeAr,
    badgeEn: target.badgeEn,
    speakText: target.speakText,
    targetDisplay: `${target.ch} (${target.romaji})`,
    meaningAr: `الحرف الياباني ${target.ch} يُلفظ (${target.romaji})`,
    meaningEn: `The Japanese character ${target.ch} is pronounced (${target.romaji})`,
    options: combined.map((x) => ({ label: x.ch, sub: x.romaji })),
    correctIdx,
  };
}

function buildVocabListenQuestion(
  item: UnitVocabItem,
  allVocab: readonly UnitVocabItem[],
  rng: () => number,
): DynamicListenQuestion | null {
  const distractors = pickVocabDistractors(item, allVocab, rng);
  if (distractors.length < 3) return null;

  const combined = shuffleWithRng([item, ...distractors], rng);
  const correctIdx = combined.findIndex((x) => x.id === item.id);
  const unitAr = getJpUnitText(item.unit, "ar").title;
  const unitEn = getJpUnitText(item.unit, "en").title;

  return {
    id: `dyn-lp-${item.id}`,
    curriculumId: item.id,
    track: "jp",
    lang: "ja-JP",
    badge: unitAr,
    badgeEn: unitEn,
    speakText: item.entry.speakText,
    targetDisplay:
      item.entry.furigana && item.entry.furigana !== item.entry.jp
        ? `${item.entry.jp} (${item.entry.furigana})`
        : item.entry.jp,
    meaningAr: `${item.entry.jp} (${item.entry.romaji}) — ${item.entry.ar}`,
    meaningEn: `${item.entry.jp} (${item.entry.romaji}) — ${item.entry.en}`,
    options: combined.map((x) => ({
      label: cleanShortMeaning(x.entry.ar),
      sub: x.entry.romaji,
    })),
    optionsEn: combined.map((x) => ({
      label: cleanShortMeaning(x.entry.en),
      sub: x.entry.romaji,
    })),
    correctIdx,
  };
}

export function buildDynamicJpListenPool(
  practicedIds: ReadonlySet<string>,
  mistakeIds: ReadonlySet<string>,
  count = 8,
  rng: () => number = Math.random,
): DynamicListenQuestion[] {
  const allKana = getAllKanaEntries().filter(
    (item) => item.groupKind === "hiragana" || item.groupKind === "katakana",
  );
  const allVocab = getAllUnitVocabEntries();

  const prioritizedKana = prioritizeCurriculumEntries(allKana, practicedIds, mistakeIds, rng);
  const prioritizedVocab = prioritizeCurriculumEntries(allVocab, practicedIds, mistakeIds, rng);

  const kanaTargetCount = Math.floor(count / 2);
  const vocabTargetCount = count - kanaTargetCount;

  const pickedVocab: DynamicListenQuestion[] = [];
  for (const item of prioritizedVocab) {
    if (pickedVocab.length >= vocabTargetCount) break;
    const q = buildVocabListenQuestion(item, allVocab, rng);
    if (q) pickedVocab.push(q);
  }

  const pickedKana: DynamicListenQuestion[] = [];
  for (const item of prioritizedKana) {
    if (pickedKana.length >= kanaTargetCount) break;
    const q = buildKanaListenQuestion(item, allKana, rng);
    if (q) pickedKana.push(q);
  }

  return shuffleWithRng([...pickedVocab, ...pickedKana], rng).slice(0, count);
}

export function buildDynamicJpAudioPairs(
  practicedIds: ReadonlySet<string>,
  mistakeIds: ReadonlySet<string>,
  count = 6,
  rng: () => number = Math.random,
): DynamicAudioPairSeed[] {
  const eligible = getAllUnitVocabEntries().filter(({ entry }) => {
    const ar = cleanShortMeaning(entry.ar);
    const en = cleanShortMeaning(entry.en);
    return (
      ar.length > 0 && en.length > 0 && ar.length <= 28 && en.length <= 28 && entry.jp.length <= 12
    );
  });

  const prioritized = prioritizeCurriculumEntries(eligible, practicedIds, mistakeIds, rng);
  const seenNative = new Set<string>();
  const seenAr = new Set<string>();
  const seenEn = new Set<string>();
  const pairs: DynamicAudioPairSeed[] = [];

  for (const { entry } of prioritized) {
    const ar = cleanShortMeaning(entry.ar);
    const en = cleanShortMeaning(entry.en);
    if (seenNative.has(entry.jp) || seenAr.has(ar) || seenEn.has(en.toLowerCase())) {
      continue;
    }
    seenNative.add(entry.jp);
    seenAr.add(ar);
    seenEn.add(en.toLowerCase());

    const compactNative =
      entry.furigana && entry.furigana !== entry.jp && entry.jp.length + entry.furigana.length <= 10
        ? `${entry.jp} (${entry.furigana})`
        : entry.jp;

    pairs.push({
      id: entry.id,
      curriculumId: entry.id,
      native: compactNative,
      meaning: ar,
      meaningEn: en,
      speakText: entry.speakText,
    });

    if (pairs.length >= count) break;
  }

  return pairs;
}
