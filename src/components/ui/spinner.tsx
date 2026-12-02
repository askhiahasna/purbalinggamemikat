/** Simbol loading: cincin berputar. Berputar tetap terlihat walau reduced-motion (diganti denyut halus lewat CSS). */
export function Spinner({ label = "Memuat…", className = "", tone = "dark" }: { label?: string; className?: string; tone?: "dark" | "light" }) {
  return (
    <div role="status" aria-live="polite" className={`flex flex-col items-center gap-4 ${className}`}>
      <span className={`pm-spinner ${tone === "light" ? "pm-spinner--light" : ""}`} aria-hidden="true" />
      <span className={`text-sm font-medium ${tone === "light" ? "text-white/90" : "text-primary-800/80"}`}>{label}</span>
    </div>
  );
}
