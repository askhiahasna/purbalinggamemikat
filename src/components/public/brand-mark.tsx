import Image from "next/image";
import { Compass } from "lucide-react";

/**
 * Lambang merek: logo unggahan admin (next/image) atau ikon kompas bawaan.
 * Default tanpa bingkai (gambar tampil langsung); `framed` memberi kotak berlatar untuk konteks admin.
 */
export function BrandMark({ logoUrl, className = "w-11 h-11", framed = false }: { logoUrl?: string; className?: string; framed?: boolean }) {
  const frame = framed ? "rounded-xl bg-primary-800 border border-secondary-400/50 shadow-md overflow-hidden" : "";
  return (
    <div className={`relative ${className} ${frame} flex items-center justify-center shrink-0`}>
      {logoUrl ? (
        <Image src={logoUrl} alt="" fill sizes="64px" className={`object-contain ${framed ? "p-1" : ""}`} />
      ) : (
        <Compass className={`${framed ? "w-6 h-6" : "w-full h-full"} text-secondary-400`} aria-hidden="true" />
      )}
    </div>
  );
}
