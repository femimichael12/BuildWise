interface BrandLogoProps {
  variant?: 'light' | 'dark';
  size?: 'sm' | 'md';
}

export function BrandLogo({ variant = 'light', size = 'md' }: BrandLogoProps) {
  const textColor = variant === 'dark' ? 'text-white' : 'text-[#292D32]';
  const iconSize = size === 'sm' ? 'h-7 w-7' : 'h-8 w-8';
  const fontSize = size === 'sm' ? 'text-lg' : 'text-xl';

  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 select-none">
      <svg
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`${iconSize} shrink-0`}
        aria-hidden="true"
      >
        <rect width="36" height="36" rx="9" fill="#F6C945" />
        <path
          d="M8 17.5L18 9.5L28 17.5V26.5C28 27.0523 27.5523 27.5 27 27.5H9C8.44772 27.5 8 27.0523 8 26.5V17.5Z"
          fill="#292D32"
        />
        <rect x="13" y="18.5" width="4.5" height="9" rx="0.75" fill="#FFFDF7" />
        <rect x="19.5" y="18.5" width="4.5" height="4.2" rx="0.75" fill="#F47745" />
        <rect x="19.5" y="23.8" width="4.5" height="3.7" rx="0.75" fill="#38A875" />
      </svg>
      <span
        className={`font-display font-extrabold tracking-tight ${fontSize} ${textColor}`}
      >
        BUILD<span className="text-[#F47745]">WISE</span>
      </span>
    </span>
  );
}
