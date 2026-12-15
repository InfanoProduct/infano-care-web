import Image from 'next/image';
import Link from 'next/link';

interface InfanoLogoProps {
  href?: string;
  variant?: 'light' | 'dark';
  tabIndex?: number;
}

export function InfanoLogo({
  href = '/',
  variant = 'light',
  tabIndex,
}: InfanoLogoProps) {
  const isDark = variant === 'dark';

  return (
    <Link
      href={href}
      tabIndex={tabIndex}
      aria-label="Infano home"
      className={`relative shrink-0 inline-flex items-center no-underline ${
        isDark
          ? 'w-[170px] sm:w-[200px] h-[68px] sm:h-[76px]'
          : 'w-44 sm:w-52 lg:w-56 h-12 sm:h-14 lg:h-16'
      }`}
    >
      <Image
        src={
          isDark
            ? '/logo/infano-logo-for-dark-bg.png'
            : '/logo/infano-logo-for-light-bg.png'
        }
        alt="Infano.care"
        fill
        sizes={isDark ? '200px' : '(max-width: 640px) 176px, 224px'}
        className="object-contain object-left"
        priority={!isDark}
      />
    </Link>
  );
}
