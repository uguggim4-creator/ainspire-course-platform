/** Illustrated poster shown until a video provider is connected (from the A안 design). */
export function ScenePlaceholder({ className }: { className?: string }) {
  return (
    <div className={className} aria-hidden="true">
      <svg viewBox="0 0 360 200" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="scene-light">
            <stop stopColor="#f4d9ad" />
            <stop offset="1" stopColor="#657890" />
          </linearGradient>
        </defs>
        <rect width="360" height="200" fill="#111b25" />
        <path d="M32 0h90v143H32z" fill="#d8c6a0" />
        <path d="M34 143L122 0l170 200H0z" fill="url(#scene-light)" opacity=".3" />
        <path d="M166 200v-47c0-19 13-29 27-29s28 10 28 29v47" fill="#11151a" />
        <circle cx="193" cy="103" r="19" fill="#17191d" />
        <path d="M16 53h107M76 0v143" stroke="#263132" strokeWidth="5" />
      </svg>
    </div>
  );
}
