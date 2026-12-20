export function LogoMark({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="8" fill="#F505AA" />
      <g
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M8 12h13M18 9l3 3-3 3" />
        <path d="M24 20H11M14 17l-3 3 3 3" />
      </g>
    </svg>
  );
}

export default function Logo() {
  return (
    <div className="flex items-center gap-2">
      <LogoMark />
      <span className="text-sm font-semibold tracking-tight">Pingbook</span>
    </div>
  );
}
