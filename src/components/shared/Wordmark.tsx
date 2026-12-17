/** Rounded lettering drawn from the supplied wordmark. Keep renamed studios as text. */
export default function Wordmark({ title, className }: { title?: string | null; className?: string }) {
  if (title && title.trim().toLowerCase() !== 'ryuwanshoy') {
    return <span className="truncate">{title}</span>
  }

  return (
    <svg
      role="img"
      aria-label="Ryuwanshoy"
      viewBox="17 15 661 82"
      className={`block h-auto max-w-full ${className ?? ''}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="12.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M26 88V24M26 41C38 12 67 23 66 39Q65 58 26 60L64 88" />
      <path d="M81 24L108 62L133 24M108 62V88" />
      <path d="M153 24L154 61C154 97 193 97 193 61L194 24" />
      <path d="M211 24L231 88L252 39L268 88L291 24" />
      <path d="M299 88L325 24L351 88M309 66H341" />
      <path d="M373 88V24L414 88V24" />
      <path d="M476 38C471 15 437 22 439 39C441 59 473 45 477 63C484 88 446 99 437 71" />
      <path d="M500 24V88M496 55H542M542 24V88" />
      <ellipse cx="586" cy="56" rx="22.5" ry="32" />
      <path d="M622 24L648 62L669 24M648 62V88" />
    </svg>
  )
}
