import s from './theme.module.css';

/** The brass fan over the museum's name. */
export function Fan() {
  return (
    <svg className={s.fan} viewBox="0 0 104 54" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
      <path d="M2 52a50 50 0 0 1 100 0ZM20 52a32 32 0 0 1 64 0M52 52V2M52 52 27 9M52 52 8.7 27M52 52 77 9M52 52 95.3 27" />
    </svg>
  );
}
