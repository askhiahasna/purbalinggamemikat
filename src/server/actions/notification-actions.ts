"use server";

import { authorize } from "@/server/auth/dal";
import { CONTENT_ROLES } from "@/lib/auth/permissions";
import { getAdminNotifications, type AdminNotifications } from "@/server/queries/notifications";

/**
 * Dipanggil lonceng admin saat dibuka dan berkala (layout admin tidak dirender ulang di tiap navigasi,
 * jadi data tidak bisa hanya dikirim dari server saat render).
 * Hanya SUPER_ADMIN & EDITOR yang menerima notifikasi konten; peran lain mendapat daftar kosong.
 */
export async function getAdminNotificationsAction(): Promise<{ success: true; data: AdminNotifications } | { success: false; error: string }> {
  const auth = await authorize(CONTENT_ROLES);
  if (!auth.ok) {
    return { success: true, data: { badge: 0, items: [] } };
  }
  try {
    return { success: true, data: await getAdminNotifications() };
  } catch (e) {
    console.error("Gagal memuat notifikasi", e);
    return { success: false, error: "Gagal memuat notifikasi." };
  }
}
