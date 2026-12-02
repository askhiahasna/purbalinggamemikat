"use client";

import * as React from "react";
import Link from "next/link";
import { Bell, MessageSquare, AlertCircle, Star, ExternalLink } from "lucide-react";
import { getAdminNotificationsAction } from "@/server/actions/notification-actions";
import type { AdminNotifications } from "@/server/queries/notifications";

const POLL_MS = 60_000;

/** Lonceng notifikasi admin: badge jumlah ulasan pending + dropdown item yang perlu perhatian. */
export function NotificationBell() {
  const [open, setOpen] = React.useState(false);
  const [data, setData] = React.useState<AdminNotifications | null>(null);
  const [error, setError] = React.useState(false);
  const rootRef = React.useRef<HTMLDivElement>(null);

  const load = React.useCallback(async () => {
    try {
      const res = await getAdminNotificationsAction();
      if (res.success) {
        setData(res.data);
        setError(false);
      } else setError(true);
    } catch {
      setError(true);
    }
  }, []);

  // Muat saat tampil, lalu berkala selama tab terlihat.
  React.useEffect(() => {
    const tick = () => {
      if (document.visibilityState === "visible") void load();
    };
    const first = window.setTimeout(tick, 0);
    const timer = window.setInterval(tick, POLL_MS);
    document.addEventListener("visibilitychange", tick);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [load]);

  // Tutup saat klik di luar / Esc.
  React.useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const badge = data?.badge ?? 0;

  return (
    <div className="relative" ref={rootRef}>
      <button
        type="button"
        aria-label={badge > 0 ? `Notifikasi, ${badge} ulasan menunggu` : "Notifikasi"}
        aria-haspopup="true"
        aria-expanded={open}
        aria-controls="admin-notifications"
        onClick={() => {
          setOpen((v) => !v);
          if (!open) void load();
        }}
        className="relative text-stone-500 hover:text-stone-800 p-2 rounded-lg hover:bg-stone-100 transition-colors cursor-pointer"
      >
        <Bell className="w-5 h-5" />
        {badge > 0 && (
          <span className="absolute -top-0.5 -right-0.5 min-w-4.5 h-4.5 px-1 rounded-full bg-secondary-500 text-primary-950 text-[10px] font-bold flex items-center justify-center ring-2 ring-white" data-testid="bell-badge">
            {badge > 99 ? "99+" : badge}
          </span>
        )}
      </button>

      {open && (
        <div
          id="admin-notifications"
          role="region"
          aria-label="Daftar notifikasi"
          className="fixed inset-x-4 top-[4.25rem] sm:absolute sm:inset-x-auto sm:right-0 sm:top-auto sm:mt-2 sm:w-96 bg-white rounded-2xl border border-stone-200 shadow-2xl z-50 overflow-hidden"
        >
          <div className="px-4 py-3 border-b border-stone-100 flex items-center justify-between">
            <h2 className="font-heading font-semibold text-sm text-stone-900">Notifikasi</h2>
            {badge > 0 && <span className="text-[11px] font-semibold text-amber-700 bg-amber-50 border border-amber-200 rounded-full px-2 py-0.5">{badge} menunggu</span>}
          </div>

          <div className="max-h-[min(26rem,70vh)] overflow-y-auto divide-y divide-stone-100">
            {!data && !error && <p className="p-5 text-xs text-stone-400 text-center">Memuat…</p>}
            {error && <p className="p-5 text-xs text-rose-600 text-center">Gagal memuat notifikasi. Coba lagi nanti.</p>}
            {data && data.items.length === 0 && (
              <p className="p-6 text-xs text-stone-400 text-center">Tidak ada yang perlu ditindaklanjuti. 🎉</p>
            )}
            {data?.items.map((n) => (
              <div key={n.id} className="hover:bg-stone-50 transition-colors">
                <Link href={n.href} onClick={() => setOpen(false)} className="flex gap-3 px-4 pt-3 pb-1.5">
                  <span className={`mt-0.5 w-8 h-8 shrink-0 rounded-full flex items-center justify-center ${n.kind === "review" ? "bg-primary-50 text-primary-800" : "bg-amber-50 text-amber-700"}`}>
                    {n.kind === "review" ? <MessageSquare className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-start justify-between gap-2">
                      <span className="text-xs font-semibold text-stone-900 leading-snug">{n.title}</span>
                      {n.ago && <span className="text-[10px] text-stone-400 shrink-0 pt-0.5">{n.ago}</span>}
                    </span>
                    {n.rating !== undefined && (
                      <span className="flex items-center gap-0.5 mt-0.5" aria-label={`Rating ${n.rating} dari 5`}>
                        {Array.from({ length: n.rating }).map((_, i) => (
                          <Star key={i} className="w-3 h-3 fill-amber-400 text-amber-400" />
                        ))}
                      </span>
                    )}
                    <span className="block text-[11px] text-stone-500 leading-relaxed mt-0.5 break-words">{n.detail}</span>
                  </span>
                </Link>
                {n.source && (
                  <Link
                    href={n.source.href}
                    target="_blank"
                    className="ml-15 mr-4 mb-2.5 inline-flex items-center gap-1 text-[11px] font-semibold text-primary-800 hover:underline"
                  >
                    Dikirim dari: {n.source.name} <ExternalLink className="w-3 h-3" aria-hidden="true" />
                  </Link>
                )}
              </div>
            ))}
          </div>

          <Link href="/admin/moderasi" onClick={() => setOpen(false)} className="block text-center text-xs font-semibold text-primary-800 hover:bg-stone-50 border-t border-stone-100 py-3">
            Buka moderasi ulasan
          </Link>
        </div>
      )}
    </div>
  );
}
