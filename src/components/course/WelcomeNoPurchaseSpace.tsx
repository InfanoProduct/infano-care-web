"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  BookOpen,
  Check,
  Gift,
  HelpCircle,
  Loader2,
  Lock,
  MessageCircle,
  Play,
  ShoppingBag,
  Sparkles,
  X,
} from "lucide-react";
import { toast } from "react-hot-toast";
import { LearnerProfile } from "@/store/auth-store";
import { useCourseCurriculum } from "@/hooks/use-course";
import {
  ParentSpaceService,
} from "@/services/parent-space.service";
import { ShopService, Product } from "@/services/shop.service";
import { useCartStore, formatProductBadgeLabel } from "@/store/cart-store";

interface WelcomeNoPurchaseSpaceProps {
  user: any;
  learners: LearnerProfile[];
  hasRefunded?: boolean;
  ownsBook?: boolean;
  bookReaderPriceAvailable?: boolean;
}

const FALLBACK_CHAPTERS = [
  {
    id: "ch1",
    number: 1,
    worldName: "Moon Meadow",
    theme: "Periods, puberty & how your cycle works — gently explained.",
    lessonsCount: 3,
    bg: "#EAF4FB",
    ink: "#2F6494",
    freeTag: "Lesson 1.1 free",
  },
  {
    id: "ch2",
    number: 2,
    worldName: "Care Cove",
    theme: "Hygiene, products, disposal & confidence at school.",
    lessonsCount: 4,
    bg: "#EAF7F1",
    ink: "#24735A",
  },
  {
    id: "ch3",
    number: 3,
    worldName: "Comfort Hills",
    theme: "Ease cramps, spot irregularities & when to ask for help.",
    lessonsCount: 3,
    bg: "#FFF1E6",
    ink: "#9A4A16",
  },
  {
    id: "ch4",
    number: 4,
    worldName: "Brave Heart Valley",
    theme: "Safe boundaries, POCSO rights, friendships & big feelings.",
    lessonsCount: 5,
    bg: "#F4F0FB",
    ink: "#5A4385",
  },
];

const FALLBACK_DIGITAL_PRODUCTS: Product[] = [
  {
    id: "prod-girlhood-hernext-foundation",
    slug: "girlhood-hernext-foundation",
    title: "Girlhood: HerNext (Foundation)",
    subtitle: "Gamified expert puberty & confidence course",
    description: "4 worlds, 15 Hinglish video lessons, games, badges & private diary.",
    type: "COURSE",
    format: "DIGITAL",
    price: 499,
    mrp: 999,
    imageUrl: "/all-products-template/img/hernext-screen.webp",
    stock: 99999,
    isActive: true,
    highlights: [
      "4 worlds · 15 Hinglish video lessons",
      "Games, badges & Certificate of Confidence",
      "Instant lifetime access",
    ],
  },
  {
    id: "combo-digital-starter-bundle",
    slug: "digital-starter-bundle",
    title: "Digital Starter Bundle",
    subtitle: "The Awkward Age eBook + Girlhood: HerNext (Foundation)",
    description: "Instant access to the interactive eBook and full HerNext course.",
    type: "COMBO",
    format: "DIGITAL",
    price: 699,
    mrp: 798,
    imageUrl: "/all-products-template/img/hernext-screen.webp",
    stock: 99999,
    isActive: true,
    bundleItems: [
      { slug: "the-awkward-age-ebook", title: "The Awkward Age eBook", type: "EBOOK", format: "DIGITAL" },
      { slug: "girlhood-hernext-foundation", title: "Girlhood: HerNext (Foundation)", type: "COURSE", format: "DIGITAL" },
    ],
    highlights: [
      "Includes The Awkward Age eBook (₹299)",
      "Includes Girlhood: HerNext Course (₹499)",
      "100% digital · no shipping needed",
    ],
  },
  {
    id: "combo-complete-growth-bundle",
    slug: "complete-growth-bundle",
    title: "Complete Growth Bundle",
    subtitle: "The Awkward Age Book + Workbook + Girlhood: HerNext",
    description: "Paperback book & workbook delivered home + instant course access.",
    type: "COMBO",
    format: "HYBRID",
    price: 1099,
    mrp: 1347,
    imageUrl: "/all-products-template/img/cover-aa.webp",
    stock: 500,
    isActive: true,
    bundleItems: [
      { slug: "the-awkward-age-book", title: "The Awkward Age Book", type: "BOOK", format: "PHYSICAL" },
      { slug: "the-awkward-age-workbook", title: "The Awkward Age Workbook", type: "WORKBOOK", format: "PHYSICAL" },
      { slug: "girlhood-hernext-foundation", title: "Girlhood: HerNext (Foundation)", type: "COURSE", format: "DIGITAL" },
    ],
    highlights: [
      "Course unlocks today; print items ship in 4–7 days",
      "Save ₹248 compared to buying separately",
    ],
  },
  {
    id: "prod-the-awkward-age-ebook",
    slug: "the-awkward-age-ebook",
    title: "The Awkward Age eBook",
    subtitle: "Interactive digital puberty guide",
    description: "Read Gigi's story on any device with tap-to-do chapter activities.",
    type: "EBOOK",
    format: "DIGITAL",
    price: 299,
    mrp: 499,
    imageUrl: "/all-products-template/img/cover-aa.webp",
    stock: 99999,
    isActive: true,
    highlights: [
      "Full illustrated book on phone, tablet or laptop",
      "Tap-to-do activities after each chapter",
    ],
  },
  {
    id: "prod-my-body-my-bubble-ebook",
    slug: "my-body-my-bubble-ebook",
    title: "My Body, My Bubble eBook",
    subtitle: "Body-safety picture story for ages 6–10",
    description: "Tara's picture story practising No, Go, Tell with interactive activities.",
    type: "EBOOK",
    format: "DIGITAL",
    price: 199,
    mrp: 299,
    imageUrl: "/all-products-template/img/cover-bb.webp",
    stock: 99999,
    isActive: true,
    highlights: [
      "Made to read together on any device",
      "Instant digital access",
    ],
  },
];

export function WelcomeNoPurchaseSpace({
  user,
  learners,
  hasRefunded = false,
  ownsBook = false,
  bookReaderPriceAvailable = false,
}: WelcomeNoPurchaseSpaceProps) {
  const router = useRouter();
  const { addItem } = useCartStore();
  const { data: curriculum } = useCourseCurriculum();

  const [digitalProducts, setDigitalProducts] = useState<Product[]>([]);

  const [whatsappUpdates, setWhatsappUpdates] = useState<boolean>(
    Boolean(user?.marketingOptIn)
  );
  const [savingWhatsapp, setSavingWhatsapp] = useState(false);

  const [giftModalOpen, setGiftModalOpen] = useState(false);

  const [previewOpen, setPreviewOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;
    ParentSpaceService.getSettings()
      .then((settings) => {
        if (!cancelled && typeof settings?.marketingOptIn === "boolean") {
          setWhatsappUpdates(settings.marketingOptIn);
        }
      })
      .catch(() => {
        // Non-blocking
      });

    ShopService.getProducts()
      .then((list) => {
        if (!cancelled && Array.isArray(list) && list.length > 0) {
          const digitalEligible = list.filter(
            (p) => p.format === "DIGITAL" || p.format === "HYBRID"
          );
          if (digitalEligible.length > 0) {
            setDigitalProducts(digitalEligible);
          }
        }
      })
      .catch(() => {
        // Keep fallback digital products
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleToggleWhatsapp = async (checked: boolean) => {
    const prev = whatsappUpdates;
    setWhatsappUpdates(checked);
    setSavingWhatsapp(true);
    try {
      await ParentSpaceService.updateSettings({ marketingOptIn: checked });
      toast.success(
        checked
          ? "You'll get gentle WhatsApp updates on her first lesson & offers."
          : "WhatsApp updates paused."
      );
    } catch {
      setWhatsappUpdates(prev);
      toast.error("Could not update WhatsApp preference right now.");
    } finally {
      setSavingWhatsapp(false);
    }
  };

  const displayName =
    user?.profile?.displayName?.trim() ||
    user?.username?.trim() ||
    "there";
  const firstName = displayName.split(/\s+/)[0] || "there";

  const primaryLearner = learners[0] || null;
  const lessonSetupHref = primaryLearner
    ? "/dashboard/courses/lesson/l1-1"
    : "/checkout?product=girlhood-hernext-foundation";
  const courseFromDb = digitalProducts.find((p) => p.slug === "girlhood-hernext" || p.slug === "girlhood-hernext-foundation");
  const lessonCtaLabel = primaryLearner
    ? `Try Lesson 1.1 with ${primaryLearner.name}`
    : courseFromDb?.price
      ? `Unlock Girlhood: HerNext · ₹${Math.round(courseFromDb.price).toLocaleString("en-IN")}`
      : "Unlock Girlhood: HerNext";

  const handleUnlockProduct = (product: Product) => {
    addItem(product, 1);
    router.push("/checkout");
  };

  const liveCourse: any = curriculum?.course || null;
  const courseChapters =
    liveCourse?.chapters && liveCourse.chapters.length > 0
      ? liveCourse.chapters
      : null;

  const totalChapters = liveCourse?.chapterCount || 4;
  const totalLessons = liveCourse?.lessonCount || 15;
  const coursePrice =
    typeof liveCourse?.price === "number" && liveCourse.price > 0
      ? liveCourse.price
      : 499;
  const courseMrp =
    typeof liveCourse?.mrp === "number" && liveCourse.mrp > coursePrice
      ? liveCourse.mrp
      : 999;

  return (
    <div className="min-h-screen bg-[#FBF8F6] text-[#3D2C4A] font-['Noto_Sans',sans-serif]">
      {/* Parent space navigation */}
      <header className="bg-white border-b border-[#F1E4E8] sticky top-0 z-20">
        <div className="max-w-[1180px] mx-auto px-5 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              href="/dashboard/parent"
              className="relative z-10 block h-12 w-40 shrink-0 -ml-2 hover:opacity-90 transition-opacity md:h-14 md:w-48 lg:h-16 lg:w-52"
            >
              <Image
                src="/logo/infano-logo-for-light-bg.png"
                alt="Infano"
                fill
                sizes="(max-width: 768px) 160px, (max-width: 1024px) 192px, 208px"
                className="object-contain object-left"
                priority
              />
            </Link>
            <span className="font-bold text-[18px] sm:text-[20px] text-[#3D2C4A] border-l border-[#F1E4E8] pl-3">
              Parent space
            </span>
          </div>

          <nav aria-label="Parent space navigation" className="flex flex-wrap items-center gap-2 sm:gap-4 text-[14px] sm:text-[15px] font-semibold">
            <Link href="/dashboard/orders" className="inline-flex text-[#3D2C4A] hover:text-[#C2456A] px-2 py-1">
              Orders
            </Link>
            <Link href="/dashboard/settings" className="inline-flex text-[#3D2C4A] hover:text-[#C2456A] px-2 py-1">
              Settings
            </Link>
            <Link
              href="/dashboard/help"
              className="inline-flex items-center gap-1.5 text-[#3D2C4A] hover:text-[#C2456A] transition-colors"
            >
              <HelpCircle size={15} />
              <span>Help</span>
            </Link>
            {primaryLearner && (
              <Link
                href="/dashboard/picker"
                className="inline-flex items-center gap-1.5 text-[#3D2C4A] hover:text-[#C2456A] bg-[#FFFAF6] border border-[#F1E4E8] rounded-full px-3 py-1.5 text-sm"
              >
                Switch profile
              </Link>
            )}
          </nav>
        </div>
      </header>

      <main className="max-w-[1180px] mx-auto px-5 py-7 sm:py-9 flex flex-col gap-6">
        {/* Row 1: Personalized Welcome + Gift Code Card */}
        <section className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-4 items-stretch">
          {hasRefunded ? (
            <div className="bg-[#EAF7F1] border border-[#CFEADD] rounded-[24px] px-6 py-5 sm:px-7 sm:py-6 flex flex-col justify-center">
              <h1 className="m-0 font-['Baloo_2',sans-serif] text-2xl sm:text-[28px] font-bold leading-tight text-[#3D2C4A]">
                Welcome back, {firstName}. Your refund is taken care of.
              </h1>
              <p className="m-0 mt-1.5 text-sm sm:text-[15px] text-[#355A49] leading-relaxed">
                You can come back anytime — Lesson 1.1 is always free, and nothing she wrote or earned is gone.
              </p>
            </div>
          ) : (
            <div className="bg-[#FFF1E6] border border-[#F5DAC5] rounded-[24px] px-6 py-5 sm:px-7 sm:py-6 flex flex-col justify-center">
              <div className="text-xs font-extrabold uppercase tracking-wider text-[#9A4A16] mb-1">
                {ownsBook ? `Welcome back, ${firstName}` : `Hi ${firstName}`}
              </div>
              <h1 className="m-0 font-['Baloo_2',sans-serif] text-2xl sm:text-[28px] font-bold leading-tight text-[#3D2C4A]">
                {ownsBook
                  ? bookReaderPriceAvailable
                    ? "Your Gigi book is a lovely place to start"
                    : "Your Gigi book order is underway"
                  : "Let’s start with one free lesson — no payment needed"}
              </h1>
              <p className="m-0 mt-1.5 text-sm sm:text-[15px] text-[#5E4B6B] leading-relaxed">
                {ownsBook
                  ? bookReaderPriceAvailable
                    ? "Add the full HerNext course for ₹299 as a Gigi book owner."
                    : "Once your book arrives and payment is collected, you can add the full HerNext course for ₹299."
                  : "Try Lesson 1.1 with your daughter first. Buy the full course only if it feels right for both of you."}
              </p>
              {ownsBook && bookReaderPriceAvailable && (
                <Link
                  href="/checkout?product=girlhood-hernext-foundation"
                  className="mt-4 inline-flex min-h-[44px] w-fit items-center justify-center gap-2 rounded-full bg-[#C2456A] px-5 text-sm font-bold text-white transition-colors hover:bg-[#A8365A]"
                >
                  Add HerNext for ₹299
                  <ArrowRight size={16} />
                </Link>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={() => {
              setGiftModalOpen(true);
            }}
            className="text-left bg-white hover:bg-[#FFFAF6] border border-[#E9DDE6] hover:border-[#C2456A]/50 rounded-[24px] px-5 py-4 flex items-center gap-4 transition-all shadow-2xs cursor-pointer"
          >
            <span className="w-12 h-12 rounded-2xl bg-[#FFF4C7] grid place-items-center shrink-0">
              <Gift size={22} className="text-[#8A6410]" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="font-['Baloo_2',sans-serif] text-lg font-bold text-[#3D2C4A] leading-tight">
                Have a gift code?
              </div>
              <div className="text-xs sm:text-[13px] text-[#6E5B7A] mt-0.5 leading-snug">
                Redeem a HerNext gift or contact our team for help.
              </div>
            </div>
            <ArrowRight size={17} className="text-[#8A7896] shrink-0" />
          </button>
        </section>

        {/* Row 2: Free Lesson 1.1 Hero */}
        <section
          className="rounded-[28px] overflow-hidden border border-[#B7D8EF] shadow-xs"
          style={{
            background: "linear-gradient(135deg, #D8ECF8 0%, #B7D8EF 100%)",
          }}
        >
          <div className="p-6 sm:p-8 lg:p-9 grid grid-cols-1 lg:grid-cols-[1.35fr_auto] gap-6 items-center">
            <div className="flex flex-col gap-3">
              <div>
                <span className="inline-flex items-center gap-1.5 bg-white/90 text-[#2F6494] text-[11px] font-extrabold uppercase tracking-wider px-3.5 py-1 rounded-full">
                  <Sparkles size={12} />
                  {primaryLearner
                    ? "FREE · NO PAYMENT NEEDED"
                    : ownsBook
                      ? "GIGI BOOK OWNER OFFER"
                      : "EXPLORE HERNEXT"}
                </span>
              </div>

              <h2 className="m-0 font-['Baloo_2',sans-serif] text-2xl sm:text-[34px] font-bold text-[#3D2C4A] leading-tight">
                {primaryLearner
                  ? "Start with Lesson 1.1: The Menstrual Cycle"
                  : ownsBook
                    ? "Continue with the HerNext course"
                    : "Start her learning journey with HerNext"}
              </h2>

              <p className="m-0 text-sm sm:text-[15px] text-[#3E4F63] max-w-2xl leading-relaxed">
                {primaryLearner
                  ? "Meet Gigi, watch the expert video together, play Build-a-Cycle Moon and earn her first badge. Everything she unlocks today stays saved if you decide to buy."
                  : ownsBook
                    ? "Your Gigi book is ready to pair with the HerNext course. Add the course whenever you’re ready."
                    : "Explore expert-led lessons, activities and parent guidance. Her profile setup will be ready when you choose a course."}
              </p>

              <div className="flex flex-wrap gap-2.5 pt-1">
                {(primaryLearner
                  ? [
                      { n: "1.", label: "Expert video (15m)" },
                      { n: "2.", label: "Build-a-Cycle Moon game" },
                      { n: "3.", label: "First flower + badge" },
                    ]
                  : [
                      { n: "1.", label: `${totalChapters} chapters · ${totalLessons} lessons` },
                      { n: "2.", label: "Activities and badges" },
                      { n: "3.", label: "Parent guidance" },
                    ]
                ).map((step) => (
                  <span
                    key={step.label}
                    className="inline-flex items-center gap-1.5 bg-white/90 border border-white rounded-full px-3.5 py-1.5 text-xs sm:text-[13px] font-bold text-[#3D2C4A] shadow-2xs"
                  >
                    <span className="text-[#2F6494] font-extrabold">{step.n}</span>
                    {step.label}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex flex-col items-stretch lg:items-end gap-2.5 shrink-0">
              <Link
                href={lessonSetupHref}
                className="inline-flex items-center justify-center gap-2 min-h-[54px] px-7 rounded-full bg-[#C2456A] hover:bg-[#A8365A] text-white font-bold text-base shadow-md transition-all active:scale-[0.98]"
              >
                <Play size={16} fill="currentColor" />
                <span>{lessonCtaLabel}</span>
                <ArrowRight size={16} />
              </Link>
              <div className="text-xs font-semibold text-[#2F6494] text-center lg:text-right">
                {primaryLearner ? (
                  <>
                    Profile ready for {primaryLearner.name} ·{" "}
                    <Link
                      href="/dashboard/picker"
                      className="underline hover:text-[#3D2C4A]"
                    >
                      Switch profile
                    </Link>
                  </>
                ) : ownsBook && !bookReaderPriceAvailable ? (
                  "Reader pricing unlocks after your book order is paid"
                ) : (
                  "Choose a plan to get started"
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Row 3: Unlock Your Dashboard (Live Digital & Hybrid Products) */}
        <section className="flex flex-col gap-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#C2456A] mb-1">
                <Lock size={12} />
                <span>Dashboard Access Requires a Digital Product</span>
              </span>
              <h2 className="m-0 font-['Baloo_2',sans-serif] text-xl sm:text-2xl font-bold text-[#3D2C4A]">
                Unlock your Infano learning space
              </h2>
              <p className="m-0 text-sm text-[#6E5B7A]">
                Choose any digital course, interactive eBook, or bundle below for instant dashboard access.
              </p>
            </div>
            <Link
              href="/all-products"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#C2456A] hover:underline"
            >
              <span>Browse all products</span>
              <ArrowRight size={15} />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 items-stretch">
            {digitalProducts.map((product) => {
              const isBestValue = product.slug === "complete-growth-bundle";
              const formatLabel = formatProductBadgeLabel(product.format);
              const highlights = Array.isArray(product.highlights) ? product.highlights : [];
              const bundleItems = Array.isArray(product.bundleItems) ? product.bundleItems : [];
              const savings =
                product.mrp && product.mrp > product.price ? product.mrp - product.price : 0;

              return (
                <div
                  key={product.id}
                  className={`bg-white rounded-[24px] p-5 flex flex-col justify-between gap-4 relative transition-shadow hover:shadow-md ${
                    isBestValue
                      ? "border-2 border-[#E8738A] shadow-sm"
                      : "border border-[#E9DDE6] shadow-2xs"
                  }`}
                >
                  {isBestValue && (
                    <span className="absolute -top-3 left-5 rounded-full bg-[#E8738A] text-white text-[10px] font-extrabold uppercase tracking-wider px-3 py-1">
                      BEST VALUE
                    </span>
                  )}

                  <div className="flex flex-col gap-3">
                    <div className="flex items-start gap-3.5">
                      <div className="w-16 h-20 rounded-2xl overflow-hidden bg-[#F8F3F6] shrink-0 border border-[#EFE5DF]">
                        {product.imageUrl ? (
                          <img
                            src={product.imageUrl}
                            alt={product.title}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-[#C2456A]/40">
                            <ShoppingBag size={24} />
                          </div>
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5 mb-1">
                          <span
                            className={`text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                              product.format === "HYBRID"
                                ? "bg-[#FDEFF0] text-[#A8365A]"
                                : "bg-[#E6F4FE] text-[#1E6BA8]"
                            }`}
                          >
                            {formatLabel}
                          </span>
                          <span className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#F5EFF3] text-[#5A4369]">
                            {product.type || "DIGITAL"}
                          </span>
                        </div>

                        <h3 className="m-0 font-['Baloo_2',sans-serif] text-lg font-bold text-[#3D2C4A] leading-snug">
                          {product.title}
                        </h3>
                        {product.subtitle && (
                          <p className="m-0 text-xs text-[#6E5B7A] mt-0.5 line-clamp-2">
                            {product.subtitle}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-baseline gap-2">
                      <span className="font-['Baloo_2',sans-serif] text-2xl font-extrabold text-[#3D2C4A]">
                        ₹{product.price.toLocaleString("en-IN")}
                      </span>
                      {product.mrp && product.mrp > product.price && (
                        <span className="text-xs text-[#8A7896] line-through">
                          ₹{product.mrp.toLocaleString("en-IN")}
                        </span>
                      )}
                      {savings > 0 && (
                        <span className="text-[11px] font-extrabold text-[#2F7F62] bg-[#EAF7F1] px-2 py-0.5 rounded-full">
                          Save ₹{savings.toLocaleString("en-IN")}
                        </span>
                      )}
                    </div>

                    {bundleItems.length > 0 ? (
                      <ul className="m-0 p-2.5 rounded-xl bg-[#FFFAF6] border border-[#EFE5DF] list-none flex flex-col gap-1 text-xs text-[#4A3958]">
                        <li className="text-[10px] font-extrabold uppercase tracking-wider text-[#8A7896]">
                          Includes:
                        </li>
                        {bundleItems.map((bi) => (
                          <li key={bi.slug} className="flex items-center justify-between gap-2">
                            <span className="truncate font-semibold">• {bi.title}</span>
                            <span className="text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded-full bg-white border border-[#E6DCE4]">
                              {formatProductBadgeLabel(bi.format)}
                            </span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      highlights.length > 0 && (
                        <ul className="m-0 p-0 list-none flex flex-col gap-1.5 text-xs text-[#4A3958]">
                          {highlights.slice(0, 3).map((h, i) => (
                            <li key={i} className="flex items-start gap-2">
                              <Check size={14} className="text-[#2F7F62] shrink-0 mt-0.5" />
                              <span>{h}</span>
                            </li>
                          ))}
                        </ul>
                      )
                    )}
                  </div>

                  <div className="pt-3 border-t border-[#F1E4E8] flex items-center gap-2">
                    <Link
                      href={`/products/${product.slug || product.id}`}
                      className="px-4 min-h-[42px] rounded-full border border-[#E2D6DE] text-[#3D2C4A] hover:bg-[#F7EFF4] font-bold text-xs inline-flex items-center justify-center transition-colors"
                    >
                      Details
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleUnlockProduct(product)}
                      className="flex-1 min-h-[42px] px-4 rounded-full bg-[#C2456A] hover:bg-[#A8365A] text-white font-bold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                    >
                      <span>Unlock now · ₹{product.price.toLocaleString("en-IN")}</span>
                      <ArrowRight size={14} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Row 4: What's Inside the Course (4 Chapter Cards) */}
        <section className="flex flex-col gap-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="m-0 font-['Baloo_2',sans-serif] text-xl sm:text-2xl font-bold text-[#3D2C4A]">
              What&apos;s inside the course
            </h2>
            <button
              type="button"
              onClick={() => setPreviewOpen(true)}
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#C2456A] hover:underline cursor-pointer"
            >
              <span>Preview every lesson</span>
              <ArrowRight size={15} />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {(courseChapters
              ? courseChapters.map((ch: any, idx: number) => {
                  const fb = FALLBACK_CHAPTERS[idx] || FALLBACK_CHAPTERS[0];
                  return {
                    id: ch.id,
                    number: ch.number,
                    worldName: ch.worldName,
                    theme: ch.theme || fb.theme,
                    lessonsCount: ch.lessons?.length || fb.lessonsCount,
                    bg: ch.colors?.soft || fb.bg,
                    ink: ch.colors?.ink || fb.ink,
                    freeTag: ch.lessons?.some((l: any) => l.freePreview)
                      ? "Lesson 1.1 free"
                      : undefined,
                  };
                })
              : FALLBACK_CHAPTERS
            ).map((ch: any) => (
              <div
                key={ch.id}
                style={{ backgroundColor: ch.bg }}
                className="rounded-[22px] p-5 border border-black/5 flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span
                      style={{ color: ch.ink }}
                      className="text-[11px] font-extrabold uppercase tracking-wider"
                    >
                      Chapter {ch.number} · {ch.lessonsCount} lessons
                    </span>
                    {ch.freeTag ? (
                      <span className="text-[10px] font-extrabold bg-white text-[#2F6494] px-2 py-0.5 rounded-full">
                        {ch.freeTag}
                      </span>
                    ) : (
                      <Lock size={13} style={{ color: ch.ink }} className="opacity-70" />
                    )}
                  </div>
                  <div className="font-['Baloo_2',sans-serif] text-lg font-bold text-[#3D2C4A] leading-snug">
                    {ch.worldName}
                  </div>
                  <p className="m-0 mt-1 text-xs sm:text-[13px] text-[#5E4B6B] leading-relaxed">
                    {ch.theme}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Row 5: WhatsApp Updates Opt-in Card */}
        <section className="bg-white border border-[#E9DDE6] rounded-[24px] px-6 py-5 flex flex-wrap items-center justify-between gap-4 shadow-2xs">
          <div className="flex items-start sm:items-center gap-3.5">
            <span className="w-11 h-11 rounded-2xl bg-[#EAF7F1] text-[#24735A] grid place-items-center shrink-0">
              <MessageCircle size={20} />
            </span>
            <div>
              <div className="font-bold text-base text-[#3D2C4A]">
                Prefer to take your time?
              </div>
              <div className="text-xs sm:text-sm text-[#6E5B7A]">
                We can WhatsApp you when she finishes Lesson 1.1 or if there&apos;s an offer.
              </div>
            </div>
          </div>

          <label className="inline-flex items-center gap-2.5 bg-[#FFFAF6] border border-[#E9DDE6] rounded-full px-4 py-2 text-sm font-bold text-[#3D2C4A] cursor-pointer select-none">
            <input
              type="checkbox"
              checked={whatsappUpdates}
              disabled={savingWhatsapp}
              onChange={(e) => handleToggleWhatsapp(e.target.checked)}
              className="w-4 h-4 accent-[#C2456A] cursor-pointer"
            />
            <span>Send updates</span>
            {savingWhatsapp && <Loader2 size={14} className="animate-spin text-[#C2456A]" />}
          </label>
        </section>
      </main>

      {/* Gift code help */}
      {giftModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-[28px] border border-[#E9DDE6] max-w-md w-full p-6 shadow-xl flex flex-col gap-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="w-10 h-10 rounded-xl bg-[#FFF4C7] grid place-items-center shrink-0">
                  <Gift size={18} className="text-[#8A6410]" />
                </span>
                <div>
                  <h3 className="m-0 font-['Baloo_2',sans-serif] text-xl font-bold text-[#3D2C4A]">
                    Have a gift code?
                  </h3>
                  <p className="m-0 text-xs text-[#6E5B7A]">
                    Our team can help you redeem your HerNext gift.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setGiftModalOpen(false)}
                className="p-1.5 rounded-full hover:bg-[#F7F1F4] text-[#6E5B7A] cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="border-t border-[#F1E4E8] pt-3 flex items-center justify-between text-xs text-[#6E5B7A]">
              <span>Need help with your gift?</span>
              <Link
                href="/dashboard/help"
                className="font-bold text-[#C2456A] hover:underline"
              >
                Contact Help →
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Preview Every Lesson Modal */}
      {previewOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-[28px] border border-[#E9DDE6] max-w-2xl w-full max-h-[82vh] flex flex-col shadow-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-[#F1E4E8] flex items-center justify-between">
              <div>
                <h3 className="m-0 font-['Baloo_2',sans-serif] text-xl font-bold text-[#3D2C4A]">
                  Full HerNext Curriculum ({totalChapters} chapters · {totalLessons} lessons)
                </h3>
                <p className="m-0 text-xs text-[#6E5B7A]">
                  Lesson 1.1 is open free · Lessons 1.2–4.5 unlock when you enroll
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewOpen(false)}
                className="p-1.5 rounded-full hover:bg-[#F7F1F4] text-[#6E5B7A] cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-6 overflow-y-auto flex flex-col gap-4">
              {(courseChapters || []).map((ch: any) => (
                <div
                  key={ch.id}
                  style={{ backgroundColor: ch.colors?.soft || "#FBF8F6" }}
                  className="rounded-2xl p-4 border border-black/5"
                >
                  <div
                    style={{ color: ch.colors?.ink || "#3D2C4A" }}
                    className="text-xs font-extrabold uppercase tracking-wider mb-1"
                  >
                    Chapter {ch.number} · {ch.worldName}
                  </div>
                  <div className="flex flex-col gap-2 mt-2">
                    {(ch.lessons || []).map((l: any) => (
                      <div
                        key={l.id}
                        className="bg-white/90 rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-3"
                      >
                        <div>
                          <div className="text-sm font-bold text-[#3D2C4A]">
                            {l.code} · {l.title}
                          </div>
                          {l.tagline && (
                            <div className="text-xs text-[#6E5B7A]">{l.tagline}</div>
                          )}
                        </div>
                        {l.freePreview ? (
                          <Link
                            href={lessonSetupHref}
                            className="inline-flex items-center gap-1 rounded-full bg-[#C2456A] text-white text-xs font-bold px-3 py-1.5 shrink-0"
                          >
                            <Play size={11} fill="currentColor" /> Free
                          </Link>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#F3ECF0] text-[#8A7896] text-xs font-bold px-2.5 py-1 shrink-0">
                            <Lock size={11} /> Locked
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="px-6 py-4 border-t border-[#F1E4E8] bg-[#FFFAF6] flex flex-wrap items-center justify-between gap-3">
              <Link
                href={lessonSetupHref}
                className="text-sm font-bold text-[#2F6494] hover:underline"
              >
                Try Lesson 1.1 free first →
              </Link>
              <Link
                href="/checkout?product=girlhood-hernext-foundation"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#C2456A] hover:bg-[#A8365A] text-white text-sm font-bold px-5 py-2.5"
              >
                <span>Unlock full course · ₹{coursePrice.toLocaleString("en-IN")}</span>
                <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
