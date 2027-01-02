// A prompt chevron and an underscore with a linked node: an agent at the terminal.
export default function BrandMark({ className }) {
  return (
    <svg className={className} viewBox="0 0 124 124" aria-hidden="true">
      <rect width="124" height="124" rx="34" fill="var(--accent-soft)" />
      <g fill="none" stroke="var(--accent)" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round">
        <path d="M38 42 58 62 38 82" />
        <path d="M70 84H92" />
        <path d="M60 58 80 44" />
      </g>
      <circle cx="86" cy="41" r="9" fill="var(--accent)" />
    </svg>
  );
}
