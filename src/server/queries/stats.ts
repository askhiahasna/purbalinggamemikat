import { cached } from "@/lib/cache";
import { prisma } from "@/lib/prisma";
import { PURBALINGGA_DISTRICTS } from "@/lib/constants";

export interface HomeStat {
  value: number;
  /** Teks Indonesia (kunci terjemahan); `vars` mengisi {placeholder}. */
  label: string;
  subtext: string;
  vars?: Record<string, string | number>;
}

const norm = (s: string) => s.toLowerCase().replace(/[^a-z\s]/g, " ").replace(/\s+/g, " ").trim();

/**
 * Statistik beranda dari database (hanya konten berstatus PUBLISHED).
 * - Kecamatan = jumlah kecamatan (dari 18) yang memiliki minimal satu destinasi/kuliner/UMKM terbit.
 * - Desa Wisata & Penginapan = destinasi terbit berkategori "desa-wisata" + akomodasi terbit.
 */
async function getHomeStatsUncached(): Promise<HomeStat[]> {
  const published = { status: "PUBLISHED" as const };
  const [destinations, culinary, businesses, desaWisata, categories, dDistricts, cDistricts, bDistricts, accommodations, aDistricts] = await Promise.all([
    prisma.destination.count({ where: published }),
    prisma.culinary.count({ where: published }),
    prisma.business.count({ where: published }),
    prisma.destination.count({ where: { ...published, category: { slug: "desa-wisata" } } }),
    prisma.destination.findMany({ where: published, select: { category: { select: { name: true } } }, distinct: ["categoryId"] }),
    prisma.destination.findMany({ where: published, select: { district: true } }),
    prisma.culinary.findMany({ where: published, select: { district: true } }),
    prisma.business.findMany({ where: published, select: { district: true } }),
    prisma.accommodation.count({ where: published }),
    prisma.accommodation.findMany({ where: published, select: { district: true } }),
  ]);

  const texts = [...dDistricts, ...cDistricts, ...bDistricts, ...aDistricts].map((r) => norm(r.district));
  const covered = PURBALINGGA_DISTRICTS.filter((k) => {
    const n = norm(k);
    return texts.some((t) => new RegExp(`(^| )${n}( |$)`).test(t));
  }).length;

  const catNames = categories.map((c) => c.category.name);
  const catStat: Pick<HomeStat, "subtext" | "vars"> = !catNames.length
    ? { subtext: "Belum ada destinasi terbit" }
    : catNames.length > 3
      ? { subtext: "{names} +{more} kategori", vars: { names: catNames.slice(0, 3).join(", "), more: catNames.length - 3 } }
      : { subtext: "{names}", vars: { names: catNames.join(", ") } };

  return [
    { value: destinations, label: "Destinasi Wisata", ...catStat },
    { value: covered, label: "Kecamatan Terjangkau", subtext: "dari {n} kecamatan memiliki konten", vars: { n: PURBALINGGA_DISTRICTS.length } },
    { value: culinary + businesses, label: "Kuliner & UMKM", subtext: "{a} kuliner • {b} UMKM", vars: { a: culinary, b: businesses } },
    { value: desaWisata + accommodations, label: "Desa Wisata & Penginapan", subtext: "{a} desa wisata • {b} penginapan", vars: { a: desaWisata, b: accommodations } },
  ];
}

export const getHomeStats = cached(getHomeStatsUncached, "getHomeStats");
