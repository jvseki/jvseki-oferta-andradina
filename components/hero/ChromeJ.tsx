import { J_PATH_D } from "@/lib/jMarkPath";

/**
 * J cromado em SVG, com fundo transparente: aparece enquanto o WebGL não
 * entra e fica como versão definitiva em aparelho sem GPU pra isso.
 * Substitui o JPG e o vídeo, que traziam um quadrado de fundo junto.
 */
export function ChromeJ({ id = "chrome-j", className = "" }: { id?: string; className?: string }) {
  return (
    <svg viewBox="-4 -4 108 148" className={`chrome-j ${className}`.trim()} aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-fill`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.2" stopColor="#c7cbd4" />
          <stop offset="0.4" stopColor="#555a64" />
          <stop offset="0.54" stopColor="#edeff3" />
          <stop offset="0.74" stopColor="#868c98" />
          <stop offset="1" stopColor="#ffffff" />
        </linearGradient>
        <linearGradient id={`${id}-shine`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0.95" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <clipPath id={`${id}-clip`}>
          <path d={J_PATH_D} clipRule="evenodd" />
        </clipPath>
      </defs>
      <path className="chrome-j__fill" d={J_PATH_D} fillRule="evenodd" fill={`url(#${id}-fill)`} />
      <g clipPath={`url(#${id}-clip)`}>
        <rect className="chrome-j__shine" x="-70" y="-20" width="46" height="190" fill={`url(#${id}-shine)`} />
      </g>
      <path className="chrome-j__line" d={J_PATH_D} pathLength={1} fill="none" stroke="#f5f5f7" strokeWidth="0.7" />
    </svg>
  );
}
