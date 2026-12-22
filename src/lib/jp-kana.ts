import * as wanakana from "wanakana";

export type TargetKanaScript = "hiragana" | "katakana";

export interface JapaneseTypingTarget {
  jp: string;
  furigana?: string;
  romaji?: string;
  speakText?: string;
}

const STRIP_PUNCT_RE = /[\s。、．，・･!?！？「」『』()（）〜~-]+/g;

function stripLoosePunctuation(value: string): string {
  return value.trim().normalize("NFKC").replace(STRIP_PUNCT_RE, "");
}

/**
 * Determines whether the IME keyboard should favor Katakana (pure loanwords)
 * or Hiragana (default for kanji compounds and native vocabulary).
 */
export function detectWritingTargetScript(entry: JapaneseTypingTarget): TargetKanaScript {
  const sample = stripLoosePunctuation(entry.jp);
  if (sample.length > 0 && wanakana.isKatakana(sample)) {
    return "katakana";
  }
  return "hiragana";
}

/**
 * Converts live user keyboard input into Hiragana or Katakana using wanakana's IME mode.
 */
export function convertRomajiInput(
  value: string,
  targetScript: TargetKanaScript = "hiragana",
): string {
  if (!value) return "";
  if (targetScript === "katakana") {
    return wanakana.toKatakana(value, { IMEMode: true });
  }
  return wanakana.toHiragana(value, { IMEMode: true });
}

/**
 * Extracts normalized accepted answers (kanji script, furigana reading variants,
 * hiragana normalization, and spoken text) so keyboard learners succeed whether
 * they type kanji via OS IME or complete kana via Romaji IME.
 */
export function getAcceptedJapaneseReadings(entry: JapaneseTypingTarget): string[] {
  const candidates = new Set<string>();

  const pushVariant = (raw?: string) => {
    if (!raw) return;
    const parts = raw.split(/\s*(?:\/|·|・|\(|\)|（|）)\s*/);
    for (const part of [raw, ...parts]) {
      const cleaned = stripLoosePunctuation(part);
      if (!cleaned) continue;
      candidates.add(cleaned);
      if (wanakana.isKana(cleaned)) {
        candidates.add(wanakana.toHiragana(cleaned));
      }
    }
  };

  pushVariant(entry.jp);
  pushVariant(entry.furigana);
  pushVariant(entry.speakText);

  return [...candidates];
}

/**
 * Evaluates typed Japanese or Romaji input against all accepted readings of an entry.
 */
export function matchesJapaneseTyping(input: string, entry: JapaneseTypingTarget): boolean {
  const rawTrimmed = input.trim().normalize("NFKC");
  if (!rawTrimmed) return false;

  const accepted = new Set(getAcceptedJapaneseReadings(entry));
  const rawStripped = stripLoosePunctuation(rawTrimmed);
  if (accepted.has(rawStripped)) {
    return true;
  }

  // Convert any remaining Romaji characters (including final trailing "n" / completed syllables)
  const finalizedHiragana = stripLoosePunctuation(
    wanakana.toHiragana(rawTrimmed, { IMEMode: false }),
  );
  if (finalizedHiragana && accepted.has(finalizedHiragana)) {
    return true;
  }

  const finalizedKatakana = stripLoosePunctuation(
    wanakana.toKatakana(rawTrimmed, { IMEMode: false }),
  );
  if (finalizedKatakana && accepted.has(finalizedKatakana)) {
    return true;
  }

  if (wanakana.isKana(rawStripped) && accepted.has(wanakana.toHiragana(rawStripped))) {
    return true;
  }

  return false;
}
