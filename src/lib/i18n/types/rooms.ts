import type { GameId } from "@/components/rooms/game-catalog";
import type { RoomId } from "@/components/rooms/room-catalog";

export interface RoomsI18n {
  catalog: Record<
    RoomId,
    {
      title: string;
      shortTitle: string;
      desc: string;
      statLabel: string;
      tabs: string[];
    }
  >;
  gamesCatalog: Record<
    GameId,
    {
      title: string;
      desc: string;
      tags: string[];
    }
  >;
  gamesHub: {
    summaryGames: string;
    bestScoreLabel: string;
    learnXpLabel: string;
    filtersAria: string;
    filterAll: string;
    filterLang: string;
    filterAnime: string;
    startChallenge: string;
  };
  languageRoom: {
    aiStudioTitle: string;
    aiKindsAria: string;
    aiKinds: {
      word: string;
      sentence: string;
      grammar: string;
      example: string;
    };
    aiLevels: {
      beginner: string;
      intermediate: string;
      advanced: string;
    };
    generating: string;
    generateMore: string;
    genError: string;
    coachTitle: string;
    coachPlaceholder: string;
    coachSendAria: string;
    coachError: string;
    jpQuizBanner: string;
    enQuizBanner: string;
    startPlaying: string;
    scriptSubtabsAria: string;
    sentenceSubtabsAria: string;
    grammarSubtabsAria: string;
    practicedRatio: string;
    listenAndMarkTitle: string;
    dialogueTitle: string;
    practicedItemsLabel: string;
    bestQuizTotalLabel: string;
    masteryHint: string;
    confirmReset: string;
    cancelReset: string;
    resetBtn: string;
  };
  welcomeRoom: {
    guideTitle: string;
    guide: { title: string; text: string }[];
    quizTitle: string;
    quiz: {
      q: string;
      opts: { label: string; track: string }[];
    }[];
    showRecBtn: string;
    recPrefix: string;
    goToRoom: string;
    openSection: string;
    tracks: Record<"jp" | "en" | "drawing" | "anime" | "games", { title: string; desc: string }>;
    rulesTitle: string;
    rules: { title: string; text: string }[];
    introTitle: string;
    introCardTitle: string;
    introItems: string[];
  };
  drawingRoom: {
    lessonsTitle: string;
    lessons: { lvl: string; title: string; time: string }[];
    galleryTitle: string;
    galleryTitles: string[];
    challengesTitle: string;
    challenges: { id: string; title: string; desc: string }[];
    daysUnit: string;
    participantsCount: string;
    joinedBtn: string;
    joinBtn: string;
    levelsTitle: string;
    levelNames: string[];
  };
  quizModal: {
    jpArenaAria: string;
    enArenaAria: string;
    jpArenaTitle: string;
    enArenaTitle: string;
    backToGamesAria: string;
    changeGameTitle: string;
    muteAria: string;
    unmuteAria: string;
    soundOnTitle: string;
    soundOffTitle: string;
    closeAria: string;
    lobbyIntro: string;
    bestLabel: string;
    playNow: string;
    newRecord: string;
    wellDoneTitle: string;
    scoreLabel: string;
    accuracyLabel: string;
    maxStreakLabel: string;
    quickReview: string;
    replaySame: string;
    chooseAnother: string;
    secondsShort: string;
    pointsUnit: string;
    streakLabel: string;
    timeLeftAria: string;
    listenTitle: string;
    sentenceProgress: string;
    arrangePromptChip: string;
    hideHint: string;
    pronounceHint: string;
    listenSentence: string;
    trayPlaceholder: string;
    clearPick: string;
    checkSentence: string;
    nextSentence: string;
    showFinalResult: string;
    roundProgress: string;
    nextRound: string;
    modes: {
      kana_dash: {
        jpTitle: string;
        enTitle: string;
        jpSubtitle: string;
        enSubtitle: string;
        badge: string;
      };
      quote_builder: {
        title: string;
        subtitle: string;
        badge: string;
      };
      vocab_duel: {
        title: string;
        subtitle: string;
        badge: string;
      };
    };
  };
  miniGames: {
    closeAria: string;
    closeBtn: string;
    muteAria: string;
    unmuteAria: string;
    newRecord: string;
    pointsAddedNote: string;
    scoreLabel: string;
    accuracyLabel: string;
    attemptsLabel: string;
    bestStreakLabel: string;
    streakLabel: string;
    roundsLabel: string;
    roundValueLabel: string;
    livesRemainingAria: string;
    playAgain: string;
    gameOverTitle: string;
    extraHintBtn: string;
    audioMatch: {
      dialogAria: string;
      title: string;
      heroTitle: string;
      heroDesc: string;
      chooseLang: string;
      jpTrack: string;
      enTrack: string;
      startBtn: string;
      pairsProgress: string;
      movesProgress: string;
      timeProgress: string;
      tagSpeak: string;
      tagMeaning: string;
      cardBackMark: string;
      resultTitle: string;
      newRoundBtn: string;
    };
    listenPick: {
      dialogAria: string;
      title: string;
      heroTitle: string;
      heroDesc: string;
      chooseTrack: string;
      trackMix: string;
      trackJp: string;
      trackEn: string;
      startBtn: string;
      roundProgress: string;
      jpLabel: string;
      enLabel: string;
      listenTrigger: string;
      showResultBtn: string;
      nextRoundBtn: string;
      winTitle: string;
      outOfLivesTitle: string;
    };
    guessChar: {
      dialogAria: string;
      title: string;
      answeredSummary: string;
      revealHintAria: string;
      revealHintTitle: string;
      loadingImg: string;
      hiddenCharAlt: string;
      correctMsg: string;
      correctAnswerIs: string;
      tapImgHint: string;
      outOfHints: string;
      workLabel: string;
      nextQuestion: string;
    };
    whoSaidIt: {
      dialogAria: string;
      title: string;
      answeredSummary: string;
      correctAnswerPrefix: string;
      revealAnswerPrefix: string;
      tapHintHelp: string;
      outOfHints: string;
      workLabel: string;
      nextQuote: string;
    };
  };
}
