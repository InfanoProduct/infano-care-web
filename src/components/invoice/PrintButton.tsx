'use client';
export function PrintButton() {
  return <button type="button" onClick={() => window.print()} className="inline-flex min-h-[44px] items-center rounded-full bg-ink px-5 font-extrabold text-white">Download PDF</button>;
}
