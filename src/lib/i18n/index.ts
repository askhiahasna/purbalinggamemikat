import { EN } from "./en";

/** Bahasa antarmuka publik. Bahasa Indonesia = bawaan; teks yang belum punya padanan tetap tampil dalam bahasa Indonesia. */
export const LANGS = ["id", "en"] as const;
export type Lang = (typeof LANGS)[number];
export const LANG_COOKIE = "pm_lang";
export const DEFAULT_LANG: Lang = "id";

export function normalizeLang(v: unknown): Lang {
  return v === "en" ? "en" : "id";
}

export type TFunction = (text: string, vars?: Record<string, string | number>) => string;

/**
 * Kunci terjemahan = teks Indonesia aslinya. `{nama}` pada teks diganti nilai dari `vars`.
 * Hanya teks UI statis; isi dari database (nama destinasi, berita, dll.) tidak diterjemahkan.
 */
export function makeT(lang: Lang): TFunction {
  return (text, vars) => {
    let out = lang === "en" ? (EN[text] ?? text) : text;
    if (vars) for (const [k, v] of Object.entries(vars)) out = out.split(`{${k}}`).join(String(v));
    return out;
  };
}

const MONTHS_EN: Record<string, string> = {
  Januari: "January", Februari: "February", Maret: "March", April: "April", Mei: "May", Juni: "June",
  Juli: "July", Agustus: "August", September: "September", Oktober: "October", November: "November", Desember: "December",
};

/** Tanggal hasil format id-ID dari server ("20 November 2026", "12–14 Agustus 2026") -> nama bulan Inggris. */
export function localizeDate(lang: Lang, text: string): string {
  if (lang !== "en") return text;
  return text.replace(/\b(Januari|Februari|Maret|April|Mei|Juni|Juli|Agustus|September|Oktober|November|Desember)\b/g, (m) => MONTHS_EN[m] ?? m);
}

/** "3 menit" (hitungan baca dari server) -> "3 min read" / "3 menit baca". */
export function localizeReadTime(lang: Lang, text: string): string {
  const m = /^(\d+)\s*menit/.exec(text);
  if (!m) return text;
  return lang === "en" ? `${m[1]} min read` : `${m[1]} menit baca`;
}
