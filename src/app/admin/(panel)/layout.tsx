import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminShell } from "@/components/admin/admin-shell";
import { getSiteSettings } from "@/server/queries/settings";
import { getSession } from "@/server/auth/dal";

export const dynamic = "force-dynamic";

// Panel admin tidak boleh diindeks mesin pencari.
export const metadata: Metadata = {
  title: "Panel Admin",
  robots: { index: false, follow: false },
};

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getSession();
  if (!user) redirect("/admin/login");

  const settings = await getSiteSettings();

  return (
    <AdminShell user={user} siteName={settings.siteName || "Purbalingga Memikat"} logoUrl={settings.logoUrl || undefined}>
      {children}
    </AdminShell>
  );
}
