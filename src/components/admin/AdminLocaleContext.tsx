import React, { createContext, useContext, useState, useEffect } from 'react';

export interface LocaleInfo {
  code: string;
  name: string;
  flag: string;
}

export const DEFAULT_LOCALES: LocaleInfo[] = [
  { code: 'ru', name: 'Русский', flag: '🇷🇺' },
  { code: 'en', name: 'English', flag: '🇬🇧' },
  { code: 'tr', name: 'Türkçe', flag: '🇹🇷' },
  { code: 'de', name: 'Deutsch', flag: '🇩🇪' },
  { code: 'es', name: 'Español', flag: '🇪🇸' },
];

interface AdminLocaleContextType {
  activeLocale: string;
  setActiveLocale: (locale: string) => void;
  availableLocales: LocaleInfo[];
  enabledLocales: string[];
  toggleLocale: (code: string) => void;
}

const AdminLocaleContext = createContext<AdminLocaleContextType | undefined>(undefined);

const ADMIN_LOCALE_STORAGE_KEY = 'admin_active_locale';
const ADMIN_ENABLED_LOCALES_KEY = 'admin_enabled_locales';

export function AdminLocaleProvider({ children }: { children: React.ReactNode }) {
  const [activeLocale, setActiveLocaleState] = useState<string>('ru');
  const [enabledLocales, setEnabledLocales] = useState<string[]>(['ru', 'en']);

  useEffect(() => {
    try {
      const savedLocale = localStorage.getItem(ADMIN_LOCALE_STORAGE_KEY);
      if (savedLocale) setActiveLocaleState(savedLocale);

      const savedEnabled = localStorage.getItem(ADMIN_ENABLED_LOCALES_KEY);
      if (savedEnabled) {
        const parsed = JSON.parse(savedEnabled);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setEnabledLocales(parsed);
        }
      }
    } catch {
      // fallback to defaults
    }
  }, []);

  const setActiveLocale = (code: string) => {
    setActiveLocaleState(code);
    try {
      localStorage.setItem(ADMIN_LOCALE_STORAGE_KEY, code);
    } catch {}
  };

  const toggleLocale = (code: string) => {
    let next: string[];
    if (enabledLocales.includes(code)) {
      if (enabledLocales.length === 1) return; // Keep at least 1
      next = enabledLocales.filter(c => c !== code);
      if (activeLocale === code) {
        setActiveLocale(next[0]);
      }
    } else {
      next = [...enabledLocales, code];
    }
    setEnabledLocales(next);
    try {
      localStorage.setItem(ADMIN_ENABLED_LOCALES_KEY, JSON.stringify(next));
    } catch {}
  };

  return (
    <AdminLocaleContext.Provider
      value={{
        activeLocale,
        setActiveLocale,
        availableLocales: DEFAULT_LOCALES,
        enabledLocales,
        toggleLocale,
      }}
    >
      {children}
    </AdminLocaleContext.Provider>
  );
}

export function useAdminLocale() {
  const ctx = useContext(AdminLocaleContext);
  if (!ctx) {
    // Fallback if rendered outside provider
    return {
      activeLocale: 'ru',
      setActiveLocale: () => {},
      availableLocales: DEFAULT_LOCALES,
      enabledLocales: ['ru', 'en'],
      toggleLocale: () => {},
    };
  }
  return ctx;
}
