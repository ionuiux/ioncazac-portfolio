// Icons drawn for the laptop desktop and the iPhone (not Apple's own artwork).

// Mail: a white envelope on blue.
export function MailIcon({ size = "size-[58px] rounded-[14px]" }: { size?: string }) {
  return (
    <span className={`flex items-center justify-center bg-[linear-gradient(180deg,#5ac8fa,#0a84ff)] shadow-[0_2px_6px_rgba(0,0,0,0.25)] ${size}`}>
      <svg viewBox="0 0 32 24" className="w-[55%]" aria-hidden>
        <rect x="1" y="1" width="30" height="22" rx="3" fill="#fff" />
        <path d="M2 3l14 11L30 3" fill="none" stroke="#0a84ff" strokeWidth="2" strokeLinejoin="round" />
      </svg>
    </span>
  );
}

