import type { ShowroomLocation, ShowroomOffer, Testimonial } from '@/types';

export const DEMO_OFFERS: ShowroomOffer[] = [
  {
    id: 'offer-ev-concierge',
    title: 'Electric Concierge Privilege',
    subtitle: 'Complimentary 22 kW Home Wallbox & Installation',
    description:
      'Transition effortlessly to electric performance with a complimentary smart wallbox charger, home electrical load audit, and 3 years of zero-cost scheduled maintenance.',
    code: 'AV-EV2027',
    discountLabel: 'Worth ₹2.5 Lakh',
    validUntil: '2027-03-31',
    applicableBrands: ['Audi', 'BMW', 'Hyundai', 'Porsche'],
    image: '/images/audi-rs-etron-gt.jpg',
    terms: 'Applicable on select EV models booked via AutoVogue flagship galleries. Demo showcase offer.',
    isActive: true,
  },
  {
    id: 'offer-exchange-bonus',
    title: 'Flagship Exchange Bonus',
    subtitle: 'Priority Trade-In Valuation + Loyalty Credit',
    description:
      'Trade in your current luxury sedan or SUV with instant doorstep appraisal and unlock an additional exchange bonus toward your next performance coupe or flagship SUV.',
    code: 'AV-UPGRADE',
    discountLabel: 'Up to ₹6.0 Lakh',
    validUntil: '2027-02-28',
    applicableBrands: ['BMW', 'Mercedes-Benz', 'Audi', 'Toyota'],
    image: '/images/mercedes-amg-gt.jpg',
    terms: 'Valid on vehicles registered under 6 years with documented service history. Demo showcase offer.',
    isActive: true,
  },
  {
    id: 'offer-bespoke-finance',
    title: 'Bespoke 7.99% Finance Suite',
    subtitle: 'Tailored Tenures up to 84 Months',
    description:
      'Structured exclusively with leading Indian private banking desks for fast-track approval, flexible balloon payments, and preferential interest rates across the showroom.',
    code: 'AV-FINANCE799',
    discountLabel: '7.99% p.a. APR*',
    validUntil: '2027-04-30',
    applicableBrands: ['BMW', 'Mercedes-Benz', 'Audi', 'Porsche', 'Toyota', 'Hyundai', 'Tata', 'Mahindra'],
    image: '/images/porsche-911-gts.jpg',
    terms: 'Subject to underwriting & bank approval. Indicative showcase rate.',
    isActive: true,
  },
  {
    id: 'offer-ceramic-suite',
    title: 'Atelier Protection Package',
    subtitle: 'Complimentary 9H Ceramic Coat on Select SUVs',
    description:
      'Collect your new Tata, Mahindra, or Hyundai flagship SUV finished with our in-house AutoVogue Detailing Atelier ceramic exterior coating and leather shield.',
    code: 'AV-SHIELD9H',
    discountLabel: 'Complimentary',
    validUntil: '2027-03-15',
    applicableBrands: ['Tata', 'Mahindra', 'Hyundai'],
    image: '/images/tata-front.jpg',
    terms: 'Applied prior to delivery at Mumbai, Delhi NCR, or Bengaluru galleries. Demo showcase offer.',
    isActive: true,
  },
];

export const TESTIMONIALS: Testimonial[] = [
  {
    id: 't1',
    name: 'Rohan Malhotra',
    role: 'Managing Partner, Capital Ventures',
    city: 'Mumbai',
    vehicle: 'Porsche 911 Carrera GTS',
    rating: 5,
    quote:
      'From the private basement viewing in Worli to the bespoke financing structure, AutoVogue delivered my 911 Carrera GTS without a single friction point. Feels like a European atelier.',
    date: 'Nov 2026',
  },
  {
    id: 't2',
    name: 'Ananya Deshmukh',
    role: 'Founder, Studio Veda Architecture',
    city: 'Bengaluru',
    vehicle: 'Audi RS e-tron GT',
    rating: 5,
    quote:
      'They arranged an overnight home test drive and even coordinated our 22 kW wallbox installation before delivery day. The transparency around pricing and EMI options was refreshing.',
    date: 'Oct 2026',
  },
  {
    id: 't3',
    name: 'Vikramaditya Singh',
    role: 'Director, Meridian Logistics',
    city: 'New Delhi',
    vehicle: 'Toyota Land Cruiser 300 GR-S',
    rating: 5,
    quote:
      'Finding a genuine Attitude Black GR Sport allocation usually takes months of phone calls. AutoVogue handled trade-in, registration, and enclosed doorstep delivery in ten days.',
    date: 'Sep 2026',
  },
];

export const SHOWROOM_LOCATIONS: ShowroomLocation[] = [
  {
    id: 'mumbai',
    city: 'Mumbai',
    name: 'AutoVogue Worli Flagship',
    address: 'Level 1, Obsidian Tower, Dr. Annie Besant Road, Worli, Mumbai 400018',
    phone: '+91 22 6840 9100',
    email: 'mumbai@autovogue.in',
    hours: 'Mon – Sun: 10:00 AM – 8:30 PM',
    coordinates: '19.0176° N, 72.8162° E',
    services: ['Private Viewing Suite', 'EV Fast Charging Bay', 'Detailing Atelier', 'Finance Desk'],
  },
  {
    id: 'delhi',
    city: 'Delhi NCR',
    name: 'AutoVogue Golf Course Gallery',
    address: 'One Horizon Boulevard, Sector 43, Golf Course Road, Gurugram 122002',
    phone: '+91 124 489 2200',
    email: 'delhi@autovogue.in',
    hours: 'Mon – Sun: 10:30 AM – 8:30 PM',
    coordinates: '28.4595° N, 77.0966° E',
    services: ['Performance Wing', 'Certified Trade-In Bay', 'Concierge Lounge', 'Insurance Desk'],
  },
  {
    id: 'bengaluru',
    city: 'Bengaluru',
    name: 'AutoVogue UB City Studio',
    address: '24 Vittal Mallya Road, Ashok Nagar, Bengaluru 560001',
    phone: '+91 80 4192 7700',
    email: 'bengaluru@autovogue.in',
    hours: 'Mon – Sun: 10:00 AM – 8:00 PM',
    coordinates: '12.9716° N, 77.5963° E',
    services: ['EV Experience Hub', 'Bespoke Configuration Bar', 'PPF & Ceramic Studio', 'Enclosed Delivery'],
  },
];

export const SHOWROOM_SERVICES = [
  {
    id: 'finance',
    title: 'Bespoke Financing & Leasing',
    subtitle: 'Tailored banking structures for individuals & corporate fleets',
    description:
      'Access preferential private-banking rates starting from 7.99% APR*, balloon repayment options, zero-foreclosure clauses, and doorstep KYC approval within 24 hours.',
    metrics: 'Up to 84 Months',
  },
  {
    id: 'detailing',
    title: 'Detailing & PPF Atelier',
    subtitle: 'Museum-grade paint protection in climate-controlled bays',
    description:
      'Self-healing matte or gloss Paint Protection Film (PPF), multi-stage paint correction, and 9H ceramic coatings applied before your showroom reveal.',
    metrics: '10-Year Warranty',
  },
  {
    id: 'tradein',
    title: 'Instant Trade-In Appraisal',
    subtitle: 'Transparent valuations with zero middlemen',
    description:
      'Our certified appraisers inspect your current vehicle at your residence, issue a guaranteed market-linked offer valid for 14 days, and seamlessly adjust it against your purchase.',
    metrics: '45-Minute Audit',
  },
  {
    id: 'warranty',
    title: 'Extended Warranty & Care',
    subtitle: 'Uninterrupted peace of mind across India',
    description:
      'Comprehensive mechanical, electrical, and high-voltage EV battery coverage packages with 24×7 flatbed roadside assistance across 28 Indian states.',
    metrics: 'Up to 7 Years',
  },
  {
    id: 'concierge',
    title: 'Enclosed Doorstep Delivery',
    subtitle: 'White-glove handover at your residence or estate',
    description:
      'Climate-sealed transporter logistics, full orientation by a brand product genius, and custom unveiling rituals anywhere in India.',
    metrics: 'Pan-India Coverage',
  },
  {
    id: 'insurance',
    title: 'Zero-Dep Luxury Insurance',
    subtitle: 'Engine, return-to-invoice & consumable shields',
    description:
      'Curated comprehensive policies with cashless settlement across authorized brand workshops and dedicated claims concierge support.',
    metrics: 'Cashless Network',
  },
];

export const TEST_DRIVE_SLOTS = [
  '10:30 AM',
  '12:00 PM',
  '02:00 PM',
  '03:30 PM',
  '05:00 PM',
  '06:30 PM',
];
