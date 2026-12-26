import { getLocale, getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { localized } from '@/lib/localized';
import { socialLinks, whatsappHref, type ContactInfo } from '@/lib/contact-links';

/**
 * Footer (owner, 2026-12-23, the «Bahja · New Year 2027» design: mark, links, the bell and the fine print); contact details come from Admin → Website settings (loaded by the layout). The newborn
 * terms are linked once the owner has published them.
 */
export async function SiteFooter({ contact, newbornTerms = false }: { contact: ContactInfo; newbornTerms?: boolean }) {
  const t = await getTranslations('footer');
  const nav = await getTranslations('nav');
  const common = await getTranslations('common');
  const locale = await getLocale();
  const social = socialLinks(contact);
  return (
    <footer className="bh-footer">
      <div className="footer-base" id="contact">
        <div className="contact-brand">
          {/* eslint-disable-next-line @next/next/no-img-element -- the mark */}
          <img src="/album/bahja.svg" width={82} height={82} alt={common('brand')} />
          <p>{t('tagline')}</p>
        </div>
        <nav className="footer-links" aria-label={nav('menu')}>
          <Link href="/themes">{nav('themes')}</Link>
          <Link href="/#occasions">{nav('occasions')}</Link>
          <Link href="/#atelier">{nav('how')}</Link>
          <Link href="/#questions">{nav('faq')}</Link>
          <Link href="/access">{t('access')}</Link>
          <Link href="/rewards">{t('rewards')}</Link>
        </nav>
        <div className="call-desk" data-arrive>
          <Link href="/contact">
            {/* eslint-disable-next-line @next/next/no-img-element -- the bell drawing */}
            <img src="/album/emblems/bell-small.webp" width={90} height={90} alt="" loading="lazy" />
            {nav('contact')}
          </Link>
          <div className="contact-lines">
            {contact.whatsapp ? (
              <a href={whatsappHref(contact.whatsapp)} target="_blank" rel="noopener noreferrer">
                {t('whatsapp')}: <span dir="ltr">{contact.whatsapp}</span>
              </a>
            ) : null}
            {contact.phone ? (
              <a href={`tel:${contact.phone}`}>
                {t('phone')}: <span dir="ltr">{contact.phone}</span>
              </a>
            ) : null}
            {contact.email ? (
              <a href={`mailto:${contact.email}`} dir="ltr">
                {contact.email}
              </a>
            ) : null}
            {social.length ? (
              <p>
                {social.map((s) => (
                  <a key={s.key} href={s.href} target="_blank" rel="noopener noreferrer">
                    {t(s.key)}
                  </a>
                ))}
              </p>
            ) : null}
            {contact.address ? <p>{localized(contact.address, locale)}</p> : null}
          </div>
        </div>
        <div className="fineprint">
          <p>{t('rights', { year: new Date().getFullYear() })}</p>
          <nav aria-label={t('legal')}>
            <Link href="/legal/terms">{t('terms')}</Link>
            {newbornTerms ? <Link href="/legal/terms-newborn">{t('termsNewborn')}</Link> : null}
            <Link href="/legal/privacy">{t('privacy')}</Link>
            <Link href="/legal/refund">{t('refund')}</Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
