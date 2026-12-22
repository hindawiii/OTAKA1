/**
 * Detects whether a title is predominantly Latin script so RTL layouts can
 * isolate direction as LTR while preserving parent-matched edge alignment
 * (preventing ellipsis from rendering at the start/middle of English titles).
 */
export function isLatinDominant(text: string): boolean {
  const sample = text.trim();
  if (!sample) return false;
  const latin = (sample.match(/[A-Za-z]/g) ?? []).length;
  const nonLatin = (sample.match(/[\u0600-\u06FF\u3040-\u30FF\u4E00-\u9FFF]/g) ?? []).length;
  return latin > 0 && latin >= nonLatin;
}
