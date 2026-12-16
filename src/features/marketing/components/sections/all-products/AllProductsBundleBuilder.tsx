'use client';

import { useShopProducts, formatInrLive } from '@/hooks/use-shop-products';
import { PRODUCTS, formatInr } from './all-products-data';

interface AllProductsBundleBuilderProps {
  bundlePicks: Record<string, boolean>;
  bundleAdded: boolean;
  onTogglePick: (id: string) => void;
  onAddBundle: () => void;
}

export function AllProductsBundleBuilder({
  bundlePicks,
  bundleAdded,
  onTogglePick,
  onAddBundle,
}: AllProductsBundleBuilderProps) {
  const { getPrice } = useShopProducts();
  const available = PRODUCTS.filter((p) => !p.soon).map((p) => ({
    ...p,
    price: getPrice(p.slug),
  }));
  const chosen = available.filter((p) => bundlePicks[p.id]);
  const hasAllChosenPrices = chosen.every((p) => p.price !== null);
  const total = hasAllChosenPrices ? chosen.reduce((acc, p) => acc + (p.price || 0), 0) : 0;
  const phys = chosen.filter((p) => p.fmt === 'print');
  const dig = chosen.filter((p) => p.fmt !== 'print');
  const physSum = phys.reduce((acc, p) => acc + (p.price || 0), 0);
  const digSum = dig.reduce((acc, p) => acc + (p.price || 0), 0);

  const bookP = getPrice('the-awkward-age-book');
  const wbP = getPrice('the-awkward-age-workbook');
  const courseP = getPrice('girlhood-hernext-foundation');
  const ebookP = getPrice('the-awkward-age-ebook');
  const growthP = getPrice('complete-growth-bundle');
  const printP = getPrice('print-reader-bundle');
  const digitalP = getPrice('digital-starter-bundle');

  const growthSave =
    bookP !== null && wbP !== null && courseP !== null && growthP !== null
      ? Math.max(0, bookP + wbP + courseP - growthP)
      : 0;
  const printSave =
    bookP !== null && wbP !== null && printP !== null
      ? Math.max(0, bookP + wbP - printP)
      : 0;
  const digitalSave =
    ebookP !== null && courseP !== null && digitalP !== null
      ? Math.max(0, ebookP + courseP - digitalP)
      : 0;

  let save = 0;
  let why = '';
  let tip = '';

  if (bundlePicks['aa-book'] && bundlePicks['aa-wb'] && bundlePicks['hernext']) {
    save = growthSave;
    why = growthP !== null ? `Complete Growth Bundle applied (${formatInrLive(growthP)}).` : 'Complete Growth Bundle applied.';
  } else if (bundlePicks['aa-book'] && bundlePicks['aa-wb']) {
    save = printSave;
    why = printP !== null ? `Paperback Reader Bundle applied (${formatInrLive(printP)}).` : 'Paperback Reader Bundle applied.';
    if (growthSave > 0) tip = `Add HerNext and the combo saves ${formatInrLive(growthSave)} in total.`;
  } else if (bundlePicks['aa-ebook'] && bundlePicks['hernext']) {
    save = digitalSave;
    why = digitalP !== null ? `Digital Starter Bundle applied (${formatInrLive(digitalP)}).` : 'Digital Starter Bundle applied.';
  } else if (bundlePicks['aa-book'] && bundlePicks['hernext']) {
    if (growthP !== null && growthSave > 0) {
      tip = `Add the workbook: all three together are ${formatInrLive(growthP)} and you save ${formatInrLive(growthSave)}.`;
    }
  } else if (chosen.length === 1) {
    const singleId = chosen[0].id;
    if (singleId === 'aa-book' && printP !== null) {
      tip = `Add The Awkward Age Workbook for a ${formatInrLive(printP)} combo${printSave > 0 ? ` (save ${formatInrLive(printSave)})` : ''}.`;
    } else if (singleId === 'aa-wb' && printP !== null) {
      tip = `Add The Awkward Age Book for a ${formatInrLive(printP)} combo${printSave > 0 ? ` (save ${formatInrLive(printSave)})` : ''}.`;
    } else if (singleId === 'hernext' && growthP !== null) {
      tip = `Add The Awkward Age Book & Workbook to make the ${formatInrLive(growthP)} combo${growthSave > 0 ? ` and save ${formatInrLive(growthSave)}` : ''}.`;
    } else if (singleId === 'aa-ebook') {
      tip = 'Add Girlhood: HerNext (Foundation) to pair interactive reading with guided video lessons.';
    } else if (singleId === 'bb-ebook') {
      tip = 'Add The Awkward Age eBook or Girlhood: HerNext if you are also shopping for an older sister.';
    }
  }

  if (bundlePicks['aa-book'] && bundlePicks['aa-ebook']) {
    tip = 'You’ve picked the same book in paperback and as an eBook. One is usually enough.';
  }

  const isDigitalOnly = dig.length > 0 && phys.length === 0;

  const bundleSubtotal = Math.max(0, total - save);

  const freeShippingText = !phys.length
    ? 'Not needed'
    : bundleSubtotal >= 599
      ? 'Free'
      : `Add ${formatInr(599 - bundleSubtotal)} for free`;

  return (
    <section className="relative overflow-hidden bg-[#FDEFF0] py-[72px]">
      {/* Decorative floating shapes */}
      <svg aria-hidden="true" width="25" height="25" viewBox="0 0 24 24" className="absolute left-[59%] top-[80%] opacity-55">
        <circle cx="12" cy="12" r="9" fill="none" stroke="#F7B4C3" strokeWidth="2.5" />
      </svg>
      <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" className="absolute left-[34%] top-[19%] opacity-55">
        <path d="M12 2l2.6 6.4L21 9l-5 4.2L17.5 20 12 16.6 6.5 20 8 13.2 3 9l6.4-.6z" fill="#FFFFFF" />
      </svg>
      <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" className="absolute left-[86%] top-[2%] opacity-55">
        <path d="M2 14c3-6 6 6 10 0s7 6 10 0" fill="none" stroke="#E3DAF5" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
      <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" className="absolute left-[64%] top-[61%] opacity-55">
        <path d="M12 4v16M4 12h16" stroke="#F7B4C3" strokeWidth="3" strokeLinecap="round" />
      </svg>
      <svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" className="absolute left-[42%] top-[72%] opacity-55">
        <circle cx="12" cy="12" r="9" fill="none" stroke="#FFFFFF" strokeWidth="2.5" />
      </svg>
      <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" className="absolute left-[93%] top-[50%] opacity-55">
        <path d="M12 2l2.6 6.4L21 9l-5 4.2L17.5 20 12 16.6 6.5 20 8 13.2 3 9l6.4-.6z" fill="#E3DAF5" />
      </svg>
      <svg aria-hidden="true" width="27" height="27" viewBox="0 0 24 24" className="absolute left-[90%] top-[59%] opacity-55">
        <path d="M2 14c3-6 6 6 10 0s7 6 10 0" fill="none" stroke="#F7B4C3" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
      <svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" className="absolute left-[20%] top-[23%] opacity-55">
        <path d="M12 4v16M4 12h16" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
      </svg>
      <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" className="absolute left-[6%] top-[16%] opacity-55">
        <circle cx="12" cy="12" r="9" fill="none" stroke="#E3DAF5" strokeWidth="2.5" />
      </svg>

      <div className="relative max-w-[1200px] mx-auto px-6 flex flex-col gap-8">
        <div className="grid grid-cols-[repeat(auto-fit,minmax(340px,1fr))] gap-7 items-start">
          {/* Left Checklist */}
          <div className="flex flex-col gap-[14px]">
            <div className="max-w-[760px]">
              <div className="hand text-[28px] text-[#C2456A]">Build your own</div>
              <h2 className="mt-0.5 mb-2.5 font-black text-[clamp(30px,4cqi,46px)] leading-[1.1] text-[#3D2C4A]">
                Mix paperback and digital
              </h2>
              <p className="m-0 text-[18px] text-[#5E4B6B]">
                Tick what you want. We’ll total it and apply combo savings automatically.
              </p>
            </div>

            <div role="group" aria-label="Pick products" className="flex flex-col gap-2">
              {available.map((p) => {
                const on = !!bundlePicks[p.id];
                const thumbWidth =
                  p.id === 'bb-ebook' ? '58px' : p.kind === 'course' ? '26px' : '36px';
                const formatText =
                  p.fmt === 'print'
                    ? 'Paperback · ships in 6–7 days'
                    : p.fmt === 'ebook'
                      ? 'eBook · instant'
                      : 'Course · instant';

                return (
                  <button
                    key={p.id}
                    type="button"
                    role="checkbox"
                    aria-checked={on}
                    onClick={() => onTogglePick(p.id)}
                    className={`flex gap-3 items-center text-left min-h-[64px] py-2.5 px-[14px] rounded-[18px] text-[#3D2C4A] transition-colors ${
                      on
                        ? 'border-2 border-[#C2456A] bg-white'
                        : 'border-[1.5px] border-[#E9DDE6] bg-white/60'
                    }`}
                  >
                    <span
                      className={`flex-none w-[26px] h-[26px] rounded-[8px] grid place-items-center font-black ${
                        on
                          ? 'bg-[#C2456A] text-white'
                          : 'border-2 border-[#C9B9C9]'
                      }`}
                    >
                      {on ? '✓' : ''}
                    </span>
                    <span
                      className="flex-none h-[48px] rounded-[4px] overflow-hidden bg-[#1E1530] shadow-[0_4px_10px_rgba(61,44,74,0.2)]"
                      style={{ width: thumbWidth }}
                    >
                      <img
                        src={p.img}
                        alt=""
                        className="w-full h-full object-cover object-top block"
                      />
                    </span>
                    <span className="flex-1">
                      <strong className="block">{p.title}</strong>
                      <span className="text-[13px] text-[#6E5B7A]">
                        {formatText} · ages {p.age}
                      </span>
                    </span>
                    <span className="font-black">
                      {p.price !== null ? formatInr(p.price) : ''}
                    </span>
                  </button>
                );
              })}
            </div>

            <span className="text-[13px] text-[#6E5B7A]">
              My Body, My Bubble paperback set is coming soon, so it isn’t in the builder yet.
            </span>
          </div>

          {/* Right Sticky Bundle Summary */}
          <aside className="sticky top-[140px] bg-[#2E2240] text-white rounded-[30px] p-[26px] flex flex-col gap-[14px] overflow-hidden">
            <span className="text-[13px] font-black tracking-[0.1em] text-[#F4A3B4]">
              YOUR BUNDLE · {chosen.length} {chosen.length === 1 ? 'ITEM' : 'ITEMS'}
            </span>

            <div className="flex items-end gap-3 flex-wrap">
              <span className="text-[clamp(42px,4.8cqi,58px)] font-black leading-none">
                {formatInr(total - save)}
              </span>
              {save > 0 && (
                <span className="text-[16px] text-[#CBBBD3] pb-1.5">
                  instead of {formatInr(total)}
                </span>
              )}
            </div>

            {save > 0 && (
              <>
                <div className="pop glow self-start bg-[#7FC3A3] text-[#0F3D2C] rounded-full py-2.5 px-[18px] inline-flex gap-2.5 items-center text-[20px] font-black">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0F3D2C" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M6 18l2.5-2.5M15.5 8.5L18 6" />
                  </svg>
                  You save {formatInr(save)}
                </div>
                <span className="text-[14px] text-[#E7DDEE]">{why}</span>
              </>
            )}

            {tip && (
              <div className="pop bg-white/10 rounded-[14px] py-2.5 px-3 text-[14px]">
                <strong className="text-[#FFE08A]">Tip:</strong> {tip}
              </div>
            )}

            <dl className="m-0 grid grid-cols-[1fr_auto] gap-2 text-[14px] border-t border-white/15 pt-3">
              {isDigitalOnly ? (
                <>
                  <dt className="text-[#E7DDEE] inline-flex gap-2 items-center">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#A9CFEA" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M13 2L4 14h7l-1 8 9-12h-7z" />
                    </svg>
                    Opens instantly
                  </dt>
                  <dd className="m-0 font-extrabold text-right">
                    {`${dig.length} · ${formatInr(digSum)}`}
                  </dd>

                  <dt className="text-[#E7DDEE] inline-flex gap-2 items-center">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#7FC3A3" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M9 12l2 2 4-4M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z" />
                    </svg>
                    Onboarding
                  </dt>
                  <dd className="m-0 font-extrabold text-right">Instant OTP setup</dd>

                  <dt className="text-[#E7DDEE] inline-flex gap-2 items-center">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#F4A3B4" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M3 13h8V3H3v10zm0 8h8v-6H3v6zm10 0h8V11h-8v10zm0-18v6h8V3h-8z" />
                    </svg>
                    Dashboard access
                  </dt>
                  <dd className="m-0 font-extrabold text-right">Her space &amp; parent view</dd>
                </>
              ) : (
                <>
                  <dt className="text-[#E7DDEE] inline-flex gap-2 items-center">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#FFE08A" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M3 7h11v9H3zM14 10h4l3 3v3h-7M7 19a2 2 0 1 0 0-.1M17 19a2 2 0 1 0 0-.1" />
                    </svg>
                    Ships in 6–7 days
                  </dt>
                  <dd className="m-0 font-extrabold text-right">
                    {phys.length ? `${phys.length} · ${formatInr(physSum)}` : '—'}
                  </dd>

                  <dt className="text-[#E7DDEE] inline-flex gap-2 items-center">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#A9CFEA" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M13 2L4 14h7l-1 8 9-12h-7z" />
                    </svg>
                    Opens instantly
                  </dt>
                  <dd className="m-0 font-extrabold text-right">
                    {dig.length ? `${dig.length} · ${formatInr(digSum)}` : '—'}
                  </dd>

                  <dt className="text-[#E7DDEE] inline-flex gap-2 items-center">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#F4A3B4" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M4 8h16v12H4zM4 8l2-4h12l2 4M10 12h4" />
                    </svg>
                    Shipping
                  </dt>
                  <dd className="m-0 font-extrabold text-right">{freeShippingText}</dd>
                </>
              )}
            </dl>

            <button
              type="button"
              disabled={!chosen.length}
              onClick={onAddBundle}
              className={`min-h-[56px] px-[26px] rounded-full border-none font-extrabold text-[17px] inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-50 ${
                bundleAdded
                  ? 'bg-[#2F7F62] text-white'
                  : 'bg-[#F4A3B4] text-[#3D2C4A]'
              }`}
            >
              {bundleAdded
                ? 'Added to cart ✓'
                : chosen.length === 1
                  ? 'Add item to cart'
                  : 'Add bundle to cart'}
            </button>

            <span className="text-[12px] text-[#CBBBD3]">
              Digital items open in her Infano space after payment. Sign in on any device with your phone number and OTP.
            </span>
          </aside>
        </div>
      </div>
    </section>
  );
}
