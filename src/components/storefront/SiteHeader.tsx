import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { LanguageSwitcher } from './LanguageSwitcher';
import { CurrencyChoice } from './currency';
import { MobileMenu } from './MobileMenu';
import { FavouritesButton, HeaderShell } from './HeaderShell';
import './site-chrome.css';

/**
 * The site's header (owner, 2026-12-23, the «Bahja · New Year 2027» design): the logo between two balanced wings,
 * a gilt rule under it. On the home page it starts over the opening and takes its damask as the page scrolls
 * (`HeaderShell`); on other pages it is compact from the start. `logo`: a website look's own logo instead of the mark.
 */
export async function SiteHeader({ logo }: { logo?: string } = {}) {
  const t = await getTranslations('common');
  const n = await getTranslations('nav');
  const contact = { href: '/contact', label: n('contact') };
  const menu = [
    { href: '/', label: n('home') },
    { href: '/themes', label: n('themes') },
    { href: '/#occasions', label: n('occasions') },
    { href: '/#atelier', label: n('how') },
    { href: '/#questions', label: n('faq') },
  ];
  return (
    <HeaderShell>
      <div className="mast-rule" aria-hidden="true">
        <i />
        <svg preserveAspectRatio="none" viewBox="0 0 230 32" fill="none" stroke="currentColor">
          <path d="M0 1C53 1 59 23 115 23S177 1 230 1M45 6c28 10 39 22 70 22s42-12 70-22" strokeWidth=".8" />
          <path d="M24 2q20 1 25 6Q33 8 24 2M206 2q-20 1-25 6 16 0 25-6" fill="currentColor" />
        </svg>
        <i />
      </div>
      <div className="header-wing leading">
        <MobileMenu links={menu} contact={contact} labels={{ menu: n('menu'), close: n('close'), brand: t('brand') }} />
        <nav className="main-nav" aria-label={n('menu')}>
          <Link href="/" data-nav="home">
            {n('home')}
          </Link>
          <Link href="/themes" data-nav="themes">
            {n('themes')}
          </Link>
          <Link href="/#occasions" data-nav="occasions">
            {n('occasions')}
          </Link>
        </nav>
        <FavouritesButton label={n('favourites')} />
      </div>
      <Link href="/" className="signature" aria-label={t('brand')}>
        {/* eslint-disable-next-line @next/next/no-img-element -- the mark (or a website look's logo), any shape */}
        {logo ? <img src={logo} alt={t('brand')} data-look-logo /> : <img src="/album/bahja.svg" alt={t('brand')} width={72} height={72} />}
        <span className="hallmark" aria-hidden="true">
          <b />
        </span>
        <span className="word" lang="en" aria-hidden="true">
          bahjaa
        </span>
      </Link>
      <div className="header-wing trailing">
        <nav className="main-nav" aria-label={n('help')}>
          <Link href="/#atelier" data-nav="how">
            {n('how')}
          </Link>
          <Link className="bell-link" href="/contact" data-nav="contact">
            {/* eslint-disable-next-line @next/next/no-img-element -- small drawing */}
            <img src="/album/emblems/bell-small.webp" alt="" width={29} height={29} loading="lazy" />
            {n('contact')}
          </Link>
        </nav>
        <div className="header-tools">
          <CurrencyChoice />
          <LanguageSwitcher label={t('language')} />
        </div>
      </div>
    </HeaderShell>
  );
}
