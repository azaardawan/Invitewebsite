/** A phone's width in CSS px: the invitation is drawn at it, as on a guest's phone. */
const PHONE_WIDTH = 390;

/**
 * Move decorations → Phone (owner, 2026-12-08): the invitation in a phone-sized frame, as guests see it on a phone.
 * The frame holds the editor itself (`src` is this page with `framed=1`); its toolbar is drawn under the frame.
 */
export function PhoneStage({ src, caption }: { src: string; caption: string }) {
  return (
    <div data-phone-stage="" style={{ position: 'fixed', inset: 0, boxSizing: 'border-box', background: '#ece6e1', display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '14px 12px 230px', fontFamily: 'system-ui, sans-serif' }}>
      <div style={{ color: '#6b5a4f', fontSize: 13, fontWeight: 600, marginBottom: 8 }}>{caption}</div>
      <div style={{ flex: '1 1 auto', minHeight: 0, boxSizing: 'border-box', width: PHONE_WIDTH + 20, border: '10px solid #2b2b2b', borderRadius: 36, overflow: 'hidden', background: '#fff', boxShadow: '0 10px 30px rgba(0,0,0,.25)' }}>
        <iframe title={caption} src={src} data-phone-frame="" style={{ display: 'block', width: PHONE_WIDTH, height: '100%', border: 0 }} />
      </div>
    </div>
  );
}

/** This page's address in the phone frame: the same choices, with `framed=1`. */
export function framedSrc(path: string, search: Record<string, string | string[] | undefined>) {
  const sp = new URLSearchParams(Object.entries(search).flatMap(([k, v]) => (typeof v === 'string' ? [[k, v]] : [])));
  sp.set('framed', '1');
  return `${path}?${sp}`;
}
