export const SITE_URL = 'https://today.zyqwax.com';

export type RouteLocale = 'tr' | 'en-us' | 'en-gb';
export type DataLocale = 'tr-TR' | 'en-US' | 'en-GB';
export type RegionCode = 'TR' | 'US' | 'GB';

export interface LocaleConfig {
  route: RouteLocale;
  dataLocale: DataLocale;
  region: RegionCode;
  langAttr: string;
  ogLocale: string;
  label: string;
  shortLabel: string;
  timeZone: string;
  brandName: string;
  brandSubtitle: string;
}

export const LOCALE_MAP: Record<RouteLocale, LocaleConfig> = {
  tr: {
    route: 'tr',
    dataLocale: 'tr-TR',
    region: 'TR',
    langAttr: 'tr',
    ogLocale: 'tr_TR',
    label: 'Türkçe (TR)',
    shortLabel: 'TR',
    timeZone: 'Europe/Istanbul',
    brandName: 'Bugün',
    brandSubtitle: 'Günün kelimesi, tarihte bugün ne oldu, günün sözü, deyimi, atasözü, bilim ve günlük bulmacalar.',
  },
  'en-us': {
    route: 'en-us',
    dataLocale: 'en-US',
    region: 'US',
    langAttr: 'en-US',
    ogLocale: 'en_US',
    label: 'English (US)',
    shortLabel: 'US',
    timeZone: 'America/New_York',
    brandName: 'Today',
    brandSubtitle: 'Word of the day, on this day in history, daily quote, idiom, etymology, science and puzzles.',
  },
  'en-gb': {
    route: 'en-gb',
    dataLocale: 'en-GB',
    region: 'GB',
    langAttr: 'en-GB',
    ogLocale: 'en_GB',
    label: 'English (UK)',
    shortLabel: 'UK',
    timeZone: 'Europe/London',
    brandName: 'Today',
    brandSubtitle: 'Word of the day, on this day in history, daily quote, idiom, etymology, science and puzzles.',
  },
};

export const ROUTE_LOCALES: RouteLocale[] = ['tr', 'en-us', 'en-gb'];

export function isRouteLocale(value: string | undefined): value is RouteLocale {
  return value === 'tr' || value === 'en-us' || value === 'en-gb';
}

export function detectRouteLocale(acceptLanguage: string | null | undefined, cookieLocale?: string): RouteLocale {
  if (cookieLocale && isRouteLocale(cookieLocale)) {
    return cookieLocale;
  }
  const header = (acceptLanguage ?? '').toLowerCase();
  if (header.includes('tr')) return 'tr';
  if (header.includes('en-gb')) return 'en-gb';
  return 'en-us';
}

export function getTodayDateForZone(timeZone: string): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date());

  const year = parts.find((p) => p.type === 'year')?.value ?? '2026';
  const month = parts.find((p) => p.type === 'month')?.value ?? '12';
  const day = parts.find((p) => p.type === 'day')?.value ?? '12';
  return `${year}-${month}-${day}`;
}

export function parseDateParts(date: string) {
  const [year, month, day] = date.split('-');
  return { year, month, day };
}

export function formatEditorialDate(date: string, cfg: LocaleConfig) {
  const [y, m, d] = date.split('-').map(Number);
  const utcDate = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));

  const weekday = new Intl.DateTimeFormat(cfg.dataLocale, {
    weekday: 'long',
    timeZone: 'UTC',
  }).format(utcDate);

  const monthName = new Intl.DateTimeFormat(cfg.dataLocale, {
    month: 'long',
    timeZone: 'UTC',
  }).format(utcDate);

  const full = new Intl.DateTimeFormat(cfg.dataLocale, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(utcDate);

  const dayOfYear = Math.floor(
    (utcDate.getTime() - Date.UTC(y, 0, 0)) / 86_400_000
  );

  return {
    dayNumber: String(d).padStart(2, '0'),
    dayRaw: d,
    weekday,
    monthName,
    year: String(y),
    full,
    dayOfYear,
    shortDisplay: `${String(d).padStart(2, '0')}-${String(m).padStart(2, '0')}-${String(y).slice(-2)}`,
  };
}

export interface UiStrings {
  nav: {
    today: string;
    play: string;
    archive: string;
    favorites: string;
    themeToggle: string;
    installApp: string;
  };
  masthead: {
    dayOfYear: (n: number) => string;
    editionLabel: string;
    prevDay: string;
    nextDay: string;
    todayHoliday: string;
    upcomingHoliday: string;
    draftBadge: string;
    reviewedBadge: string;
    moonPhase: string;
    yearProgress: string;
  };
  sections: {
    word: string;
    quote: string;
    idiom: string;
    proverb: string;
    science: string;
    etymology: string;
    geography: string;
    onThisDay: string;
    workbench: string;
  };
  labels: {
    origin: string;
    example: string;
    usage: string;
    equivalent: string;
    whyItMatters: string;
    notableFact: string;
    rootLanguage: string;
    coordinates: string;
    source: string;
    listen: string;
    stopListening: string;
    save: string;
    saved: string;
    share: string;
    events: string;
    births: string;
    deaths: string;
  };
  quiz: {
    title: string;
    streak: string;
    bestStreak: string;
    correct: string;
    incorrect: string;
    completedToday: string;
  };
  puzzle: {
    titleMath: string;
    titleLogic: string;
    placeholder: string;
    check: string;
    hint: string;
    reveal: string;
    solved: string;
    tryAgain: string;
  };
  wordGame: {
    title: string;
    hint: string;
    enter: string;
    backspace: string;
    notEnoughLetters: string;
    won: string;
    lost: string;
    copyResult: string;
    copied: string;
  };
  shareModal: {
    title: string;
    formatPost: string;
    formatStory: string;
    paperLight: string;
    paperDark: string;
    paperTerracotta: string;
    download: string;
    nativeShare: string;
    copyLink: string;
    linkCopied: string;
    shareOn: string;
    close: string;
  };
  workbenchProgress: {
    wordGame: string;
    quiz: string;
    puzzle: string;
    completeStamp: string;
  };
  archive: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    empty: string;
    editionsCount: (n: number) => string;
  };
  favorites: {
    title: string;
    subtitle: string;
    empty: string;
    all: string;
    remove: string;
    browseToday: string;
  };
  missing: {
    title: string;
    body: string;
    latestCta: string;
    archiveCta: string;
  };
}

export const UI_STRINGS: Record<RouteLocale, UiStrings> = {
  tr: {
    nav: {
      today: 'Bugün',
      play: 'Oyunlar',
      archive: 'Arşiv',
      favorites: 'Favoriler',
      themeToggle: 'Görünümü değiştir',
      installApp: 'Uygulamayı yükle',
    },
    masthead: {
      dayOfYear: (n) => `Yılın ${n}. günü`,
      editionLabel: 'Günlük Sayı',
      prevDay: 'Önceki gün',
      nextDay: 'Sonraki gün',
      todayHoliday: 'Bugün · Türkiye',
      upcomingHoliday: 'Yaklaşan özel gün',
      draftBadge: 'Taslak sayı',
      reviewedBadge: 'Doğrulanmış sayı',
      moonPhase: 'Ay evresi',
      yearProgress: 'Yıl ilerlemesi',
    },
    sections: {
      word: 'Günün kelimesi',
      quote: 'Günün sözü',
      idiom: 'Günün deyimi',
      proverb: 'Günün atasözü',
      science: 'Bilim notu',
      etymology: 'Günün etimolojisi',
      geography: 'Günün coğrafyası',
      onThisDay: 'Tarihte bugün',
      workbench: 'Günün egzersizleri',
    },
    labels: {
      origin: 'Köken',
      example: 'Örnek cümle',
      usage: 'Kullanım bağlamı',
      equivalent: 'İngilizce karşılığı',
      whyItMatters: 'Neden önemli',
      notableFact: 'Dikkat çeken not',
      rootLanguage: 'Kök dil',
      coordinates: 'Konum',
      source: 'Kaynak',
      listen: 'Dinle',
      stopListening: 'Durdur',
      save: 'Kaydet',
      saved: 'Kaydedildi',
      share: 'Kart paylaş',
      events: 'Olaylar',
      births: 'Doğumlar',
      deaths: 'Ölümler',
    },
    quiz: {
      title: 'Günün sorusu',
      streak: 'Seri',
      bestStreak: 'En iyi',
      correct: 'Doğru yanıt',
      incorrect: 'Yanlış yanıt',
      completedToday: 'Bugünün sorusu tamamlandı',
    },
    puzzle: {
      titleMath: 'Matematik bulmacası',
      titleLogic: 'Mantık bulmacası',
      placeholder: 'Yanıtını yaz',
      check: 'Kontrol et',
      hint: 'İpucu',
      reveal: 'Çözümü göster',
      solved: 'Doğru çözüm',
      tryAgain: 'Tekrar dene',
    },
    wordGame: {
      title: '5 harfli kelime oyunu',
      hint: 'İpucu göster',
      enter: 'Gönder',
      backspace: 'Sil',
      notEnoughLetters: '5 harf girmelisin',
      won: 'Kelimeyi buldun',
      lost: 'Günün kelimesi',
      copyResult: 'Sonucu kopyala',
      copied: 'Kopyalandı',
    },
    shareModal: {
      title: 'Paylaşım kartı',
      formatPost: 'Gönderi (4:5)',
      formatStory: 'Hikaye (9:16)',
      paperLight: 'Tebeşir',
      paperDark: 'Karbon',
      paperTerracotta: 'Kobalt',
      download: 'PNG indir',
      nativeShare: 'Paylaş',
      copyLink: 'Linki kopyala',
      linkCopied: 'Kopyalandı',
      shareOn: 'Platformda paylaş',
      close: 'Kapat',
    },
    workbenchProgress: {
      wordGame: 'Kelime',
      quiz: 'Quiz',
      puzzle: 'Bulmaca',
      completeStamp: 'Günün sayısı tamamlandı',
    },
    archive: {
      title: 'Sayı arşivi',
      subtitle: 'Geçmiş günlerin kelimeleri, deyimleri, bilim ve tarih notları',
      searchPlaceholder: 'Kelime, deyim, yazar veya yer ara',
      empty: 'Aramana uyan bir sayı bulunamadı',
      editionsCount: (n) => `${n} sayı yayında`,
    },
    favorites: {
      title: 'Kaydedilenler',
      subtitle: 'Bu cihazda saklanan favori içeriklerin',
      empty: 'Henüz kaydedilmiş içerik yok',
      all: 'Tümü',
      remove: 'Kaldır',
      browseToday: 'Bugünün sayısına dön',
    },
    missing: {
      title: 'Bu günün sayısı henüz hazırlanıyor',
      body: 'Seçtiğin tarih için içerik henüz yayınlanmadı. En güncel sayıyı veya arşivi inceleyebilirsin.',
      latestCta: 'En güncel sayıya git',
      archiveCta: 'Arşive göz at',
    },
  },
  'en-us': {
    nav: {
      today: 'Today',
      play: 'Play',
      archive: 'Archive',
      favorites: 'Saved',
      themeToggle: 'Toggle appearance',
      installApp: 'Install app',
    },
    masthead: {
      dayOfYear: (n) => `Day ${n} of the year`,
      editionLabel: 'Daily Edition',
      prevDay: 'Previous day',
      nextDay: 'Next day',
      todayHoliday: 'Today · United States',
      upcomingHoliday: 'Upcoming observance',
      draftBadge: 'Draft edition',
      reviewedBadge: 'Verified edition',
      moonPhase: 'Lunar phase',
      yearProgress: 'Year progress',
    },
    sections: {
      word: 'Word of the day',
      quote: 'Quote of the day',
      idiom: 'Idiom of the day',
      proverb: 'Proverb of the day',
      science: 'Science brief',
      etymology: 'Etymology',
      geography: 'Geography',
      onThisDay: 'On this day',
      workbench: 'Daily workbench',
    },
    labels: {
      origin: 'Origin',
      example: 'In a sentence',
      usage: 'Context',
      equivalent: 'Turkish parallel',
      whyItMatters: 'Why it matters',
      notableFact: 'Field note',
      rootLanguage: 'Root language',
      coordinates: 'Coordinates',
      source: 'Source',
      listen: 'Listen',
      stopListening: 'Stop',
      save: 'Save',
      saved: 'Saved',
      share: 'Share card',
      events: 'Events',
      births: 'Births',
      deaths: 'Deaths',
    },
    quiz: {
      title: 'Daily quiz',
      streak: 'Streak',
      bestStreak: 'Best',
      correct: 'Correct answer',
      incorrect: 'Not quite',
      completedToday: 'Completed for this edition',
    },
    puzzle: {
      titleMath: 'Math puzzle',
      titleLogic: 'Logic puzzle',
      placeholder: 'Enter answer',
      check: 'Check',
      hint: 'Hint',
      reveal: 'Show solution',
      solved: 'Solved',
      tryAgain: 'Try again',
    },
    wordGame: {
      title: 'Five-letter word game',
      hint: 'Show hint',
      enter: 'Enter',
      backspace: 'Del',
      notEnoughLetters: 'Enter 5 letters',
      won: 'Solved',
      lost: 'Answer',
      copyResult: 'Copy grid',
      copied: 'Copied',
    },
    shareModal: {
      title: 'Share card',
      formatPost: 'Post (4:5)',
      formatStory: 'Story (9:16)',
      paperLight: 'Chalk',
      paperDark: 'Carbon',
      paperTerracotta: 'Cobalt',
      download: 'Download PNG',
      nativeShare: 'Share',
      copyLink: 'Copy link',
      linkCopied: 'Copied',
      shareOn: 'Share directly',
      close: 'Close',
    },
    workbenchProgress: {
      wordGame: 'Word game',
      quiz: 'Quiz',
      puzzle: 'Puzzle',
      completeStamp: 'Edition complete',
    },
    archive: {
      title: 'Edition archive',
      subtitle: 'Browse past daily words, idioms, science briefs and history',
      searchPlaceholder: 'Search words, idioms, authors or places',
      empty: 'No matching editions found',
      editionsCount: (n) => `${n} edition(s) published`,
    },
    favorites: {
      title: 'Saved items',
      subtitle: 'Bookmarks stored locally on this device',
      empty: 'No saved items yet',
      all: 'All',
      remove: 'Remove',
      browseToday: 'Back to today',
    },
    missing: {
      title: 'This edition is still being prepared',
      body: 'No content has been published for this date yet. You can read the latest edition or browse the archive.',
      latestCta: 'Open latest edition',
      archiveCta: 'Browse archive',
    },
  },
  'en-gb': {
    nav: {
      today: 'Today',
      play: 'Play',
      archive: 'Archive',
      favorites: 'Saved',
      themeToggle: 'Toggle appearance',
      installApp: 'Install app',
    },
    masthead: {
      dayOfYear: (n) => `Day ${n} of the year`,
      editionLabel: 'Daily Edition',
      prevDay: 'Previous day',
      nextDay: 'Next day',
      todayHoliday: 'Today · United Kingdom',
      upcomingHoliday: 'Upcoming observance',
      draftBadge: 'Draft edition',
      reviewedBadge: 'Verified edition',
      moonPhase: 'Lunar phase',
      yearProgress: 'Year progress',
    },
    sections: {
      word: 'Word of the day',
      quote: 'Quote of the day',
      idiom: 'Idiom of the day',
      proverb: 'Proverb of the day',
      science: 'Science brief',
      etymology: 'Etymology',
      geography: 'Geography',
      onThisDay: 'On this day',
      workbench: 'Daily workbench',
    },
    labels: {
      origin: 'Origin',
      example: 'In a sentence',
      usage: 'Context',
      equivalent: 'Turkish parallel',
      whyItMatters: 'Why it matters',
      notableFact: 'Field note',
      rootLanguage: 'Root language',
      coordinates: 'Coordinates',
      source: 'Source',
      listen: 'Listen',
      stopListening: 'Stop',
      save: 'Save',
      saved: 'Saved',
      share: 'Share card',
      events: 'Events',
      births: 'Births',
      deaths: 'Deaths',
    },
    quiz: {
      title: 'Daily quiz',
      streak: 'Streak',
      bestStreak: 'Best',
      correct: 'Correct answer',
      incorrect: 'Not quite',
      completedToday: 'Completed for this edition',
    },
    puzzle: {
      titleMath: 'Maths puzzle',
      titleLogic: 'Logic puzzle',
      placeholder: 'Enter answer',
      check: 'Check',
      hint: 'Hint',
      reveal: 'Show solution',
      solved: 'Solved',
      tryAgain: 'Try again',
    },
    wordGame: {
      title: 'Five-letter word game',
      hint: 'Show hint',
      enter: 'Enter',
      backspace: 'Del',
      notEnoughLetters: 'Enter 5 letters',
      won: 'Solved',
      lost: 'Answer',
      copyResult: 'Copy grid',
      copied: 'Copied',
    },
    shareModal: {
      title: 'Share card',
      formatPost: 'Post (4:5)',
      formatStory: 'Story (9:16)',
      paperLight: 'Chalk',
      paperDark: 'Carbon',
      paperTerracotta: 'Cobalt',
      download: 'Download PNG',
      nativeShare: 'Share',
      copyLink: 'Copy link',
      linkCopied: 'Copied',
      shareOn: 'Share directly',
      close: 'Close',
    },
    workbenchProgress: {
      wordGame: 'Word game',
      quiz: 'Quiz',
      puzzle: 'Puzzle',
      completeStamp: 'Edition complete',
    },
    archive: {
      title: 'Edition archive',
      subtitle: 'Browse past daily words, idioms, science briefs and history',
      searchPlaceholder: 'Search words, idioms, authors or places',
      empty: 'No matching editions found',
      editionsCount: (n) => `${n} edition(s) published`,
    },
    favorites: {
      title: 'Saved items',
      subtitle: 'Bookmarks stored locally on this device',
      empty: 'No saved items yet',
      all: 'All',
      remove: 'Remove',
      browseToday: 'Back to today',
    },
    missing: {
      title: 'This edition is still being prepared',
      body: 'No content has been published for this date yet. You may read the latest edition or browse the archive.',
      latestCta: 'Open latest edition',
      archiveCta: 'Browse archive',
    },
  },
};
