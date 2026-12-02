import { prisma } from "@/lib/prisma";
import { timeAgo } from "@/server/queries/dashboard";

export interface AdminNotification {
  id: string;
  kind: "review" | "attention";
  title: string;
  detail: string;
  /** Waktu relatif ("5 menit lalu"); kosong untuk ringkasan. */
  ago: string;
  href: string;
  /** Hanya untuk ulasan: rating & sumber halaman. */
  rating?: number;
  source?: { name: string; href: string };
}

export interface AdminNotifications {
  /** Jumlah ulasan yang menunggu moderasi (angka pada badge lonceng). */
  badge: number;
  items: AdminNotification[];
}

/** Ulasan menunggu + ringkasan hal yang perlu perhatian. Hanya untuk peran pengelola konten. */
export async function getAdminNotifications(): Promise<AdminNotifications> {
  const [pendingReviews, latest, umkmDrafts, articleDrafts, noPhoto] = await Promise.all([
    prisma.review.count({ where: { isApproved: false } }),
    prisma.review.findMany({
      where: { isApproved: false },
      orderBy: { createdAt: "desc" },
      take: 6,
      select: { id: true, authorName: true, rating: true, comment: true, createdAt: true, destination: { select: { name: true, slug: true } } },
    }),
    prisma.business.count({ where: { status: "DRAFT" } }),
    prisma.article.count({ where: { status: "DRAFT" } }),
    prisma.destination.count({ where: { status: "PUBLISHED", images: { none: {} } } }),
  ]);

  const items: AdminNotification[] = latest.map((r) => ({
    id: `review:${r.id}`,
    kind: "review",
    title: `Ulasan baru dari ${r.authorName}`,
    detail: r.comment.length > 90 ? `${r.comment.slice(0, 90)}…` : r.comment,
    ago: timeAgo(r.createdAt),
    href: "/admin/moderasi",
    rating: r.rating,
    source: { name: r.destination.name, href: `/destinasi/${r.destination.slug}` },
  }));

  if (pendingReviews > latest.length) {
    items.push({
      id: "review:more",
      kind: "attention",
      title: `${pendingReviews - latest.length} ulasan lainnya menunggu moderasi`,
      detail: "Buka halaman moderasi untuk melihat semuanya.",
      ago: "",
      href: "/admin/moderasi",
    });
  }
  const attention: [number, string, string][] = [
    [noPhoto, "destinasi tayang tanpa foto", "/admin/destinasi"],
    [umkmDrafts, "UMKM masih berstatus draf", "/admin/umkm"],
    [articleDrafts, "berita masih berstatus draf", "/admin/berita"],
  ];
  for (const [n, text, href] of attention) {
    if (n > 0) items.push({ id: `attention:${href}`, kind: "attention", title: `${n} ${text}`, detail: "Perlu dilengkapi atau diterbitkan.", ago: "", href });
  }

  return { badge: pendingReviews, items };
}
