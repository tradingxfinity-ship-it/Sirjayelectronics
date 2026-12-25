/** Placeholder logo: play and rewind buttons meeting as a bow tie. */
export function Logo() {
  return (
    <span className="logo">
      <svg viewBox="0 0 40 26" aria-hidden="true">
        <defs><linearGradient id="gold" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#fbeab4" /><stop offset=".45" stopColor="#d9ac4c" /><stop offset="1" stopColor="#f3d98c" /></linearGradient></defs>
        <g fill="url(#gold)" stroke="url(#gold)" strokeWidth={3} strokeLinejoin="round">
          <path d="M2 3 L15 13 L2 23Z" /><path d="M38 3 L25 13 L38 23Z" />
        </g>
        <rect x={15.5} y={7.5} width={9} height={11} rx={2.6} fill="#fff" />
      </svg>
      Sirjay
    </span>
  );
}
