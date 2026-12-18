export default function Logo({ size = 48 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" fill="none">
      <defs>
        <linearGradient id="silver" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#b8b8b8" />
        </linearGradient>
        <linearGradient id="gold" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#e6c98a" />
          <stop offset="1" stopColor="#c9a45c" />
        </linearGradient>
      </defs>

      {/* حرف S الفضي */}
      <path
        d="M64 20 C50 8 26 16 34 36 C42 54 68 48 66 68 C64 86 40 90 28 76"
        stroke="url(#silver)"
        strokeWidth="8"
        strokeLinecap="round"
      />

      {/* الحلقة الذهبية */}
      <ellipse
        cx="50"
        cy="52"
        rx="44"
        ry="11"
        transform="rotate(-18 50 52)"
        stroke="url(#gold)"
        strokeWidth="3"
      />
    </svg>
  );
}
