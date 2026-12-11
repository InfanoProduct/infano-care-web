export interface ExpertMember {
  initials: string;
  name: string;
  role: string;
  specialty: string;
  reviews: string;
  quote: string;
  bg: string;
  ink: string;
  imageSrc: string;
  objectPosition: string;
}

export const EXPERTS: ExpertMember[] = [
  {
    initials: 'IK',
    name: 'Dr. Isha Kapoor',
    role: 'Gynaecologist',
    specialty: 'Menstrual Health Specialist',
    reviews: 'Periods, puberty and body changes',
    quote: 'Helping young girls embrace their changing bodies with confidence and zero hesitation is my core focus.',
    bg: '#FBD3DC',
    ink: '#7A1F3D',
    imageSrc: '/home-template/img/expert-isha.webp',
    objectPosition: '50% 20%',
  },
  {
    initials: 'GL',
    name: 'Ms. Gazal Luthra',
    role: 'Counselling Psychologist',
    specialty: 'Psychotherapist',
    reviews: 'Safety, boundaries and talking to parents',
    quote: 'As a counselling psychologist, I support adolescent girls in understanding and managing their emotions during a crucial stage of their development.',
    bg: '#D4EFE4',
    ink: '#1F6B50',
    imageSrc: '/home-template/img/expert-gazal.webp',
    objectPosition: '50% 18%',
  },
  {
    initials: 'JM',
    name: 'Jasika Makhija',
    role: 'Clinical Nutritionist',
    specialty: 'Dietetics',
    reviews: 'Food, energy and growing bodies',
    quote: 'Good nutrition is the foundation of self-confidence. I help girls build healthy relationships with food so they can shine from the inside out.',
    bg: '#FFF4C7',
    ink: '#7A5A10',
    imageSrc: '/home-template/img/expert-jasika.webp',
    objectPosition: '50% 15%',
  },
  {
    initials: 'SC',
    name: 'Ms. Shipra Chawla',
    role: 'Soft-Skills Coach',
    specialty: '15+ years · 1,500+ students trained',
    reviews: 'Confidence, voice and communication',
    quote: 'With over 15 years of experience, I have trained 1,500+ students in communication, soft skills, and life skills.',
    bg: '#D8ECF8',
    ink: '#1F4F7A',
    imageSrc: '/home-template/img/expert-shipra.webp',
    objectPosition: '50% 14%',
  },
];

export const ABOUT_HERO_BUBBLES = [
  { text: 'Is this normal?', left: '4%', top: '4%', bg: '#FFFFFF', rot: '-4deg', cls: '' },
  { text: 'Why do I feel like this?', left: '42%', top: '16%', bg: '#FBD3DC', rot: '3deg', cls: 'd2' },
  { text: 'Can I swim on my period?', left: '12%', top: '34%', bg: '#E3DAF5', rot: '-2deg', cls: 'd3' },
  { text: 'How do I say no to a friend?', left: '30%', top: '52%', bg: '#FFFFFF', rot: '4deg', cls: '' },
  { text: 'Who can I ask?', left: '58%', top: '66%', bg: '#D4EFE4', rot: '-3deg', cls: 'd2' },
  { text: 'Why is my body changing?', left: '6%', top: '82%', bg: '#FFF4C7', rot: '2deg', cls: 'd3' },
];

export const ABOUT_TIMELINE = [
  {
    year: '2023',
    dot: '#F4A3B4',
    title: 'Listening first',
    desc: 'Hundreds of conversations with girls, parents and teachers about what growing up really feels like.',
  },
  {
    year: '2024',
    dot: '#B79CE6',
    title: 'Into classrooms',
    desc: 'Our school curriculum brings menstrual health and life skills into classrooms across India.',
  },
  {
    year: '2025',
    dot: '#8ED1A8',
    title: 'Gigi arrives',
    desc: 'The Awkward Age: 230 illustrated pages, 9 chapters, reviewed by a gynaecologist and a psychologist.',
  },
  {
    year: '2026',
    dot: '#FFD86B',
    title: 'Girlhood: HerNext',
    desc: 'A gamified course with a private diary, badges and a parent space that never shows her diary.',
  },
  {
    year: 'NEXT',
    dot: '#8EBFE8',
    title: 'Every stage, 6 to 18',
    desc: 'My Body, My Bubble for ages 6 to 10, and more books for every stage of growing up.',
  },
];

export const ABOUT_NUMBERS = [
  { val: '120M+', label: 'adolescent girls in India', bg: '#FBD3DC' },
  { val: '1,000+', label: 'families & girls learning with Infano', bg: '#E3DAF5' },
  { val: '25+', label: 'partner schools', bg: '#D4EFE4' },
  { val: '15+', label: 'cities and towns across India', bg: '#FFF4C7' },
];

export const SAFETY_RULES = [
  { num: '1', title: 'No ads to children', desc: 'Her space never shows ads, offers or prices.', bg: '#C2456A' },
  { num: '2', title: 'We never sell data', desc: 'Not to advertisers, not to anyone.', bg: '#8E73C9' },
  { num: '3', title: 'Moderation', desc: 'Anything shared in community spaces is checked before it appears.', bg: '#2F7F62' },
  { num: '4', title: 'Expert-reviewed', desc: 'Every health and safety page is checked by our council.', bg: '#E0A100' },
  { num: '5', title: 'Least data', desc: 'We ask only for what we need, like her first name, never her surname or school.', bg: '#C2456A' },
  { num: '6', title: 'Secure payments', desc: 'Cards and UPI are handled by Razorpay. We never see your card number.', bg: '#8E73C9' },
  { num: '7', title: 'Discreet delivery', desc: 'Plain parcels. Nothing on the label says what’s inside.', bg: '#2F7F62' },
  { num: '8', title: 'Delete any time', desc: 'Withdraw consent and her profile is deleted.', bg: '#E0A100' },
];

export const SAFETY_DATA_TABLE = [
  { what: 'Parent name, mobile, email', why: 'Sign-in, receipts, support', when: 'While your account is active' },
  { what: 'Delivery address', why: 'Shipping printed books', when: 'Until delivery + returns window' },
  { what: 'Payment status', why: 'Orders, refunds, invoices', when: 'As required by law' },
  { what: 'Her first name, age, avatar', why: 'Her space and certificates', when: 'Until you delete her profile' },
  { what: 'Her progress and badges', why: 'Her journey and your parent view', when: 'Until you delete her profile' },
  { what: 'Her diary, journal, reflect', why: 'Only for her to read', when: 'Until she or you delete it' },
  { what: 'Device logs', why: 'Security and fixing bugs', when: 'Up to 90 days' },
];

export interface LegalPolicyItem {
  id: 'terms' | 'privacy' | 'refund' | 'pricing' | 'shipping';
  t: string;
  short: string;
  bg: string;
  ink: string;
  icon: string;
  plain: string[];
  cl: [string, string][];
}

export const LEGAL_POLICIES: LegalPolicyItem[] = [
  {
    id: 'terms',
    t: 'Terms and conditions',
    short: 'Terms',
    bg: '#E3DAF5',
    ink: '#4A3585',
    icon: 'M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h5',
    plain: [
      'Infano’s books, eBooks, courses and kits are for your family’s personal use.',
      'A parent or guardian (18+) buys and gives consent; children use Infano through a parent’s account.',
      'We teach. We don’t diagnose. For health worries, see a doctor.',
    ],
    cl: [
      ['Who we are', 'Infano (infano.care) is run by BerryBird Technologies Private Limited (“Infano”, “we”). These terms apply to our website, the HerNext app, eBooks, printed books, kits and school programmes.'],
      ['Who can buy', 'You must be 18 or older and a parent, legal guardian or school representative. Children use Infano only through a parent’s or school’s account, after a parent gives consent.'],
      ['Your account', 'Your account is linked to your mobile number and you sign in with a one-time password (OTP). Keep your phone and parent PIN safe. Each digital purchase includes up to 2 learner profiles in one family.'],
      ['What you may do', 'Read, watch and use what you buy for your own family. Please don’t copy, record, resell, share or upload our books, videos, activities or text, or let people outside your family use your account.'],
      ['Education, not medical advice', 'Our content is general health and life-skills education reviewed by experts. It is not a diagnosis or treatment. In an emergency call 112. For a child who needs care and protection, call Childline 1098.'],
      ['Being kind and safe', 'Don’t misuse Infano, try to break it or use it to harm anyone. We may suspend accounts that put children at risk.'],
      ['Our content', 'All books, illustrations, characters (including Gigi), videos and text belong to Infano or our licensors.'],
      ['Our responsibility', 'We work hard to keep Infano accurate and available, but we can’t promise it will never have errors or downtime. Our total liability for any purchase is limited to the amount you paid for it.'],
      ['Law and disputes', 'These terms are governed by the laws of India. Courts at Raipur, Chhattisgarh have jurisdiction. Please talk to us first: most problems are solved in a message.'],
      ['Changes', 'If we change these terms, we’ll update the date above and tell you by email or WhatsApp if the change matters to you.'],
    ],
  },
  {
    id: 'privacy',
    t: 'Privacy policy',
    short: 'Privacy',
    bg: '#D4EFE4',
    ink: '#1F6B50',
    icon: 'M5 11h14v10H5zM8 11V8a4 4 0 0 1 8 0v3',
    plain: [
      'We collect only what we need to run Infano.',
      'We never sell your data and never show ads to children.',
      'Her diary, journal and reflect answers stay private to her, even from you.',
    ],
    cl: [
      ['Who is responsible', 'BerryBird Technologies Private Limited is the Data Fiduciary for the personal data described here, under India’s Digital Personal Data Protection Act, 2023.'],
      ['What we collect', 'About you: name, mobile number, email (optional), delivery address for printed items and payment status. Cards and UPI are handled by Razorpay; we never see your full card number. About your daughter: first name, age, avatar, a scrambled PIN, progress, badges and anything she chooses to write in her private spaces. Technical: basic device and app logs to keep things secure.'],
      ['Why we use it', 'To deliver what you bought, show you her progress, take payments and refunds, answer support, keep accounts safe and meet legal duties. We do not profile children for advertising.'],
      ['Consent for your child', 'Before her profile is created you verify your phone with an OTP and give consent. You can withdraw consent any time in Settings, which deletes her profile.'],
      ['What you see, and what stays hers', 'You see chapters and lessons finished, activities done, badges and certificates. Her diary, journal, worry jar, mood colours, trusted circle and reflect answers are never shown to parents, and our staff do not read them. If we learn a child may be at risk of harm, the law (including the POCSO Act) may require us to tell the authorities.'],
      ['Who we share it with', 'Only service providers who help run Infano (hosting, payments, delivery partners, messaging), under contract and only for that purpose. Schools see only the class-level information described in their agreement.'],
      ['How long we keep it', 'While your account is active, and up to 30 days after you delete it, except where the law requires longer (for example, invoices).'],
      ['Your rights', 'Ask to see, correct or delete your data, withdraw consent, or nominate someone to act for you. Write to the Grievance Officer (see Report a concern).'],
      ['Keeping it safe', 'Access controls, encryption of data in transit, and regular security reviews.'],
    ],
  },
  {
    id: 'refund',
    t: 'Cancellations and refunds',
    short: 'Refunds',
    bg: '#FBD3DC',
    ink: '#7A1F3D',
    icon: 'M4 5h16v14H4zM8 9h8M8 13h5',
    plain: [
      'Changed your mind about something digital? Full refund within 7 days.',
      'Printed items: cancel free before they ship, or return unopened within 7 days of delivery.',
      'Damaged or wrong item? We replace it for free.',
    ],
    cl: [
      ['Digital: eBooks and HerNext', 'Full refund within 7 days of purchase, for any reason. Access ends when the refund is processed.'],
      ['Printed books and workbooks', 'Cancel any time before dispatch for a full refund. After delivery, return unused, unopened items within 7 days. We arrange the pickup where available.'],
      ['Bundles', 'If a bundle has digital and printed parts, you can return the printed part and keep the digital part (or the reverse). We refund the price of the part you return, as shown on the bundle page.'],
      ['Damaged, wrong or lost', 'Tell us within 48 hours of delivery with a photo. We send a free replacement. A parcel lost in transit is replaced at no cost.'],
      ['Gifts', 'A gift can be refunded to the person who paid within 7 days, if it hasn’t been redeemed.'],
      ['Pre-orders and reservations', 'Reserving a coming-soon item is free. You pay only when it ships, and you can cancel any time before that.'],
      ['Cash on delivery', 'COD refunds go to your bank account or UPI ID after we receive the returned item.'],
      ['How to ask', 'Go to Orders › Request a refund, WhatsApp +91 9380228388 or email connect@infano.care. You get a reference number.'],
      ['When the money arrives', 'Refunds go back to your original payment method within 5 to 7 working days of approval. Deducted but failed payments are reversed automatically by Razorpay.'],
    ],
  },
  {
    id: 'pricing',
    t: 'Pricing policy',
    short: 'Pricing',
    bg: '#FFF4C7',
    ink: '#7A5A10',
    icon: 'M4 20V10M10 20V4M16 20v-7M22 20H2',
    plain: [
      'All prices are in Indian rupees, and the price you see is the price you pay.',
      'Launch offers show the regular price crossed out, and the end date.',
      'Prices you’ve already paid never change.',
    ],
    cl: [
      ['Currency', 'All prices are in Indian rupees (₹). We sell to customers in India.'],
      ['The price you see', 'The price on the product page and at checkout is the final amount you pay for the item. Delivery charges, if any, are shown before you pay.'],
      ['Delivery charges', 'Free delivery on orders of ₹699 or above. Below that, the delivery fee is shown at checkout before you pay.'],
      ['Offers and launch prices', 'A crossed-out price is the price we have sold the item at, or will sell it at after the offer. Offers show their end date and apply only to orders placed while they run.'],
      ['Bundles', 'Bundle prices are lower than buying items separately. The saving is shown against the items’ own prices.'],
      ['School programmes', 'School pricing is per student per year and is confirmed in a written proposal for each school.'],
      ['Price changes', 'We may change prices for future orders. It never affects an order you have already paid for.'],
      ['Mistakes', 'If a price is shown wrongly because of an error, we’ll tell you before dispatch and you can cancel for a full refund.'],
    ],
  },
  {
    id: 'shipping',
    t: 'Shipping policy',
    short: 'Shipping',
    bg: '#D8ECF8',
    ink: '#1F4F7A',
    icon: 'M4 8h16v12H4zM4 8l2-4h12l2 4M10 12h4',
    plain: [
      'Printed books ship across India and arrive in 6 to 7 days.',
      'Discreet packaging, with nothing on the outside about what’s inside.',
      'Digital items open the minute you pay. Nothing to ship.',
    ],
    cl: [
      ['Where we ship', 'To serviceable pincodes across India. Check your pincode at checkout.'],
      ['How long it takes', 'Orders are packed within 1 to 2 working days and usually arrive within 6 to 7 days. Remote areas may take longer.'],
      ['Delivery charges', 'Free on orders of ₹699 or above. Otherwise the shipping fee is shown at checkout before you pay.'],
      ['Cash on delivery', 'Available on orders up to ₹2,000 at serviceable pincodes.'],
      ['Tracking', 'You get a tracking link on WhatsApp and in Orders as soon as your parcel ships.'],
      ['Discreet packaging', 'Every parcel is plain. The label doesn’t say what’s inside.'],
      ['Missed delivery', 'The courier tries up to 3 times. If a parcel comes back to us, we’ll contact you to re-send it or refund it.'],
      ['Digital items', 'eBooks and HerNext open instantly in your Infano account after payment. You get the sign-in link by WhatsApp and SMS.'],
    ],
  },
];

export const HELP_CATEGORIES = [
  { id: 'all', label: 'All', bg: '#F6F1F4', ink: '#3D2C4A' },
  { id: 'orders', label: 'Orders & shipping', bg: '#D8ECF8', ink: '#1F4F7A' },
  { id: 'access', label: 'eBook & course access', bg: '#E3DAF5', ink: '#4A3585' },
  { id: 'consent', label: 'Consent & her space', bg: '#D4EFE4', ink: '#1F6B50' },
  { id: 'pay', label: 'Payments & refunds', bg: '#FBD3DC', ink: '#7A1F3D' },
  { id: 'schools', label: 'Schools', bg: '#FFF4C7', ink: '#7A5A10' },
] as const;

export const HELP_FAQS: { cat: string; q: string; a: string }[] = [
  {
    cat: 'orders',
    q: 'Where is my order?',
    a: 'Printed books ship in 1 to 2 working days and usually arrive in 6 to 7 days. You get a tracking link on WhatsApp and in Orders as soon as it ships.',
  },
  {
    cat: 'orders',
    q: 'Is cash on delivery available?',
    a: 'Yes, on orders up to ₹2,000 at serviceable pincodes.',
  },
  {
    cat: 'orders',
    q: 'Is delivery free?',
    a: 'Delivery is free on orders of ₹699 or above. Below that, the shipping fee is shown clearly at checkout before you pay.',
  },
  {
    cat: 'orders',
    q: 'Is the packaging discreet?',
    a: 'Yes. Every parcel is plain and the label doesn’t say what’s inside.',
  },
  {
    cat: 'access',
    q: 'How does she open the eBook?',
    a: 'After payment, sign in with your phone number and OTP, give consent once, then switch to her space. The book is in her Library tab on any phone, tablet or laptop.',
  },
  {
    cat: 'access',
    q: 'Can two sisters use one purchase?',
    a: 'Yes. Each digital purchase includes up to 2 learner profiles in one family.',
  },
  {
    cat: 'access',
    q: 'Does the eBook work offline?',
    a: 'You need internet to open it. Her progress saves automatically whenever she is connected.',
  },
  {
    cat: 'access',
    q: 'I bought the eBook and HerNext. Where are they?',
    a: 'Both are in her space: the eBook in the Library tab and the course in the Journey tab.',
  },
  {
    cat: 'consent',
    q: 'Can I see her diary or reflect answers?',
    a: 'No. You see chapters finished, activities done and badges. Her diary, journal and reflect answers stay private to her.',
  },
  {
    cat: 'consent',
    q: 'How do I delete her profile?',
    a: 'Go to Settings › Privacy & her data › Delete profile. This withdraws consent and deletes her data.',
  },
  {
    cat: 'consent',
    q: 'Does she see ads or offers?',
    a: 'Never. Her space has no ads, prices or offers.',
  },
  {
    cat: 'pay',
    q: 'Which payment methods work?',
    a: 'UPI, cards, net banking and wallets through Razorpay, plus cash on delivery for printed books.',
  },
  {
    cat: 'pay',
    q: 'How do refunds work?',
    a: 'Digital items: full refund within 7 days. Printed items: cancel before dispatch, or return unopened within 7 days of delivery. Refunds reach you in 5 to 7 working days.',
  },
  {
    cat: 'pay',
    q: 'My payment failed but money was deducted.',
    a: 'Razorpay reverses failed payments automatically, usually within 5 to 7 working days. Send us the reference and we’ll check.',
  },
  {
    cat: 'schools',
    q: 'How do I bring Infano to my school?',
    a: 'Book a free 45-minute consultation from the Contact page. We share a written proposal with pricing per student.',
  },
  {
    cat: 'schools',
    q: 'Which grades is the school programme for?',
    a: 'Girls in grades 6 to 12, with sessions for parents and teachers too.',
  },
];

export const REPORT_TYPES = [
  {
    id: 'safety',
    title: 'A child’s safety',
    desc: 'Someone may be at risk, or something unsafe happened.',
    color: '#C2456A',
    sla: 'Read within 24 hours, every day',
  },
  {
    id: 'content',
    title: 'Content or a mistake',
    desc: 'Something in a book, lesson or activity seems wrong or hurtful.',
    color: '#8E73C9',
    sla: 'Reply within 3 working days',
  },
  {
    id: 'data',
    title: 'My data or privacy',
    desc: 'See, correct or delete data, or withdraw consent.',
    color: '#2F7F62',
    sla: 'Acknowledged in 24 hours, resolved within 15 days',
  },
  {
    id: 'order',
    title: 'An order or payment',
    desc: 'A refund, a delivery or a charge you don’t recognise.',
    color: '#E0A100',
    sla: 'Reply within one working day',
  },
] as const;
