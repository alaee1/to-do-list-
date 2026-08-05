export default function CatMascot() {
  return (
    <svg width="72" height="72" viewBox="0 0 100 100" aria-hidden="true">
      {/* speech bubble */}
      <ellipse cx="78" cy="18" rx="14" ry="10" fill="#fff" stroke="#4a3f4d" strokeWidth="2.5" />
      <circle cx="66" cy="22" r="2" fill="#4a3f4d" />
      <circle cx="72" cy="18" r="1.8" fill="#4a3f4d" />
      <circle cx="78" cy="18" r="1.8" fill="#4a3f4d" />
      <circle cx="84" cy="18" r="1.8" fill="#4a3f4d" />

      {/* ears */}
      <path d="M20 34 L28 16 L36 36 Z" fill="#4a3f4d" />
      <path d="M62 34 L70 18 L76 36 Z" fill="#4a3f4d" />
      <path d="M23 33 L28 21 L32 34 Z" fill="#ffd6e0" />
      <path d="M65 33 L70 23 L73 34 Z" fill="#ffd6e0" />

      {/* head */}
      <ellipse cx="48" cy="52" rx="30" ry="26" fill="#fff7fb" stroke="#4a3f4d" strokeWidth="2.5" />

      {/* patch */}
      <path d="M68 34 Q80 38 76 50 Q68 52 64 42 Z" fill="#e8d8cf" opacity="0.8" />

      {/* eyes */}
      <circle cx="38" cy="50" r="2.6" fill="#4a3f4d" />
      <circle cx="58" cy="50" r="2.6" fill="#4a3f4d" />

      {/* cheeks */}
      <circle cx="28" cy="56" r="4" fill="#ffb6c1" opacity="0.6" />
      <circle cx="68" cy="56" r="4" fill="#ffb6c1" opacity="0.6" />

      {/* mouth */}
      <path d="M48 56 Q48 60 44 61 M48 56 Q48 60 52 61" stroke="#4a3f4d" strokeWidth="1.8" fill="none" strokeLinecap="round" />

      {/* paws holding a little phone */}
      <rect x="38" y="66" width="20" height="16" rx="4" fill="#ffb6c1" stroke="#4a3f4d" strokeWidth="2" />
      <rect x="43" y="71" width="10" height="6" rx="2" fill="#fff7fb" />
      <circle cx="34" cy="76" r="6" fill="#fff7fb" stroke="#4a3f4d" strokeWidth="2" />
      <circle cx="62" cy="76" r="6" fill="#fff7fb" stroke="#4a3f4d" strokeWidth="2" />
    </svg>
  );
}
