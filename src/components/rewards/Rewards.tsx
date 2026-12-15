'use client';
import Link from 'next/link';
import { useState } from 'react';
import { BADGE_ICONS, BADGES, GARDEN_LEVELS, OFFERINGS, REWARD_RULES, SHOP_ITEMS } from '@/lib/rewards/data';
import { badgeProgress, canEarn, maxPetals, shopStatus, walletSummary } from '@/lib/rewards/engine';
import type { BadgeProgress, OfferingKey, ShopCategory } from '@/lib/rewards/types';
import type { ProductKey } from '@/lib/catalog';
import { useFamily } from '@/components/shell/family-context';
import { Bar, GigiTip, Icon, ICONS, Medal, Petal, SectionTitle } from '@/components/ui/primitives';

const OFF = Object.fromEntries(OFFERINGS.map((o) => [o.key, o])) as Record<OfferingKey, (typeof OFFERINGS)[number]>;
const statusText = (b: BadgeProgress) => (b.earned ? 'Earned ' + (b.earnedAt || '').slice(5, 10).split('-').reverse().join('/') : b.badge.secretUntilEarned ? 'Seasonal surprise' : b.goal > 1 ? `${b.have} of ${b.goal}` : 'Not yet');

function useOfferOrder() {
  const f = useFamily();
  const ageOk = (k: OfferingKey) => OFF[k].ageBand === 'all' || OFF[k].ageBand === f.kid.ageBand;
  const owned = (k: OfferingKey) => canEarn(f.rewards, k);
  return { order: OFFERINGS.map((o) => o.key).filter(ageOk).sort((a, b) => Number(owned(b)) - Number(owned(a))), owned, waiting: (k: OfferingKey) => k !== 'free' && f.has(k as ProductKey) && !owned(k) };
}

function WishButton({ k }: { k: ProductKey }) {
  const f = useFamily();
  const wished = f.wishes.includes(k);
  return (
    <button type="button" aria-pressed={wished} disabled={wished || f.isSendingWish(k)} onClick={() => f.toggleWish(k)}
      className={`min-h-[44px] rounded-full px-4 font-extrabold ${wished ? 'bg-rose text-white' : 'border-2 border-rose-soft bg-white text-rose-deep'}`}>{wished ? '♥ Wish sent' : f.isSendingWish(k) ? 'Sending…' : '♡ I’d love this'}</button>
  );
}

export function Wallet() {
  const f = useFamily();
  const w = walletSummary(f.rewards);
  const { order, owned } = useOfferOrder();
  const all = badgeProgress(f.rewards).filter((b) => order.includes(b.badge.offering));
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <section className="relative flex flex-col gap-3 overflow-hidden rounded-[30px] bg-gradient-to-br from-rose-pink via-[#EFE7FB] to-sky p-6">
        <span aria-hidden className="absolute -right-12 -top-16 h-52 w-52 animate-wob bg-white/45" />
        <span className="eyebrow relative text-rose-deep">My petals</span>
        <div className="relative flex items-center gap-3"><span className="animate-bob"><Petal size={54} /></span>
          <span><strong className="block font-display text-[52px] leading-none">{w.balance}</strong><span className="text-sm font-bold text-muted">{w.lifetimeEarned} earned · {w.spent} spent in the shop</span></span></div>
        <div className="relative flex flex-col gap-1.5 rounded-[18px] bg-white/75 p-3">
          <div className="flex justify-between text-sm font-extrabold"><span>Garden level: {w.level.name}</span><span className="font-bold text-muted2">{w.nextLevel ? `${w.toNextLevel} petals to ${w.nextLevel.name}` : 'Top level reached!'}</span></div>
          <Bar value={w.levelProgress} color="linear-gradient(90deg,#E8738A,#C2456A)" track="#FFFFFF" />
        </div>
        <div className="relative flex flex-wrap gap-2"><Link href="/dashboard/badges/shop" className="btn">Garden shop</Link><Link href="/dashboard/badges/how-petals-work" className="btn-ghost">How petals work</Link></div>
      </section>
      <section className="card flex flex-col gap-3">
        <SectionTitle aside={`${all.filter((b) => b.earned).length} of ${all.length} badges`}>Where my petals come from</SectionTitle>
        {order.filter(owned).map((k) => {
          const v = w.byOffering[k] || 0, max = maxPetals(k);
          return (
            <div key={k} className="flex flex-col gap-1">
              <div className="flex justify-between text-sm"><span className="flex items-center gap-2 font-bold"><span className="h-3 w-3 rounded" style={{ background: OFF[k].ink }} />{OFF[k].name}</span><span><strong>{v}</strong> <span className="text-xs text-muted2">{k === 'free' ? 'every day' : `of ${max} possible`}</span></span></div>
              <Bar value={k === 'free' ? Math.min(1, v / 300) : Math.max(0.03, v / max)} color={OFF[k].ink} track={OFF[k].bg} />
            </div>
          );
        })}
        <p className="text-sm text-muted">Petals come from learning, never from money.</p>
      </section>
    </div>
  );
}

export function Shelves() {
  const f = useFamily();
  const { order, owned, waiting } = useOfferOrder();
  const progress = badgeProgress(f.rewards);
  return (
    <div className="flex flex-col gap-5">
      {order.map((k) => {
        const list = progress.filter((b) => b.badge.offering === k), own = owned(k), wait = waiting(k);
        return (
          <section key={k} className="card flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="flex flex-col gap-1"><span className="chip self-start" style={{ background: OFF[k].bg, color: OFF[k].ink }}>{k === 'free' ? 'FREE FOR YOU' : own ? 'IN MY SPACE' : wait ? 'ON ITS WAY' : 'NOT IN MY SPACE YET'}</span><h2 className="h-display text-[22px]">{OFF[k].name}</h2></span>
              <span className="font-extrabold text-muted2">{list.filter((b) => b.earned).length} of {list.length}</span>
            </div>
            {own ? (
              <div className="grid grid-cols-[repeat(auto-fill,minmax(118px,1fr))] gap-x-2.5 gap-y-3.5">
                {list.map((b) => (
                  <Link key={b.badge.id} href={`/dashboard/badges/detail/${b.badge.id}`} aria-label={`${b.badge.name}, ${statusText(b)}`}
                    className="flex flex-col items-center gap-1.5 rounded-[22px] border-b-8 border-[#EBD3BD] bg-cream px-2 pb-3 pt-3.5 transition hover:-translate-y-1">
                    <Medal icon={b.badge.icon} bg={b.badge.bg} ink={b.badge.ink} progress={b.have / b.goal} earned={b.earned} secret={b.badge.secretUntilEarned && !b.earned} />
                    <span className="text-center text-[13px] font-extrabold leading-tight">{b.badge.secretUntilEarned && !b.earned ? 'Secret' : b.badge.name}</span>
                    <span className="text-[11px] font-bold text-muted2">{statusText(b)}</span>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-3.5 rounded-[20px] p-3.5" style={{ background: OFF[k].bg }}>
                <span className="flex gap-1.5">{list.slice(0, 6).map((b) => <span key={b.badge.id} className="grid h-[42px] w-[42px] place-items-center rounded-full bg-white/70"><Icon d={BADGE_ICONS[b.badge.icon]} size={20} stroke="#B9A9C4" /></span>)}</span>
                <span className="min-w-[180px] flex-1 text-sm font-bold">{wait ? `${list.length} badges unlock when your book arrives.` : `${list.length} badges live in ${OFF[k].name}.`}</span>
                {!wait && k !== 'free' && <WishButton k={k as ProductKey} />}
              </div>
            )}
          </section>
        );
      })}
      <GigiTip tone="lav">Badges celebrate what you learn. Nobody sees your shelf unless you tap “Show Mom/Dad”.</GigiTip>
    </div>
  );
}

export function BadgeDetail({ id }: { id?: string }) {
  const f = useFamily();
  const all = badgeProgress(f.rewards);
  const sel = id ? all.find((badge) => badge.badge.id === id) : undefined;
  if (!sel) return <div className="card">This badge could not be found. <Link href="/dashboard/badges">Back to badges</Link></div>;
  const o = OFF[sel.badge.offering];
  const unlocks = SHOP_ITEMS.filter((i) => i.requiresBadgeId === sel.badge.id);
  const next = all.find((b) => b.badge.offering === sel.badge.offering && !b.earned && b.available && b.badge.id !== sel.badge.id && !b.badge.secretUntilEarned);
  const isShared = f.rewards.sharedBadges.includes(sel.badge.id);
  return (
    <div className="flex flex-col gap-5">
      <div className="grid items-start gap-5 lg:grid-cols-2">
        <section className="relative flex flex-col items-center gap-2.5 overflow-hidden rounded-[30px] px-5 py-7 text-center" style={{ background: o.bg }}>
          <span className="animate-bob"><Medal icon={sel.badge.icon} bg={sel.badge.bg} ink={sel.badge.ink} progress={sel.have / sel.goal} earned={sel.earned} size={190} /></span>
          <span className="chip bg-white" style={{ color: o.ink }}>{o.name}</span>
          <h2 className="font-display text-[34px] font-bold leading-tight">{sel.badge.name}</h2>
          <span className="font-bold text-muted">{sel.earned ? 'You earned this!' : sel.available ? 'Keep going, you’re on your way.' : `This badge lives in ${o.name}.`}</span>
          {sel.earned && !['diary.checkin_days', 'journal.entries'].includes(sel.badge.metric) && <button type="button" aria-pressed={isShared} onClick={() => f.toggleBadgeShare(sel.badge.id, !isShared)} className="btn-ghost">{isShared ? '✓ Shown to Mom/Dad' : 'Show Mom/Dad'}</button>}
        </section>
        <div className="flex flex-col gap-3.5">
          <section className="card flex flex-col gap-2.5"><h3 className="font-extrabold">How to earn it</h3><p className="text-base">{sel.badge.howToEarn}</p>
            <div className="flex items-center gap-2.5"><Bar value={sel.have / sel.goal} color={o.ink} /><strong className="text-sm">{sel.have} / {sel.goal}</strong></div>
            <span className="flex items-center gap-1.5 text-sm font-bold text-rose-deep"><Petal />{sel.badge.bonusPetals ? `+${sel.badge.bonusPetals} bonus petals` : 'Petals come from the steps that earn it'}</span></section>
          <section className="card flex flex-col gap-2.5"><h3 className="font-extrabold">What it unlocks in the garden shop</h3>
            {unlocks.length ? <div className="flex flex-wrap gap-2">{unlocks.map((u) => (
              <Link key={u.id} href="/dashboard/badges/shop" className="inline-flex min-h-[52px] items-center gap-2.5 rounded-[18px] bg-butter py-1.5 pl-1.5 pr-3.5 font-extrabold"><span className="grid h-10 w-10 place-items-center rounded-xl bg-white"><Icon d={u.icon} size={22} stroke="#8A6410" width={1.8} /></span><span>{u.name}<span className="block text-xs text-muted2">{u.pricePetals} petals</span></span></Link>
            ))}</div> : <p className="text-sm text-muted">No special item for this one. Its petals still go into your shop wallet.</p>}
          </section>
          {next && (
            <Link href={`/dashboard/badges/detail/${next.badge.id}`} className="flex items-center gap-3.5 rounded-[24px] border border-line bg-white p-4">
              <Medal icon={next.badge.icon} bg={next.badge.bg} ink={next.badge.ink} progress={next.have / next.goal} earned={false} size={60} />
              <span className="flex-1"><span className="eyebrow text-peach-ink">Next badge to chase</span><strong className="block font-display text-xl">{next.badge.name}</strong><span className="text-sm text-muted">{next.badge.howToEarn} · {next.have} of {next.goal}</span></span>→
            </Link>
          )}
        </div>
      </div>
      <section className="card flex flex-col gap-2.5"><h3 className="font-extrabold">More from {o.name}</h3>
        <div className="flex flex-wrap gap-2.5">{all.filter((b) => b.badge.offering === sel.badge.offering).map((b) => (
          <Link key={b.badge.id} href={`/dashboard/badges/detail/${b.badge.id}`} aria-label={b.badge.name} className={`rounded-full p-1 ${b.badge.id === sel.badge.id ? 'outline outline-[3px] outline-offset-2 outline-ink' : ''}`}>
            <Medal icon={b.badge.icon} bg={b.badge.bg} ink={b.badge.ink} progress={b.have / b.goal} earned={b.earned} size={56} secret={b.badge.secretUntilEarned && !b.earned} />
          </Link>
        ))}</div>
      </section>
    </div>
  );
}

export function GardenScene() {
  const f = useFamily();
  const n = Math.min(26, f.flowers);
  const decos = SHOP_ITEMS.filter((item) => item.category === 'decoration' && f.rewards.inventory.includes(item.id)).slice(0, 8);
  const slots = [[300, 120], [70, 112], [210, 150], [380, 140], [140, 92], [440, 104], [30, 150], [480, 150]];
  const cols = ['#F4A3B4', '#C2B0EA', '#FFD08A', '#8ED1A8', '#8EBFE0', '#E8738A'];
  return (
    <svg viewBox="0 0 520 200" className="block w-full" role="img" aria-label={`${n} flowers and ${decos.length} decorations in your garden`}>
      <rect width="520" height="200" fill="#D8ECF8" /><circle cx="460" cy="42" r="22" fill="#FFF4C7" />
      <ellipse cx="120" cy="40" rx="40" ry="12" fill="#fff" opacity=".8" /><ellipse cx="330" cy="30" rx="30" ry="9" fill="#fff" opacity=".7" />
      <path d="M0 120 C 120 96, 260 140, 520 110 V200 H0z" fill="#A8D8BE" /><path d="M0 160 C 140 140, 300 176, 520 150 V200 H0z" fill="#8FC7A8" />
      {Array.from({ length: n }, (_, k) => (
        <g key={k} transform={`translate(${24 + ((k * 37) % 500)} ${150 + ((k * 53) % 40)}) scale(${0.8 + (k % 3) * 0.15})`}>
          <path d="M0 0 V-16" stroke="#5FA27F" strokeWidth="2.4" strokeLinecap="round" />
          <g transform="translate(0 -18)">{[0, 72, 144, 216, 288].map((r) => <ellipse key={r} rx="4" ry="7" cy="-5" fill={cols[k % 6]} transform={`rotate(${r})`} />)}<circle r="3" fill="#FFE27A" /></g>
        </g>
      ))}
      {decos.map((item, k) => (
        <g key={item.id} transform={`translate(${slots[k][0]} ${slots[k][1] - 10}) scale(1.5)`}><circle cx="12" cy="12" r="15" fill="#fff" opacity=".85" /><path d={item.icon} fill="none" stroke="#3D2C4A" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></g>))}
    </svg>
  );
}

export function GardenShop() {
  const f = useFamily();
  const [cat, setCat] = useState<ShopCategory>('decoration');
  const w = walletSummary(f.rewards);
  return (
    <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
      <section className="overflow-hidden rounded-[28px] border border-line bg-white">
        <GardenScene />
        <div className="flex flex-wrap items-center justify-between gap-2.5 px-4 py-3.5"><span className="flex items-center gap-2"><Petal size={30} /><span><strong className="block font-display text-[26px] leading-none">{w.balance} petals</strong><span className="text-xs text-muted2">Level: {w.level.name}</span></span></span><Link href="/dashboard/badges/how-petals-work" className="btn-ghost">Earn more petals</Link></div>
      </section>
      <section className="card flex flex-col gap-3.5">
        <div role="tablist" className="flex gap-1.5 rounded-full bg-paper p-1">
          {([['decoration', 'Decorations'], ['pot', 'Pots'], ['avatar', 'My look']] as const).map(([k, t]) => (
            <button key={k} type="button" role="tab" aria-selected={cat === k} onClick={() => setCat(k)} className={`min-h-[44px] flex-1 rounded-full font-extrabold ${cat === k ? 'bg-ink text-white' : ''}`}>{t}</button>
          ))}
        </div>
        <div className="grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-3">
          {SHOP_ITEMS.filter((i) => i.category === cat).map((i) => {
            const st = shopStatus(f.rewards, i), lockB = st.lockBadgeId ? BADGES.find((b) => b.id === st.lockBadgeId)! : null;
            return (
              <div key={i.id} className="flex flex-col gap-2 rounded-[20px] border border-line p-2.5">
                <div className="relative grid h-[84px] place-items-center rounded-[14px]" style={{ background: st.status === 'owned' ? '#EAF7F1' : st.status === 'locked' ? '#F6F1F4' : cat === 'decoration' ? '#D8ECF8' : cat === 'pot' ? '#FFE3CC' : '#E3DAF5' }}>
                  <Icon d={i.icon} size={46} stroke={st.status === 'locked' ? '#8A7896' : '#3D2C4A'} width={1.6} />
                  {st.status === 'locked' && <span className="absolute right-2 top-2 grid h-[26px] w-[26px] place-items-center rounded-full bg-white text-muted2"><Icon d={ICONS.lock} size={14} /></span>}
                  {i.status === 'proposed' && <span className="chip absolute left-2 top-2 bg-rose px-2 py-px text-white">NEW</span>}
                </div>
                <strong className="text-sm leading-tight">{i.name}</strong>
                <span className="flex items-center gap-1 text-[13px] font-extrabold text-rose-deep"><Petal size={14} />{i.pricePetals ? `${i.pricePetals} petals` : 'Free'}</span>
                {st.status === 'owned' && <span className="grid min-h-[40px] place-items-center rounded-full bg-mint-light text-[13px] font-extrabold text-mint-ink">In my garden ✓</span>}
                {st.status === 'locked' && lockB && <span className="text-xs font-bold text-muted2">Unlock with {lockB.name}{canEarn(f.rewards, lockB.offering) ? '' : ` · in ${OFF[lockB.offering].short}`}</span>}
                {(st.status === 'affordable' || st.status === 'short') && (
                  <button type="button" aria-disabled={st.status === 'short'} onClick={() => { if (st.status !== 'affordable') return; const err = f.buyShopItem(i.id); f.say(err ? 'Couldn’t buy that: ' + err : `${i.name} added to your garden! −${i.pricePetals} petals`); }}
                    className={`min-h-[40px] rounded-full text-[13px] font-extrabold ${st.status === 'affordable' ? 'bg-rose text-white' : 'bg-mist text-muted2'}`}>{st.status === 'affordable' ? 'Get it' : `Need ${st.short} more`}</button>
                )}
              </div>
            );
          })}
        </div>
        <p className="text-center text-[13px] text-muted2">Petals come from learning, never from money. Some items unlock with badges.</p>
      </section>
    </div>
  );
}

export function HowPetalsWork() {
  const f = useFamily();
  const w = walletSummary(f.rewards);
  const { order, owned } = useOfferOrder();
  return (
    <div className="flex flex-col gap-5">
      <section className="card flex flex-col gap-3">
        <SectionTitle>Garden levels</SectionTitle>
        <p className="text-sm text-muted">Every petal you ever earn grows your garden level, even after you spend it.</p>
        <ol className="grid grid-cols-[repeat(auto-fit,minmax(110px,1fr))] gap-2">
          {GARDEN_LEVELS.map((l, i) => { const cur = l.id === w.level.id, past = GARDEN_LEVELS.findIndex((x) => x.id === w.level.id) > i; return (
            <li key={l.id} className={`rounded-[18px] border border-line p-3 text-center ${cur ? 'bg-rose text-white' : past ? 'bg-mint text-mint-ink' : 'bg-white text-muted2'}`}><strong className="block font-display text-xl">{l.name}</strong><span className="text-xs font-bold">{l.minLifetimePetals}+ petals</span></li>); })}
        </ol>
      </section>
      <div className="grid gap-5 lg:grid-cols-2">
        {order.map((k) => (
          <section key={k} className="flex flex-col overflow-hidden rounded-[26px] border border-line bg-white">
            <div className="flex flex-col gap-1 p-4" style={{ background: OFF[k].bg }}>
              <span className="chip self-start bg-white" style={{ color: OFF[k].ink }}>{k === 'free' ? 'FREE' : owned(k) ? 'IN MY SPACE' : 'NOT YET'}</span>
              <strong className="font-display text-[21px] leading-tight">{OFF[k].name}</strong>
              <span className="text-[13px] font-bold text-muted">{k === 'free' ? 'Earn petals as you learn' : `Up to ${maxPetals(k)} petals in total`} · {BADGES.filter((b) => b.offering === k && !['diary.checkin_days', 'journal.entries'].includes(b.metric)).length} badges</span>
            </div>
            <ul className="flex flex-col px-4 pb-3.5 pt-2">
              {REWARD_RULES.filter((r) => r.offering === k).map((r) => (
                <li key={r.id} className="flex items-center gap-2.5 border-b border-[#F3E9EE] py-2.5 last:border-0">
                  <span className="flex-1 text-sm font-semibold">{r.label}<span className="block text-xs text-muted2">{r.cadenceLabel}</span></span>
                  <strong className="inline-flex items-center gap-1 text-rose-deep"><Petal size={14} />+{r.petals}</strong>
                </li>
              ))}
            </ul>
            {!owned(k) && k !== 'free' && !f.has(k as ProductKey) && <div className="px-4 pb-4"><WishButton k={k as ProductKey} /></div>}
          </section>
        ))}
      </div>
    </div>
  );
}
