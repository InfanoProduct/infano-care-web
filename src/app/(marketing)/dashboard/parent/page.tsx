'use client';

import React, { Suspense, useState } from 'react';
import Link from 'next/link';
import { getParentView } from '@/lib/dashboard-routes';
import { usePathname } from 'next/navigation';
import { ModuleHeader, Page } from '@/components/shell/ModuleHeader';
import {
  CompanionGuides,
  ConversationStarters,
  CoursePreviewCard,
  FamilyBanner,
  ParentGreeting,
  ParentGuidanceRow,
  ParentProgressAndTalk,
  ParentSetupAndFree,
  PriorityProfileSetupCard,
  PrintDeliveryCard,
  ShelfProgress,
  UpgradeOffers,
  WishCard,
} from '@/components/parent/home';
import { GrowthReport } from '@/components/parent/GrowthReport';
import { Shop as ParentShop } from '@/components/parent/Shop';
import { useFamily } from '@/components/shell/family-context';
import { ExpertSessionBooking } from '@/features/parent/components/ExpertSessionBooking';
import { useParentOrdersSummary } from '@/hooks/use-parent-space-data';
import { normalizeParentOrders } from '@/features/parent/lib/orders-utils';
import { useAuthStore } from '@/store/auth-store';
import { InvoiceDocument } from '@/components/invoice/InvoiceDocument';
import { PrintButton } from '@/components/invoice/PrintButton';
import { OrdersBillingPanel } from '@/components/parent/OrdersBillingPanel';
import { ParentSettings } from '@/components/parent/ParentSettings';
import { TrackBook } from '@/components/parent/TrackBook';
import { ParentHelp } from '@/components/parent/ParentHelp';
import { buildInvoiceFromOrder } from '@/lib/invoice';
import { SectionSkeleton } from '@/components/common/SectionSkeleton';
import { toast } from 'react-hot-toast';

function GiftRedeemView() {
  const f = useFamily();
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);

  const handleRedeem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;
    try {
      setBusy(true);
      const res = await f.redeemGiftCode(code.trim());
      toast.success(`Gift unlocked: ${res.offeringKeys.join(', ')}`);
      setCode('');
    } catch (err: any) {
      toast.error(err?.message || 'Gift code could not be redeemed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="card max-w-xl">
      <h2 className="h-display text-2xl">Redeem a gift code</h2>
      <p className="mt-1 text-sm text-muted-plum">
        Enter the code from a gift card to unlock books or courses in {f.kid.name}’s space.
      </p>
      <form onSubmit={handleRedeem} className="mt-4 flex flex-wrap gap-3">
        <input
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          placeholder="INFANO-GIFT-..."
          className="min-h-[48px] flex-1 rounded-full border-2 border-line2 px-4 font-bold"
        />
        <button type="submit" disabled={busy || !code.trim()} className="btn">
          {busy ? 'Redeeming…' : 'Redeem'}
        </button>
      </form>
    </div>
  );
}

function OrderInvoiceView({ orderId }: { orderId?: string }) {
  const user = useAuthStore((s) => s.user);
  const { data: ordersSummary, isLoading, isError, refetch } = useParentOrdersSummary(user?.id);
  const orders = normalizeParentOrders(ordersSummary);

  if (isLoading) {
    return <SectionSkeleton variant="list" />;
  }
  if (isError) {
    return <div role="alert" className="card">Could not load this invoice. <button type="button" className="btn" onClick={() => void refetch()}>Try again</button></div>;
  }

  const ord = orderId ? orders.find((order) => order.id === orderId) : undefined;
  if (!ord) {
    return (
      <div className="card text-center">
        <p className="font-bold">No invoice found</p>
        <Link href="/dashboard/parent/orders" className="btn mt-4">
          Back to Orders
        </Link>
      </div>
    );
  }

  const inv = buildInvoiceFromOrder(
    ord as any,
    {
      name: user?.profile?.displayName || user?.username || 'Parent',
      contact: [user?.phone, user?.email].filter(Boolean).join(' · '),
      address: ord.addressText,
    }
  );

  return <><div className="mb-4 flex justify-end print:hidden"><PrintButton /></div><InvoiceDocument inv={inv} /></>;
}

function ParentPageInner() {
  const view = getParentView(usePathname());
  const tab = view?.tab;
  const family = useFamily();

  if (tab === 'home' && family.loading) return <Page><SectionSkeleton variant="hero" /></Page>;
  if (tab === 'home' && family.error) {
    return (
      <Page>
        <div role="alert" className="card flex flex-wrap items-center justify-between gap-3">
          <span>Parent Space couldn’t load: {family.error}</span>
          <button type="button" className="btn" onClick={() => void family.refresh()}>Try again</button>
        </div>
      </Page>
    );
  }
  if (tab === 'home' && family.learners.length > 0 && !family.activeChild) {
    return <Page><div className="card"><p>Choose a learner to view her progress.</p><Link className="btn mt-3" href="/dashboard/picker">Choose a profile</Link></div></Page>;
  }

  return (
    <>
      {(tab === 'report' || tab === 'ebook') ? (
        <>
          <ModuleHeader title={tab === 'ebook' ? 'eBook progress' : 'Growth report'} />
          <Page>
            <GrowthReport ebookOnly={tab === 'ebook'} />
          </Page>
        </>
      ) : tab === 'shop' ? (
        <>
          <ModuleHeader title="Shop" />
          <Page>
            <ParentShop />
          </Page>
        </>
      ) : tab === 'sessions' ? (
        <>
          <ModuleHeader title="Expert sessions" />
          <Page>
            <ExpertSessionBooking />
          </Page>
        </>
      ) : tab === 'track' ? (
        <>
          <ModuleHeader code="T1" title="Track the book" />
          <Page>
            <TrackBook orderId={view?.orderId} />
          </Page>
        </>
      ) : tab === 'orders' ? (
        <>
          <ModuleHeader title="Orders, billing & refunds" />
          <Page className="max-w-5xl">
            <OrdersBillingPanel />
          </Page>
        </>
      ) : tab === 'invoice' ? (
        <>
          <ModuleHeader title="Invoice">
            <div className="flex flex-wrap items-center gap-2">
              <Link href="/dashboard/parent/orders" className="btn-ghost min-h-[44px]">
                ← Back to Orders
              </Link>
            </div>
          </ModuleHeader>
          <Page>
            <OrderInvoiceView orderId={view?.orderId} />
          </Page>
        </>
      ) : tab === 'settings' ? (
        <>
          <ModuleHeader code="S2" title="Settings" />
          <Page>
            <ParentSettings />
          </Page>
        </>
      ) : tab === 'gift' ? (
        <Page><GiftRedeemView /></Page>
      ) : tab === 'talks' ? (
        <Page><ConversationStarters /></Page>
      ) : tab === 'help' ? (
        <>
          <ModuleHeader code="S3" title="Help & support" />
          <Page>
            <ParentHelp />
          </Page>
        </>
      ) : (
        <Page>
          <ParentGreeting />
          <PriorityProfileSetupCard />
          <FamilyBanner />
          <WishCard />
          <CoursePreviewCard />
          <ParentSetupAndFree />
          <ParentProgressAndTalk />
          <PrintDeliveryCard />
          <ShelfProgress />
          <div className="grid gap-5 xl:grid-cols-2">
            <ConversationStarters />
            <CompanionGuides />
          </div>
          <UpgradeOffers />
          <ParentGuidanceRow />
        </Page>
      )}
    </>
  );
}

export default function ParentDashboardPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-paper" />}>
      <ParentPageInner />
    </Suspense>
  );
}
