import React from 'react';

export function TrustStickyNote({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`note relative rounded-[6px] pt-[22px] px-5 pb-[18px] ${className}`}>
      <span className="tape" aria-hidden="true" />
      {children}
    </div>
  );
}

export function TrustSeal({
  id,
  text,
  centerTop,
  centerBottom,
  fill = '#C2456A',
  textColor = '#C2456A',
}: {
  id: string;
  text: string;
  centerTop: string;
  centerBottom: string;
  fill?: string;
  textColor?: string;
}) {
  return (
    <span className="relative inline-grid place-items-center w-[132px] h-[132px] shrink-0">
      <svg
        className="seal absolute inset-0"
        width="132"
        height="132"
        viewBox="0 0 132 132"
        aria-hidden="true"
      >
        <defs>
          <path id={id} d="M66 66m-50 0a50 50 0 1 1 100 0a50 50 0 1 1-100 0" />
        </defs>
        <circle cx="66" cy="66" r="64" fill={fill} />
        <text
          fontSize="11.5"
          fontWeight="800"
          letterSpacing="3"
          fill="#FFFFFF"
          fontFamily="Noto Sans, sans-serif"
        >
          <textPath href={`#${id}`}>{text}</textPath>
        </text>
      </svg>
      <span
        className="relative w-[76px] h-[76px] rounded-full bg-white grid place-items-center text-center font-['Fraunces',Georgia,serif] font-black text-[15px] leading-[1.05]"
        style={{ color: textColor }}
      >
        <span>
          {centerTop}
          <br />
          {centerBottom}
        </span>
      </span>
    </span>
  );
}
