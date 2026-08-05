export default function StickerStar({ className = "" }) {
  return (
    <svg className={`sticker-star ${className}`} width="46" height="46" viewBox="0 0 46 46" aria-hidden="true">
      <path
        d="M23 2 L27 15 L40 11 L30 20 L40 29 L27 25 L23 38 L19 25 L6 29 L16 20 L6 11 L19 15 Z"
        fill="#fff5b8"
        stroke="#3d2645"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  );
}
