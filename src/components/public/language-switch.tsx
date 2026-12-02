"use client";

import { Languages } from "lucide-react";
import { useT } from "@/components/public/language-provider";
import type { Lang } from "@/lib/i18n";

const OPTIONS: { value: Lang; label: string; name: string }[] = [
  { value: "id", label: "ID", name: "Bahasa Indonesia" },
  { value: "en", label: "EN", name: "English" },
];

/** Pengalih bahasa ID / EN (segmented control). Pilihan disimpan di cookie dan diikuti seluruh halaman. */
export function LanguageSwitch({ className = "", tone = "dark" }: { className?: string; tone?: "dark" | "light" }) {
  const { lang, setLang, switching, t } = useT();
  const active = tone === "dark" ? "bg-secondary-500 text-primary-950" : "bg-primary-800 text-white";
  const idle = tone === "dark" ? "text-white/90 hover:bg-white/15" : "text-stone-700 hover:bg-stone-100";
  return (
    <div
      role="group"
      aria-label={t("Bahasa")}
      aria-busy={switching}
      className={`inline-flex items-center gap-0.5 rounded-lg border p-0.5 text-xs font-bold ${tone === "dark" ? "bg-white/10 border-white/25" : "bg-white border-stone-300"} ${className}`}
    >
      <Languages className={`w-3.5 h-3.5 mx-1 ${tone === "dark" ? "text-white/80" : "text-stone-500"}`} aria-hidden="true" />
      {OPTIONS.map((o) => (
        <button
          key={o.value}
          type="button"
          lang={o.value}
          aria-label={o.name}
          aria-pressed={lang === o.value}
          onClick={() => setLang(o.value)}
          className={`px-2 py-1 rounded-md transition-colors cursor-pointer ${lang === o.value ? active : idle}`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
