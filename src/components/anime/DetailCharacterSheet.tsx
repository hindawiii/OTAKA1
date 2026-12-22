import { ArrowUpLeft, Volume2 } from "lucide-react";
import { isSafeExternalUrl, stripHtmlDescription, type AniCharacterEdge } from "@/lib/anilist";
import { useI18n } from "@/lib/i18n";
import { AnimeSheet, ExternalButton, MediaCoverImage } from "./AnimeShared";

function sanitizeCharacterBio(raw: string | null | undefined): string {
  if (!raw) return "";
  // Strip AniList spoiler blocks (~! ... !~) before rendering plain bio text.
  const withoutSpoilers = raw.replace(/~![\s\S]*?!~/g, " ");
  return stripHtmlDescription(withoutSpoilers)
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export interface DetailCharacterSheetProps {
  selectedChar: AniCharacterEdge | null;
  onClose: () => void;
  speakJapaneseTitle: (text: string) => void;
}

export function DetailCharacterSheet({
  selectedChar,
  onClose,
  speakJapaneseTitle,
}: DetailCharacterSheetProps) {
  const { dict } = useI18n();
  const ad = dict.anime.detail;

  const charBio = selectedChar ? sanitizeCharacterBio(selectedChar.node.description) : "";
  const roleText = selectedChar
    ? selectedChar.role === "MAIN"
      ? ad.roleMain
      : ad.roleSupporting
    : "";
  const va = selectedChar?.voiceActors?.[0];

  return (
    <AnimeSheet
      open={Boolean(selectedChar)}
      title={ad.characterSheetTitle}
      closeAria={ad.closeAria}
      onClose={onClose}
    >
      {selectedChar && (
        <div className="ams-char-sheet">
          <div className="ams-char-sheet-head">
            <MediaCoverImage
              src={selectedChar.node.image?.large || selectedChar.node.image?.medium}
              alt={selectedChar.node.name.full}
              fallbackLabel={selectedChar.node.name.full}
              className="ams-char-sheet-portrait"
            />
            <div className="ams-char-sheet-id">
              <span className="ams-char-sheet-role">{roleText}</span>
              <h4 className="ams-char-sheet-name" dir="auto">
                {selectedChar.node.name.full}
              </h4>
              {selectedChar.node.name.native && (
                <div className="ams-char-sheet-native-row">
                  <span className="ams-char-sheet-native" lang="ja" dir="auto">
                    {selectedChar.node.name.native}
                  </span>
                  <button
                    type="button"
                    className="ams-detail-speak-btn"
                    onClick={() => speakJapaneseTitle(selectedChar.node.name.native!)}
                    aria-label={ad.listenTitleAria}
                    title={ad.listenTitleAria}
                  >
                    <Volume2 size={14} aria-hidden="true" />
                  </button>
                </div>
              )}
              {isSafeExternalUrl(selectedChar.node.siteUrl) && (
                <ExternalButton href={selectedChar.node.siteUrl} variant="ghost">
                  {ad.characterAnilistBtn}
                </ExternalButton>
              )}
            </div>
          </div>

          <div className="ams-char-sheet-bio" dir="auto">
            {charBio || ad.characterBioEmpty}
          </div>

          {va && (
            <div className="ams-char-sheet-va">
              <div className="ams-char-sheet-va-label">{ad.vaSectionLabel}</div>
              <div className="ams-char-sheet-va-row">
                <MediaCoverImage
                  src={va.image?.medium}
                  alt={va.name.full}
                  fallbackLabel={va.name.full}
                  className="ams-char-sheet-va-avatar"
                />
                <div className="ams-char-sheet-va-info">
                  <div className="ams-char-sheet-va-name" dir="auto">
                    {va.name.full}
                  </div>
                  {va.name.native && (
                    <div className="ams-char-sheet-native-row">
                      <span className="ams-char-sheet-native" lang="ja" dir="auto">
                        {va.name.native}
                      </span>
                      <button
                        type="button"
                        className="ams-detail-speak-btn"
                        onClick={() => speakJapaneseTitle(va.name.native!)}
                        aria-label={ad.listenTitleAria}
                        title={ad.listenTitleAria}
                      >
                        <Volume2 size={13} aria-hidden="true" />
                      </button>
                    </div>
                  )}
                  {va.languageV2 && <span className="ams-char-sheet-va-lang">{va.languageV2}</span>}
                </div>
                {isSafeExternalUrl(va.siteUrl) && (
                  <a
                    href={va.siteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ams-char-sheet-va-link"
                    aria-label={ad.vaAnilistBtn}
                  >
                    <ArrowUpLeft size={15} className="ogd-rtl-flip" aria-hidden="true" />
                  </a>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </AnimeSheet>
  );
}
