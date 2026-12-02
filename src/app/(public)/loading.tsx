import { Spinner } from "@/components/ui/spinner";
import { getT } from "@/lib/i18n/server";

// Tampil seketika saat berpindah halaman publik (navbar & footer tetap), diganti konten begitu siap.
export default async function PublicLoading() {
  const { t } = await getT();
  return (
    <div className="flex min-h-[70vh] items-center justify-center bg-primary-800 pt-24">
      <Spinner tone="light" label={t("Memuat…")} />
    </div>
  );
}
