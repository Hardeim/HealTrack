/* Logo HealTrack — portado de HT_LOGO (app.js).
   Prop size: 'xl' | 'lg' | 'sm' | undefined */
export default function Logo({ size }) {
  return (
    <span className={`ht-logo ${size ? 'ht-logo-' + size : ''}`} aria-label="HealTrack">
      <span className="ht-heal">He</span>
      <svg className="ht-heart" viewBox="0 0 24 24" fill="#3B82F6" aria-hidden="true">
        <path d="M12 21s-8-5.5-8-11.5A5 5 0 0 1 12 6a5 5 0 0 1 8 3.5C20 15.5 12 21 12 21z" />
      </svg>
      <span className="ht-heal">l</span>
      <span className="ht-track">Tr</span>
      <svg className="ht-heart" viewBox="0 0 24 24" fill="#FB6A5C" aria-hidden="true">
        <path d="M12 21s-8-5.5-8-11.5A5 5 0 0 1 12 6a5 5 0 0 1 8 3.5C20 15.5 12 21 12 21z" />
      </svg>
      <span className="ht-track">ck</span>
    </span>
  );
}
