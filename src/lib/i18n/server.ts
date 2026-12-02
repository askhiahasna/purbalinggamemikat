import { cache } from "react";
import { cookies } from "next/headers";
import { LANG_COOKIE, makeT, normalizeLang, type Lang, type TFunction } from "./index";

/** Bahasa pilihan pengunjung (cookie `pm_lang`). Hanya untuk Server Component. */
export const getLang = cache(async (): Promise<Lang> => normalizeLang((await cookies()).get(LANG_COOKIE)?.value));

/** `const { t, lang } = await getT();` */
export async function getT(): Promise<{ t: TFunction; lang: Lang }> {
  const lang = await getLang();
  return { t: makeT(lang), lang };
}
