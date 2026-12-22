import { rupeesInWords, totals, type Invoice } from '@/lib/invoice';

const money = (n: number) =>
  '₹' + n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** Printable Tax Invoice. Print with window.print(). */
export function InvoiceDocument({ inv }: { inv: Invoice }) {
  const t = totals(inv);
  const rows: [string, string, boolean?][] = [['Items at list price', money(t.list)]];
  if (t.bundleSaving) rows.push([`Bundle saving (${inv.bundle?.name})`, '− ' + money(t.bundleSaving), true]);
  if (t.bundlePrice) rows.push([inv.bundle!.name, money(t.bundlePrice)]);
  if (t.credit) rows.push(['Already paid credit', '− ' + money(t.credit), true]);
  if (t.discount > 0) rows.push(['Promo discount', '− ' + money(t.discount), true]);
  rows.push(['Shipping', t.shipping === null ? 'Not applicable' : t.shipping === 0 ? 'Free' : money(t.shipping)]);
  if (t.tax > 0) {
    rows.push(['Taxable value', money(t.taxable)], ['CGST (9%)', money(t.cgst)], ['SGST (9%)', money(t.sgst)]);
  } else {
    rows.push(['GST (Exempt · HSN 4901)', money(0)]);
  }
  return (
    <article aria-label={`Invoice ${inv.number}`} className="relative mx-auto flex w-full max-w-[900px] flex-col gap-6 overflow-hidden rounded-[18px] bg-white p-6 text-sm shadow-deep print:shadow-none md:p-12">
      <div aria-hidden className="absolute inset-x-0 top-0 h-2 bg-gradient-to-r from-rose via-lav-mid to-sky-mid" />
      <header className="flex flex-wrap items-start justify-between gap-5">
        <div className="flex flex-col gap-1 text-muted">
          <img
            src="/logo/infano-logo-for-light-bg.png"
            alt="Infano Care"
            className="mb-2 h-10 w-auto self-start object-contain object-left"
          />
          <strong className="text-ink">{inv.seller.legalName}</strong>
          <span>{inv.seller.address}</span>
          {inv.seller.gstin && <span>GSTIN: {inv.seller.gstin}</span>}
          <span>{inv.seller.email} · {inv.seller.phone}</span>
        </div>
        <div className="flex flex-col items-end gap-1.5 text-right">
          <span className="eyebrow text-rose-deep">Tax Invoice</span>
          <strong className="text-2xl md:text-3xl leading-none font-mono">{inv.number}</strong>
          <span className="chip bg-mint-light text-mint-ink">{inv.statusLabel || 'PAID'}</span>
        </div>
      </header>
      <dl className="grid grid-cols-2 gap-x-5 gap-y-3 rounded-2xl bg-paper p-4 md:grid-cols-3">
        {[
          ['Invoice date', inv.date],
          ['Order ID', inv.orderId],
          ['Place of supply', inv.placeOfSupply],
          ['Payment method', inv.method],
          ['Currency', inv.currency],
          ['Learner', inv.learner],
        ]
          .filter(([, value]) => Boolean(value))
          .map(([k, v]) => (
            <div key={k}>
              <dt className="text-[11px] font-extrabold uppercase tracking-wide text-muted2">{k}</dt>
              <dd className="font-bold text-ink">{v}</dd>
            </div>
          ))}
      </dl>
      <div className="grid gap-4 md:grid-cols-2">
        <section className="rounded-2xl border border-line p-4">
          <h2 className="mb-1.5 text-[11px] font-extrabold tracking-wider text-muted2">BILLED TO</h2>
          <strong className="block">{inv.billTo.name}</strong>
          {inv.billTo.contact && <span className="block text-muted">{inv.billTo.contact}</span>}
          {inv.billTo.address && <span className="block text-muted">{inv.billTo.address}</span>}
          {inv.billTo.gstin && <span className="mt-1 block text-xs font-bold text-ink">GSTIN: {inv.billTo.gstin}</span>}
        </section>
        <section className="rounded-2xl border border-line p-4">
          <h2 className="mb-1.5 text-[11px] font-extrabold tracking-wider text-muted2">{inv.shipTo.heading}</h2>
          <strong className="block">{inv.shipTo.name}</strong>
          <span className="block text-muted">{inv.shipTo.line1}</span>
          {inv.shipTo.line2 && <span className="block text-muted">{inv.shipTo.line2}</span>}
        </section>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-paper text-left text-[11px] tracking-wide text-muted2">
              <th className="p-2.5">#</th>
              <th className="p-2.5">ITEM</th>
              <th className="hidden p-2.5 md:table-cell">HSN / SAC</th>
              <th className="p-2.5 text-right">QTY</th>
              <th className="hidden p-2.5 text-right md:table-cell">RATE</th>
              <th className="p-2.5 text-right">AMOUNT</th>
            </tr>
          </thead>
          <tbody>
            {inv.lines.map((l, i) => (
              <tr key={`${l.name}-${i}`} className="border-b border-line align-top">
                <td className="p-2.5 text-muted2">{i + 1}</td>
                <td className="p-2.5">
                  <strong className="block">{l.name}</strong>
                  <span className="text-xs text-muted2">{l.description}</span>
                </td>
                <td className="hidden p-2.5 text-muted md:table-cell">
                  <div>{l.hsnSac}</div>
                  {l.gstRate !== undefined && (
                    <div className="text-[11px] text-muted2">{l.gstRate === 0 ? '0% Exempt' : `${l.gstRate}% GST`}</div>
                  )}
                </td>
                <td className="p-2.5 text-right">{l.qty}</td>
                <td className="hidden p-2.5 text-right md:table-cell">{money(l.rate)}</td>
                <td className="p-2.5 text-right font-bold">{money(l.rate * l.qty)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="grid items-start gap-4 md:grid-cols-2">
        <div className="flex flex-col gap-2.5 text-[13px] text-muted">
          <div className="rounded-2xl bg-paper p-3">
            <strong className="block text-ink">Amount in words</strong>
            {rupeesInWords(t.total)}
          </div>
          <div className="rounded-2xl bg-paper p-3">
            <strong className="block text-ink">Payment summary</strong>
            {inv.method} · {inv.paidAt}
          </div>
          {t.credit > 0 && (
            <div className="rounded-2xl bg-rose-blush p-3">
              <strong className="block text-ink">Pay-the-difference credit</strong>
              Credit of {money(t.credit)} from {inv.bundle?.creditFrom}.
            </div>
          )}
        </div>
        <table className="w-full">
          <tbody>
            {rows.map(([k, v, g]) => (
              <tr key={k}>
                <td className="px-2.5 py-1.5 text-muted">{k}</td>
                <td className={`px-2.5 py-1.5 text-right font-bold ${g ? 'text-mint-deep' : ''}`}>{v}</td>
              </tr>
            ))}
            <tr>
              <td className="border-t-2 border-ink px-2.5 py-3 text-base font-extrabold">Total paid</td>
              <td className="border-t-2 border-ink px-2.5 py-3 text-right text-2xl font-extrabold">{money(t.total)}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <footer className="flex flex-col gap-1.5 border-t border-dashed border-line2 pt-4 text-xs text-muted2">
        <span>All prices are inclusive of applicable GST: Printed Books (HSN 4901) are 0% Exempt; eBooks &amp; PDFs (OIDAR / Service) and Digital Courses (SAC 999293 / 999294) attract 18% GST (9% CGST + 9% SGST).</span>
        <span>Refunds follow our Refund Policy: digital items within 7 days if less than 20% is used; printed items within 7 days of delivery if unused.</span>
        <span>Questions about this invoice? WhatsApp {inv.seller.phone} or email {inv.seller.email} with your invoice number.</span>
        <span>This is a computer-generated document and does not require a physical signature.</span>
      </footer>
    </article>
  );
}
