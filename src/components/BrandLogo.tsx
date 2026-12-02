import { useState } from 'react';

const CONFIGURED_LOGO_URL =
  typeof import.meta.env.VITE_IDG_LOGO_URL === 'string' && import.meta.env.VITE_IDG_LOGO_URL.trim()
    ? import.meta.env.VITE_IDG_LOGO_URL.trim()
    : './idg-logo.png';

export function BrandLogo({
  size = 38,
  logoSrc = CONFIGURED_LOGO_URL,
  onDark = false,
}: {
  size?: number;
  logoSrc?: string;
  onDark?: boolean;
}) {
  const [imgFailed, setImgFailed] = useState(false);

  if (logoSrc && !imgFailed) {
    return (
      <span
        className={`brand-mark brand-mark-img${onDark ? ' brand-mark-on-dark' : ''}`}
        style={{ inlineSize: size, blockSize: size }}
        aria-hidden
      >
        <img
          src={logoSrc}
          alt=""
          width={size}
          height={size}
          onError={() => setImgFailed(true)}
        />
      </span>
    );
  }

  return (
    <span
      className={`brand-mark${onDark ? ' brand-mark-on-dark' : ''}`}
      style={{ inlineSize: size, blockSize: size }}
      aria-hidden
    >
      <svg
        viewBox="0 0 40 40"
        width={Math.round(size * 0.78)}
        height={Math.round(size * 0.78)}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M20 3L34 8.5V19.5C34 28.1 27.9 35.1 20 37.5C12.1 35.1 6 28.1 6 19.5V8.5L20 3Z"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        <text
          x="20"
          y="23.5"
          textAnchor="middle"
          fill="currentColor"
          fontSize="11.5"
          fontWeight="800"
          fontFamily="Manrope, Segoe UI, system-ui, sans-serif"
          letterSpacing="0.5"
        >
          IDG
        </text>
      </svg>
    </span>
  );
}
