import { BrandMark } from "@/components/public/brand-mark";
import { SocialLinks, isHttpUrl, type SocialMap } from "@/components/public/social-links";
import { MapPin, Phone, Mail } from "lucide-react";
import { getT } from "@/lib/i18n/server";

/** Footer minimalis: identitas, deskripsi singkat, media sosial, kontak, dan hak cipta. */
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
    <footer className="bg-primary-950 text-stone-300 mt-auto border-t border-primary-900/70">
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
    </footer>
  );
}
