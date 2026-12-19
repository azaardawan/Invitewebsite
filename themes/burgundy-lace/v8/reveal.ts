import { useEffect, type RefObject } from 'react';

/**
 * v7 (owner, 2026-12-03): as the guest scrolls, each part of the invitation fades softly up into place the first time
 * it comes into view, like the other designs. Only the script hides a part (`data-bl-wait`) and only once it is
 * watching, so without JavaScript, or with reduced motion (`active = false`), everything is simply there.
 */
export function useScrollFade(root: RefObject<HTMLElement | null>, active: boolean) {
  useEffect(() => {
    const el = root.current;
    if (!active || !el || typeof IntersectionObserver === 'undefined') return;
    const parts = Array.from(el.querySelectorAll<HTMLElement>(':scope > section > *, :scope > section:not(:has(> *))'));
    const view = window.innerHeight || 800;
    const running = new Set<Animation>();
    const observer = new IntersectionObserver(
      (entries) => {
        let i = 0;
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const n = entry.target as HTMLElement;
          observer.unobserve(n);
          n.removeAttribute('data-bl-wait');
          const a = n.animate(
            [
              { opacity: 0, transform: 'translateY(26px)' },
              { opacity: 1, transform: 'none' },
            ],
            { duration: 1300, delay: 90 * i++, easing: 'cubic-bezier(.22,.61,.36,1)', fill: 'backwards' },
          );
          running.add(a);
          a.onfinish = () => running.delete(a);
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -6% 0px' },
    );
    for (const n of parts) {
      // what is already on the screen when the invitation opens rises with it (bl-rise) and is left alone
      if (n.getBoundingClientRect().top < view * 0.9) continue;
      n.setAttribute('data-bl-wait', '');
      observer.observe(n);
    }
    return () => {
      observer.disconnect();
      running.forEach((a) => a.cancel());
      for (const n of parts) n.removeAttribute('data-bl-wait');
    };
  }, [root, active]);
}
