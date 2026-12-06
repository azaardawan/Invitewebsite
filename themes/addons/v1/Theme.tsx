import type { ThemeProps } from '@/theme-sdk';

/**
 * Add ons have no online invitation: this page only names the order (Admin previews and the order review show the
 * separate card or the photo QR themselves).
 */
export default function AddonsTheme(props: ThemeProps) {
  const names = [props.fields.person_1_name, props.fields.person_2_name].filter(Boolean);
  return (
    <main dir={props.dir} lang={props.lang} style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', background: '#fbf3ef', color: '#6e1f33', fontFamily: 'serif', padding: 24, textAlign: 'center' }}>
      <div style={{ display: 'grid', gap: 12 }}>
        {names.length ? <h1 style={{ margin: 0, fontSize: 32 }}>{names.join(` ${props.labels.and} `)}</h1> : null}
        {props.event.date ? <p style={{ margin: 0, fontSize: 18 }}>{props.event.date.full}</p> : null}
        {props.fields.venue_name ? <p style={{ margin: 0, fontSize: 16 }}>{props.fields.venue_name}</p> : null}
      </div>
    </main>
  );
}
