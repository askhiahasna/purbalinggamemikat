import { BrandMark } from "@/components/public/brand-mark";
import { SocialLinks, isHttpUrl, type SocialMap } from "@/components/public/social-links";
import { MapPin, Phone, Mail } from "lucide-react";
import { getT } from "@/lib/i18n/server";

/** Footer: gelombang atas, identitas, deskripsi singkat, media sosial, kontak, dan hak cipta. */
export async function PublicFooter({
  siteName,
  tagline,
  logoUrl,
  socials,
  contact,
}: {
  siteName: string;
  tagline: string;
  logoUrl?: string;
  socials: SocialMap;
  contact: { address: string; phone: string; email: string };
}) {
  const { t } = await getT();
  return (
    <footer className="relative bg-transparent text-stone-300 mt-auto">
      {/* Bagian Atas Melengkung */}
      <div className="w-full overflow-hidden leading-none select-none pointer-events-none">
        <svg
          viewBox="0 0 1440 160"
          preserveAspectRatio="none"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-16 sm:h-24 lg:h-28 block"
          aria-hidden="true"
        >
          {/* Bukit Lapisan 1 (Hijau Muda Lembut di Paling Atas) */}
          <path
            d="M0,78 C240,22 470,118 760,54 C1040,-8 1250,92 1440,26 L1440,160 L0,160 Z"
            fill="#8FB889"
            opacity="0.55"
          />

          {/* Bukit Lapisan 2 (Hijau Sedang) */}
          <path
            d="M0,96 C290,48 540,128 850,68 C1120,16 1300,98 1440,46 L1440,160 L0,160 Z"
            fill="#1F563F"
          />

          {/* Bukit Lapisan 3 (Hijau Gelap Utama Footer) */}
          <path
            d="M0,114 C330,72 640,138 980,86 C1210,50 1350,104 1440,74 L1440,160 L0,160 Z"
            fill="#072219"
          />
        </svg>
      </div>

      {/* Badan Utama Footer dengan Latar Hijau Tua Menyambung dari Bukit Lapisan 3 */}
      <div className="bg-[#072219]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-16 items-start">
            {/* Identitas, deskripsi singkat, media sosial */}
            <div className="space-y-5">
              <div className="flex items-center gap-3">
                <BrandMark logoUrl={logoUrl} />
                <div>
                  <span className="font-brand text-2xl tracking-wide text-white block leading-tight">{siteName}</span>
                  <span className="text-xs uppercase tracking-widest text-secondary-300 font-semibold block font-heading">{tagline}</span>
                </div>
              </div>

              <p className="text-xs sm:text-sm text-stone-300 leading-relaxed font-body max-w-md">
                {t("Jelajahi keindahan alam, kekayaan budaya, dan potensi daerah Kabupaten Purbalingga untuk pengalaman perjalanan yang tak terlupakan.")}
              </p>

              {/* Media sosial (dari Pengaturan CMS; disembunyikan bila kosong) */}
              <div className="space-y-2">
                {Object.values(socials).some(isHttpUrl) && (
                  <p className="text-xs font-semibold uppercase tracking-wider text-secondary-400 font-heading">{t("Ikuti Kami")}</p>
                )}
                <SocialLinks links={socials} siteName={siteName} />
              </div>
            </div>

            {/* Kontak (dari Pengaturan CMS) */}
            {(contact.address || contact.phone || contact.email) && (
              <div className="space-y-3 md:justify-self-end md:max-w-sm w-full">
                <h4 className="font-heading font-semibold text-xs uppercase tracking-wider text-secondary-400">{t("Kontak Kami")}</h4>
                <ul className="space-y-2.5 text-xs sm:text-sm text-stone-300">
                  {contact.address && (
                    <li className="flex items-start gap-2.5">
                      <MapPin className="w-4 h-4 text-secondary-400 shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{contact.address}</span>
                    </li>
                  )}
                  {contact.phone && (
                    <li className="flex items-center gap-2.5">
                      <Phone className="w-4 h-4 text-secondary-400 shrink-0" aria-hidden="true" />
                      <span>{contact.phone}</span>
                    </li>
                  )}
                  {contact.email && (
                    <li className="flex items-center gap-2.5">
                      <Mail className="w-4 h-4 text-secondary-400 shrink-0" aria-hidden="true" />
                      <a href={`mailto:${contact.email}`} className="hover:text-secondary-300 transition-colors break-all">
                        {contact.email}
                      </a>
                    </li>
                  )}
                </ul>
              </div>
            )}
          </div>

          <div className="border-t border-primary-900 pt-5 text-center md:text-left text-[11px] text-stone-400">
            <p>© {new Date().getFullYear()} {t("Pemerintah Kabupaten Purbalingga. Hak Cipta Dilindungi.")}</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
