export function Mascot({ size = 56, face = true }: { size?: number; face?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <path d="M20 9c-1-4 3-7 8-6-1 4-4 6-8 6z" fill="#3f8f5a" />
      <circle cx="20" cy="23" r="14" fill="#ff8a1f" />
      {face && (
        <>
          <circle cx="15" cy="21" r="1.8" fill="#3a1d05" />
          <circle cx="25" cy="21" r="1.8" fill="#3a1d05" />
          <path d="M17 26q3 3 6 0" stroke="#3a1d05" strokeWidth="1.6" fill="none" strokeLinecap="round" />
          <circle cx="12" cy="25.5" r="2.2" fill="#ff5f6d" opacity=".5" />
          <circle cx="28" cy="25.5" r="2.2" fill="#ff5f6d" opacity=".5" />
        </>
      )}
    </svg>
  );
}
