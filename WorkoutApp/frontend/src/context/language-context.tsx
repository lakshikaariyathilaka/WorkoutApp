import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getLocales } from 'expo-localization';

import { formatDate, formatShortDate } from '@/i18n/dates';
import { en, type Translations } from '@/i18n/en';
import { fi } from '@/i18n/fi';
import {
  createMovementTypeTranslator,
  createTranslator,
  type TranslateFn,
} from '@/i18n/translate';

export type Language = 'en' | 'fi';

export const LANGUAGES: { code: Language; label: string }[] = [
  { code: 'en', label: 'English' },
  { code: 'fi', label: 'Suomi' },
];

const dictionaries: Record<Language, Translations> = { en, fi };

// The phone's language if the app supports it, otherwise English.
function getDeviceLanguage(): Language {
  try {
    return getLocales()[0]?.languageCode === 'fi' ? 'fi' : 'en';
  } catch {
    return 'en';
  }
}
const STORAGE_KEY = 'language';

export type { TranslateFn };

type LanguageContextType = {
  language: Language;
  setLanguage: (language: Language) => void;
  t: TranslateFn;
  /** Translate a built-in movement type; custom types are shown as typed. */
  translateMovementType: (name: string) => string;
  /** BCP 47 locale for dates and numbers, e.g. "fi-FI". */
  locale: string;
  /** "YYYY-MM-DD" -> "7.12.2026" / "12/7/2026". */
  formatDate: (isoDate: string) => string;
  /** "YYYY-MM-DD" -> "7.12." / "12/7" (chart labels). */
  formatShortDate: (isoDate: string) => string;
};

const LanguageContext = createContext<LanguageContextType | undefined>(
  undefined
);

export function LanguageProvider({ children }: { children: ReactNode }) {
  // Start in the phone's language; a language picked in Settings overrides it.
  const [language, setLanguageState] = useState<Language>(getDeviceLanguage);

  // Restore the saved language once on startup.
  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((saved) => {
        if (saved === 'en' || saved === 'fi') setLanguageState(saved);
      })
      .catch(() => {});
  }, []);

  const setLanguage = useCallback((next: Language) => {
    setLanguageState(next);
    AsyncStorage.setItem(STORAGE_KEY, next).catch(() => {});
  }, []);

  const value = useMemo<LanguageContextType>(() => {
    const dictionary = dictionaries[language];

    const t = createTranslator(dictionary);
    const translateMovementType = createMovementTypeTranslator(dictionary);

    const locale = language === 'fi' ? 'fi-FI' : 'en-US';

    return {
      language,
      setLanguage,
      t,
      translateMovementType,
      locale,
      formatDate: (isoDate) => formatDate(isoDate, locale),
      formatShortDate: (isoDate) => formatShortDate(isoDate, locale),
    };
  }, [language, setLanguage]);

  return (
    <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
  );
}

export function useTranslation() {
  const context = useContext(LanguageContext);

  if (!context) {
    throw new Error('useTranslation must be used inside LanguageProvider');
  }

  return context;
}
