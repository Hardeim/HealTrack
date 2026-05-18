import { ICONS } from '../lib/icons';

/* Renderiza um ícone SVG. Substitui o data-ic="..." + HT_PAINT_ICONS do original. */
export default function Icon({ name, size = 18, stroke = 'currentColor', fill = 'none', className }) {
  const path = ICONS[name];
  if (!path) return null;
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={fill}
      stroke={stroke}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: path }}
    />
  );
}
