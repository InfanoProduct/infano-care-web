'use client';

import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Download, Loader2 } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { buildInvoiceFromOrder } from '@/lib/invoice';
import { InvoiceDocument } from '@/components/invoice/InvoiceDocument';
import type { UnifiedParentOrder } from '@/features/parent/lib/orders-utils';
import { useAuthStore } from '@/store/auth-store';

export function DownloadInvoiceButton({
  order,
  label = 'Invoice',
  className = 'btn-ghost min-h-[38px] px-3 text-xs',
}: {
  order: UnifiedParentOrder;
  label?: string;
  className?: string;
}) {
  const user = useAuthStore((s) => s.user);
  const [downloading, setDownloading] = useState(false);

  const handleDownload = async () => {
    if (downloading) return;
    setDownloading(true);
    let container: HTMLDivElement | null = null;
    let root: ReturnType<typeof createRoot> | null = null;

    try {
      const inv = buildInvoiceFromOrder(
        order as any,
        {
          name: user?.profile?.displayName || user?.username || 'Parent',
          contact: [user?.phone, user?.email].filter(Boolean).join(' · '),
          address: order.addressText,
        }
      );

      // Render InvoiceDocument offscreen
      container = document.createElement('div');
      container.style.position = 'fixed';
      container.style.left = '-10000px';
      container.style.top = '0';
      container.style.width = '900px';
      container.style.background = '#ffffff';
      container.style.zIndex = '-1';
      document.body.appendChild(container);

      root = createRoot(container);
      root.render(<InvoiceDocument inv={inv} />);

      // Wait for React paint & logo image load
      await new Promise((resolve) => requestAnimationFrame(() => setTimeout(resolve, 150)));
      const imgs = Array.from(container.querySelectorAll('img'));
      await Promise.all(
        imgs.map((img) =>
          img.complete
            ? Promise.resolve()
            : new Promise((res) => {
                img.onload = () => res(null);
                img.onerror = () => res(null);
              })
        )
      );

      const [{ toPng }, { jsPDF }] = await Promise.all([
        import('html-to-image'),
        import('jspdf'),
      ]);

      const target = (container.firstElementChild as HTMLElement) || container;
      const targetWidth = target.offsetWidth || 900;
      const targetHeight = target.offsetHeight || 1100;

      const imgData = await toPng(target, {
        width: targetWidth,
        height: targetHeight,
        pixelRatio: 2,
        backgroundColor: '#ffffff',
        cacheBust: true,
      });

      const pdf = new jsPDF('p', 'mm', 'a4');
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const imgWidth = pageWidth;
      const imgHeight = (targetHeight * imgWidth) / targetWidth;

      let heightLeft = imgHeight;
      let position = 0;

      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;

      while (heightLeft > 0) {
        position -= pageHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }

      const safeName = String(inv.number || inv.orderId || 'invoice').replace(/[^a-zA-Z0-9-_]/g, '-');
      pdf.save(`Infano-Invoice-${safeName}.pdf`);
    } catch (err: any) {
      toast.error(err?.message || 'Could not generate invoice PDF.');
    } finally {
      try {
        root?.unmount();
      } catch {
        // ignore
      }
      if (container && container.parentNode) {
        container.parentNode.removeChild(container);
      }
      setDownloading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleDownload}
      disabled={downloading}
      className={className}
      aria-label={`Download invoice PDF for order ${order.orderCode}`}
    >
      {downloading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Download className="h-3.5 w-3.5" />}
      <span>{downloading ? 'Preparing…' : label}</span>
    </button>
  );
}
