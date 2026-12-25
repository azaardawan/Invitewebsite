'use client';

import { useEffect, useRef, useState } from 'react';
import { Link } from '@/i18n/navigation';
import { CurrencySwitcher } from './currency';

/**
 * The phone menu: a sheet of writing paper with the seal (a native modal dialog, so focus stays inside; Escape closes it).
 * Closes after choosing a link, and when the window grows to a computer's width.
 */
export function MobileMenu({
  links,
  contact,
  labels,
}: {
  links: { href: string; label: string }[];
  contact: { href: string; label: string };
  labels: { menu: string; close: string; brand: string };
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  useEffect(() => {
    const wide = matchMedia('(min-width: 1001px)');
    const on = () => wide.matches && setOpen(false);
    wide.addEventListener('change', on);
    return () => wide.removeEventListener('change', on);
  }, []);
  const close = () => setOpen(false);
  return (
    <>
      <button type="button" className="menu-button" aria-label={labels.menu} aria-expanded={open} aria-haspopup="dialog" onClick={() => setOpen(true)}>
        <span />
        <span />
      </button>
      <dialog ref={ref} className="bh-menu" aria-label={labels.menu} onClose={close}>
        {open ? (
          <div className="menu-sheet">
            <button type="button" className="close-menu" aria-label={labels.close} onClick={close} autoFocus>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="m6 6 12 12M18 6 6 18" />
              </svg>
            </button>
            {/* eslint-disable-next-line @next/next/no-img-element -- the gold seal */}
            <img className="menu-seal" src="/album/seal.webp" width={78} height={73} alt="" />
            <nav aria-label={labels.menu}>
              {links.map((l) => (
                <Link key={l.href} href={l.href} onClick={close}>
                  {l.label}
                </Link>
              ))}
              <Link className="bell-link" href={contact.href} onClick={close}>
                {/* eslint-disable-next-line @next/next/no-img-element -- small drawing */}
                <img src="/album/emblems/bell-small.webp" alt="" width={34} height={34} />
                {contact.label}
              </Link>
            </nav>
            <div className="menu-currency">
              <CurrencySwitcher />
            </div>
            <Link href="/" className="dark-mark" aria-label={labels.brand} onClick={close} />
          </div>
        ) : null}
      </dialog>
    </>
  );
}
