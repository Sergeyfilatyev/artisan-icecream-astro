import ru from './ru.json';
import en from './en.json';

export const languages = {
  ru: 'Русский',
  en: 'English',
} as const;

export type Lang = keyof typeof languages;
export const defaultLang: Lang = 'ru';

export const translations = { ru, en } as const;

export function useTranslations(lang: Lang) {
  return function t<K1 extends keyof typeof ru, K2 extends keyof (typeof ru)[K1]>(
    section: K1,
    key: K2
  ): string {
    const dict = translations[lang] || translations[defaultLang];
    const sectionObj = dict[section] as Record<string, string>;
    if (sectionObj && key in sectionObj) {
      return sectionObj[key as string];
    }
    // Fallback to default
    const fallbackSec = translations[defaultLang][section] as Record<string, string>;
    return (fallbackSec && fallbackSec[key as string]) || String(key);
  };
}

export function getLangFromUrl(url: URL): Lang {
  const [, lang] = url.pathname.split('/');
  if (lang in languages) return lang as Lang;
  return defaultLang;
}
