"use client";

import * as React from "react";
import Link from "next/link";
import { Check, Star, Pencil, Trash2, ExternalLink, X, Send } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { approveReviewAction, deleteReviewAction, updateReviewAction } from "@/server/actions/content-actions";
import type { ActionResult } from "@/server/actions/cms-actions";

export interface ModerationReview {
  id: string;
  destination: string;
  destinationSlug: string;
  author: string;
  rating: number;
  date: string;
  comment: string;
  approved: boolean;
}

export function ReviewModeration({ reviews }: { reviews: ModerationReview[] }) {
  const [pending, startTransition] = React.useTransition();
  const [notice, setNotice] = React.useState<{ ok: boolean; text: string } | null>(null);
  const [editing, setEditing] = React.useState<ModerationReview | null>(null);
  const [form, setForm] = React.useState({ authorName: "", rating: 5, comment: "" });

  const run = (p: () => Promise<ActionResult>, okText: string, after?: () => void) => {
    setNotice(null);
    startTransition(async () => {
      const res = await p();
      setNotice({ ok: res.success, text: res.success ? okText : res.error });
      if (res.success) after?.();
    });
  };

  const openEdit = (r: ModerationReview) => {
    setEditing(r);
    setForm({ authorName: r.author, rating: r.rating, comment: r.comment });
    setNotice(null);
  };

  const pendingCount = reviews.filter((r) => !r.approved).length;
  const field = "w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-lg text-xs text-stone-900 focus:outline-none focus:border-primary-800";

  return (
    <div className="space-y-6">
      <div className="border-b border-stone-200 pb-5">
        <Badge variant="primary" className="mb-1 text-[11px]">
          Ulasan Pengunjung
        </Badge>
        <h1 className="font-editorial text-3xl font-bold text-primary-950">Moderasi Ulasan Pengunjung</h1>
        <p className="text-xs text-stone-500 font-body">
          Setujui, ubah, atau hapus ulasan yang dikirim pengunjung. {pendingCount > 0 ? `${pendingCount} ulasan menunggu persetujuan.` : "Tidak ada ulasan yang menunggu."}
        </p>
      </div>

      {notice && (
        <div role="status" className={`p-3 rounded-lg border text-xs ${notice.ok ? "bg-emerald-50 border-emerald-200 text-emerald-800" : "bg-rose-50 border-rose-200 text-rose-800"}`}>
          {notice.text}
        </div>
      )}

      <div className="space-y-4">
        {reviews.length === 0 && <p className="text-xs text-stone-400 text-center py-10">Belum ada ulasan.</p>}
        {reviews.map((rev) => (
          <div key={rev.id} className="bg-white p-5 sm:p-6 rounded-2xl border border-stone-200 shadow-xs space-y-4">
            <div className="space-y-2 min-w-0">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                <div className="flex items-center text-amber-400" aria-label={`Rating ${rev.rating} dari 5`}>
                  {Array.from({ length: rev.rating }).map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <span className="text-xs text-stone-400">{rev.date}</span>
                {rev.approved ? (
                  <span className="bg-emerald-50 text-emerald-700 text-[11px] font-bold px-2.5 py-0.5 rounded-lg border border-emerald-200">✓ Disetujui</span>
                ) : (
                  <span className="bg-amber-50 text-amber-700 text-[11px] font-bold px-2.5 py-0.5 rounded-lg border border-amber-200">Menunggu</span>
                )}
              </div>

              <p className="font-heading font-semibold text-sm text-stone-900">{rev.author}</p>
              <p className="text-xs text-stone-600 font-body leading-relaxed break-words">&quot;{rev.comment}&quot;</p>

              {/* Sumber: halaman destinasi tempat ulasan dikirim */}
              <p className="text-[11px] text-stone-500 flex flex-wrap items-center gap-1.5">
                Dikirim dari halaman:
                <Link
                  href={`/destinasi/${rev.destinationSlug}`}
                  target="_blank"
                  className="inline-flex items-center gap-1 font-semibold text-primary-800 hover:underline"
                >
                  {rev.destination}
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                  <span className="sr-only">(buka di tab baru)</span>
                </Link>
                <span className="text-stone-400">/destinasi/{rev.destinationSlug}</span>
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-stone-100">
              {!rev.approved && (
                <button
                  type="button"
                  disabled={pending}
                  onClick={() => run(() => approveReviewAction(rev.id), "Ulasan disetujui dan tayang.")}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-xs cursor-pointer disabled:opacity-50"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Setujui</span>
                </button>
              )}
              <button
                type="button"
                disabled={pending}
                onClick={() => openEdit(rev)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white hover:bg-stone-50 text-stone-700 text-xs font-semibold border border-stone-300 cursor-pointer disabled:opacity-50"
              >
                <Pencil className="w-3.5 h-3.5" />
                <span>Edit</span>
              </button>
              <button
                type="button"
                disabled={pending}
                onClick={() => confirm(`Hapus ulasan dari "${rev.author}" secara permanen?`) && run(() => deleteReviewAction(rev.id), "Ulasan dihapus.")}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold border border-rose-200 cursor-pointer disabled:opacity-50"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Hapus</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="edit-ulasan-judul">
          <div className="bg-white rounded-3xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-5 sm:p-6 space-y-4 shadow-2xl border border-stone-200">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <h3 id="edit-ulasan-judul" className="font-heading font-bold text-base text-stone-900">
                Edit Ulasan
              </h3>
              <button type="button" onClick={() => setEditing(null)} className="text-stone-400 hover:text-stone-700 cursor-pointer" aria-label="Tutup">
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-[11px] text-stone-500">
              Untuk halaman <strong className="text-stone-700">{editing.destination}</strong>. Status persetujuan tidak berubah.
            </p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const id = editing.id;
                run(() => updateReviewAction(id, form), "Ulasan diperbarui.", () => setEditing(null));
              }}
              className="space-y-4 text-xs"
            >
              <div>
                <label htmlFor="rev-name" className="block font-semibold text-stone-700 mb-1">
                  Nama
                </label>
                <input id="rev-name" required minLength={2} maxLength={80} value={form.authorName} onChange={(e) => setForm({ ...form, authorName: e.target.value })} className={field} />
              </div>
              <div>
                <label htmlFor="rev-rating" className="block font-semibold text-stone-700 mb-1">
                  Rating
                </label>
                <select id="rev-rating" value={form.rating} onChange={(e) => setForm({ ...form, rating: Number(e.target.value) })} className={field}>
                  {[5, 4, 3, 2, 1].map((n) => (
                    <option key={n} value={n}>
                      {"★".repeat(n)} ({n})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="rev-comment" className="block font-semibold text-stone-700 mb-1">
                  Isi ulasan <span className="font-normal text-stone-400">({form.comment.length}/1500)</span>
                </label>
                <textarea id="rev-comment" required minLength={5} maxLength={1500} rows={5} value={form.comment} onChange={(e) => setForm({ ...form, comment: e.target.value })} className={field} />
              </div>
              <div className="pt-3 border-t border-stone-100 flex items-center justify-end gap-2">
                <Button type="button" variant="outline" size="sm" onClick={() => setEditing(null)}>
                  Batal
                </Button>
                <Button type="submit" variant="secondary" size="sm" disabled={pending}>
                  <Send className="w-3.5 h-3.5 mr-1" />
                  {pending ? "Menyimpan..." : "Simpan Perubahan"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
