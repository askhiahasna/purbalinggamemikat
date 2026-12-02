"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { LANG_COOKIE, localizeDate, localizeReadTime, makeT, type Lang, type TFunction } from "@/lib/i18n";

interface LanguageContextValue {
  lang: Lang;
  t: TFunction;
  /** Tanggal hasil format server -> bahasa aktif. */
  date: (text: string) => string;
  readTime: (text: string) => string;
  setLang: (lang: Lang) => void;
  switching: boolean;
}

const LanguageContext = React.createContext<LanguageContextValue | null>(null);

/**
 * Menyediakan bahasa ke komponen klien. Sumber kebenaran = cookie `pm_lang` (dibaca server di layout);
 * mengganti bahasa menulis cookie lalu me-refresh agar Server Component ikut dirender ulang.
 */
export function LanguageProvider({ initialLang, children }: { initialLang: Lang; children: React.ReactNode }) {
  const router = useRouter();
  const [lang, setLangState] = React.useState<Lang>(initialLang);
  const [seen, setSeen] = React.useState<Lang>(initialLang);
  const [switching, startTransition] = React.useTransition();

  // Cookie bisa berubah dari tab lain / refresh server: ikuti nilai terbaru dari server.
  if (seen !== initialLang) {
    setSeen(initialLang);
    setLangState(initialLang);
  }

  const setLang = React.useCallback(
    (next: Lang) => {
      if (next === lang) return;
      try {
        document.cookie = `${LANG_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax`;
      } catch {
        /* cookie diblokir: tetap ganti untuk sesi ini */
      }
      setLangState(next);
      document.documentElement.lang = next;
      startTransition(() => router.refresh());
    },
    [lang, router]
  );

  const value = React.useMemo<LanguageContextValue>(
    () => ({ lang, t: makeT(lang), date: (s) => localizeDate(lang, s), readTime: (s) => localizeReadTime(lang, s), setLang, switching }),
    [lang, setLang, switching]
  );
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useT(): LanguageContextValue {
  const ctx = React.useContext(LanguageContext);
  if (!ctx) {
    // Di luar provider (mis. halaman admin): bahasa Indonesia, tanpa pengalih.
    return { lang: "id", t: makeT("id"), date: (s) => s, readTime: (s) => s, setLang: () => {}, switching: false };
  }
  return ctx;
}
