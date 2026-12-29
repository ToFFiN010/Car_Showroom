import type { FuelType, StockStatus, TransmissionType, Vehicle, VehicleColor, VehicleFeatureGroup } from '@/types';

type SeedRow = [
  brand: string,
  model: string,
  variant: string,
  year: number,
  priceInr: number,
  bodyType: string,
  fuelType: FuelType,
  transmission: TransmissionType,
  mileage: string,
  engine: string,
  power: string,
  torque: string,
  acceleration: string,
  topSpeed: string,
  drivetrain: string,
  seating: number,
  heroImage: string,
  galleryExtra: string,
  badge: string | undefined,
  isFeatured: boolean,
  isNewArrival: boolean,
  isBestSeller: boolean,
  stockStatus: StockStatus,
  location: string,
];

const COLOR_PALETTES: Record<string, VehicleColor[]> = {
  luxuryDark: [
    { name: 'Obsidian Black Metallic', hex: '#101215', priceDelta: 0 },
    { name: 'Graphite Grey Metallic', hex: '#4B4F56', priceDelta: 120000 },
    { name: 'Glacier White Metallic', hex: '#ECEEF1', priceDelta: 0 },
    { name: 'Crimson Red Metallic', hex: '#9E1B24', priceDelta: 185000 },
  ],
  exotic: [
    { name: 'Rosso Performance', hex: '#B91C1C', priceDelta: 0 },
    { name: 'Grigio Titanio', hex: '#63676C', priceDelta: 450000 },
    { name: 'Nero Daytona', hex: '#121316', priceDelta: 0 },
    { name: 'Bianco Avus', hex: '#F1F2F4', priceDelta: 320000 },
  ],
  ev: [
    { name: 'Stealth Slate Grey', hex: '#525862', priceDelta: 0 },
    { name: 'Midnight Pearl Black', hex: '#141619', priceDelta: 0 },
    { name: 'Arctic Silver', hex: '#C8CDD2', priceDelta: 0 },
    { name: 'Deep Ocean Blue', hex: '#1B2D4F', priceDelta: 95000 },
  ],
  mainstream: [
    { name: 'Everest White', hex: '#F0F2F4', priceDelta: 0 },
    { name: 'Carbon Black', hex: '#15171A', priceDelta: 0 },
    { name: 'Titanium Grey', hex: '#5E636B', priceDelta: 0 },
    { name: 'Fiery Red', hex: '#A61923', priceDelta: 40000 },
  ],
};

function slugify(brand: string, model: string, variant: string): string {
  return `${brand}-${model}-${variant}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function buildFeatures(bodyType: string, fuelType: FuelType, priceInr: number): VehicleFeatureGroup[] {
  const isEv = fuelType === 'Electric';
  const isFlagship = priceInr >= 10000000;
  return [
    {
      category: isEv ? 'Electric Powertrain' : 'Performance & Chassis',
      items: isEv
        ? [
            'High-Voltage DC Fast Charging Support',
            'Multi-Level Regenerative Braking Paddles',
            'Thermal Battery Pre-Conditioning',
            isFlagship ? 'Adaptive Air Suspension System' : 'Low-Center-of-Gravity EV Platform',
          ]
        : [
            isFlagship ? 'Adaptive Damper Control Suspension' : 'Multi-Mode Drive Selector',
            'Precision Speed-Sensitive Steering',
            'All-Disc Performance Braking System',
            isFlagship ? 'Sport Exhaust Valve Control' : 'Refined Acoustic Engine Mounts',
          ],
    },
    {
      category: 'Interior & Connectivity',
      items: [
        isFlagship ? 'Premium Nappa Leather Upholstery' : 'Soft-Touch Ventilated Leatherette Cabin',
        'Dual Digital Cockpit & Infotainment Displays',
        'Wireless Apple CarPlay & Android Auto',
        isFlagship ? 'Surround 3D Reference Audio System' : 'Multi-Zone Climate Control & Ambient Lighting',
      ],
    },
    {
      category: 'Safety & Driver Assistance',
      items: [
        isFlagship || bodyType === 'SUV' ? '360° HD Surround View Camera' : 'Rear Camera with Dynamic Guidelines',
        'Electronic Stability & Traction Control',
        isFlagship ? 'Level 2 ADAS Active Safety Suite' : '6+ Airbags & High-Strength Body Shell',
        'Tyre Pressure Monitoring System (TPMS)',
      ],
    },
  ];
}

function buildVehicle(row: SeedRow, index: number): Vehicle {
  const [
    brand,
    model,
    variant,
    year,
    priceInr,
    bodyType,
    fuelType,
    transmission,
    mileage,
    engine,
    power,
    torque,
    acceleration,
    topSpeed,
    drivetrain,
    seating,
    heroImage,
    galleryExtra,
    badge,
    isFeatured,
    isNewArrival,
    isBestSeller,
    stockStatus,
    location,
  ] = row;

  const slug = slugify(brand, model, variant);
  const id = `av-${slug}`.slice(0, 60);
  const palette =
    brand === 'Ferrari' || brand === 'Lamborghini'
      ? COLOR_PALETTES.exotic
      : fuelType === 'Electric'
      ? COLOR_PALETTES.ev
      : priceInr < 4500000
      ? COLOR_PALETTES.mainstream
      : COLOR_PALETTES.luxuryDark;

  const gallery = Array.from(new Set([heroImage, galleryExtra, '/images/hero-showroom.jpg'])).filter(Boolean);

  return {
    id: `${id}-${index + 13}`,
    slug,
    brand,
    model,
    variant,
    year,
    priceInr,
    bodyType,
    fuelType,
    transmission,
    mileage,
    engine,
    power,
    torque,
    acceleration,
    topSpeed,
    drivetrain,
    seating,
    groundClearance: bodyType === 'SUV' ? '205 mm' : bodyType === 'Coupe' ? '115 mm' : '145 mm',
    bootSpace: bodyType === 'SUV' ? '520 L' : bodyType === 'MPV' ? '640 L' : bodyType === 'Coupe' ? '280 L' : '440 L',
    safetyRating: priceInr >= 4000000 ? '5 Star' : '5 Star NCAP',
    heroImage,
    gallery,
    colors: palette,
    features: buildFeatures(bodyType, fuelType, priceInr),
    highlights: [
      `${power} • ${torque} ${fuelType.toLowerCase()} powertrain`,
      `0–100 km/h in ${acceleration.split(' ')[0]} seconds`,
      `${drivetrain} traction with ${transmission}`,
      `Curated ${year} AutoVogue allocation (${location})`,
    ],
    description: `The ${year} ${brand} ${model} (${variant}) delivers ${power} and ${torque} through a poised ${transmission.toLowerCase()} setup with ${drivetrain} stability. Curated as indicative demo inventory in AutoVogue's ${location} portfolio.`,
    badge,
    isFeatured,
    isNewArrival,
    isBestSeller,
    isDemo: true,
    stockStatus,
    location,
  };
}

/**
 * 100 additional curated vehicles across 20 marquee brands
 * (8 existing + 12 new brands). Total AutoVogue catalog: 112 vehicles.
 */
const EXPANDED_ROWS: SeedRow[] = [
  // === BMW (+8 -> 10 total) ===
  ['BMW', 'M2', 'Coupe Steptronic', 2026, 10300000, 'Coupe', 'Petrol', 'Automatic', '10.8 km/l', '3.0L Inline-6 TwinPower', '473 bhp', '600 Nm', '4.0 s (0–100 km/h)', '250 km/h', 'RWD', 4, '/images/bmw-m4.jpg', '/images/auth-showroom.jpg', 'Track Coupe', false, true, false, 'Available', 'Mumbai Flagship'],
  ['BMW', 'M340i', 'xDrive 50 Jahre', 2025, 7490000, 'Sedan', 'Petrol', 'Automatic', '13.0 km/l', '3.0L Inline-6 Turbo', '369 bhp', '500 Nm', '4.4 s (0–100 km/h)', '250 km/h', 'AWD (xDrive)', 5, '/images/bmw-i7.jpg', '/images/bmw-i7-detail.jpg', 'Best Seller', true, false, true, 'Available', 'Bengaluru Studio'],
  ['BMW', 'M5', 'PHEV Sedan', 2026, 19900000, 'Sedan', 'Hybrid', 'Automatic', '45.0 km/l eq', '4.4L V8 TwinPower PHEV', '717 bhp', '1,000 Nm', '3.5 s (0–100 km/h)', '305 km/h', 'AWD (M xDrive)', 5, '/images/bmw-i7.jpg', '/images/bmw-m4.jpg', 'New Arrival', true, true, false, 'Limited', 'Delhi NCR Gallery'],
  ['BMW', 'M8 Competition', 'Coupe xDrive', 2025, 24400000, 'Coupe', 'Petrol', 'Automatic', '8.7 km/l', '4.4L V8 TwinPower', '617 bhp', '750 Nm', '3.2 s (0–100 km/h)', '305 km/h', 'AWD (M xDrive)', 4, '/images/bmw-m4.jpg', '/images/hero-showroom.jpg', 'Flagship GT', false, false, false, 'Limited', 'Mumbai Flagship'],
  ['BMW', 'Z4', 'M40i Roadster', 2025, 9290000, 'Convertible', 'Petrol', 'Automatic', '12.1 km/l', '3.0L Inline-6 Turbo', '335 bhp', '500 Nm', '4.5 s (0–100 km/h)', '250 km/h', 'RWD', 2, '/images/bmw-m4.jpg', '/images/auth-showroom.jpg', 'Open-Top', false, false, false, 'Available', 'Mumbai Flagship'],
  ['BMW', 'X3', 'M40i xDrive', 2025, 8750000, 'SUV', 'Petrol', 'Automatic', '11.4 km/l', '3.0L Inline-6 Turbo', '355 bhp', '500 Nm', '4.9 s (0–100 km/h)', '250 km/h', 'AWD (xDrive)', 5, '/images/bmw-i7-detail.jpg', '/images/bmw-i7.jpg', 'Sport SUV', false, false, false, 'Available', 'Bengaluru Studio'],
  ['BMW', 'X5', 'xDrive40i M Sport', 2025, 11100000, 'SUV', 'Petrol', 'Automatic', '11.2 km/l', '3.0L Inline-6 MHEV', '375 bhp', '520 Nm', '5.4 s (0–100 km/h)', '250 km/h', 'AWD (xDrive)', 5, '/images/bmw-i7.jpg', '/images/bmw-i7-detail.jpg', 'Executive SUV', false, false, true, 'Available', 'Delhi NCR Gallery'],
  ['BMW', 'X7', 'M60i xDrive', 2026, 13400000, 'SUV', 'Petrol', 'Automatic', '9.5 km/l', '4.4L V8 MHEV', '523 bhp', '750 Nm', '4.7 s (0–100 km/h)', '250 km/h', 'AWD (xDrive)', 6, '/images/bmw-i7-detail.jpg', '/images/bmw-i7.jpg', 'Luxury Flagship', true, true, false, 'Limited', 'Mumbai Flagship'],

  // === Mercedes-Benz (+8 -> 10 total) ===
  ['Mercedes-Benz', 'C 300', 'AMG Line', 2025, 6625000, 'Sedan', 'Petrol', 'Automatic', '14.5 km/l', '2.0L Turbo MHEV', '255 bhp', '400 Nm', '6.0 s (0–100 km/h)', '250 km/h', 'RWD', 5, '/images/merc-sedan.jpg', '/images/mercedes-amg-gt.jpg', undefined, false, false, true, 'Available', 'Mumbai Flagship'],
  ['Mercedes-Benz', 'E 450', '4MATIC LWB', 2026, 9250000, 'Sedan', 'Petrol', 'Automatic', '12.6 km/l', '3.0L Inline-6 MHEV', '375 bhp', '500 Nm', '4.5 s (0–100 km/h)', '250 km/h', 'AWD (4MATIC)', 5, '/images/merc-sedan.jpg', '/images/hero-showroom.jpg', 'New Arrival', true, true, true, 'Available', 'Delhi NCR Gallery'],
  ['Mercedes-Benz', 'Maybach S 580', '4MATIC', 2026, 27500000, 'Sedan', 'Petrol', 'Automatic', '9.8 km/l', '4.0L V8 Biturbo MHEV', '496 bhp', '700 Nm', '4.8 s (0–100 km/h)', '250 km/h', 'AWD (4MATIC)', 4, '/images/merc-sedan.jpg', '/images/auth-showroom.jpg', 'Ultra Luxury', true, true, false, 'Limited', 'Mumbai Flagship'],
  ['Mercedes-Benz', 'AMG A 45 S', '4MATIC+', 2025, 9480000, 'Hatchback', 'Petrol', 'Dual-Clutch', '11.2 km/l', '2.0L Handcrafted Turbo', '416 bhp', '500 Nm', '3.9 s (0–100 km/h)', '270 km/h', 'AWD (4MATIC+)', 5, '/images/mercedes-amg-gt.jpg', '/images/merc-sedan.jpg', 'Hot Hatch', false, false, false, 'Limited', 'Bengaluru Studio'],
  ['Mercedes-Benz', 'GLC 300', '4MATIC', 2025, 7680000, 'SUV', 'Petrol', 'Automatic', '14.7 km/l', '2.0L Turbo MHEV', '255 bhp', '400 Nm', '6.2 s (0–100 km/h)', '240 km/h', 'AWD (4MATIC)', 5, '/images/mercedes-g63.jpg', '/images/merc-sedan.jpg', 'Best Seller', false, false, true, 'Available', 'Bengaluru Studio'],
  ['Mercedes-Benz', 'GLE 450', '4MATIC', 2025, 11500000, 'SUV', 'Petrol', 'Automatic', '11.8 km/l', '3.0L Inline-6 MHEV', '375 bhp', '500 Nm', '5.6 s (0–100 km/h)', '250 km/h', 'AWD (4MATIC)', 5, '/images/mercedes-g63.jpg', '/images/hero-showroom.jpg', 'Executive SUV', false, false, false, 'Available', 'Delhi NCR Gallery'],
  ['Mercedes-Benz', 'GLS 450d', '4MATIC', 2026, 13900000, 'SUV', 'Diesel', 'Automatic', '12.4 km/l', '3.0L Inline-6 Diesel', '362 bhp', '750 Nm', '6.1 s (0–100 km/h)', '250 km/h', 'AWD (4MATIC)', 7, '/images/mercedes-g63.jpg', '/images/merc-sedan.jpg', '7-Seat Flagship', false, true, false, 'Available', 'Mumbai Flagship'],
  ['Mercedes-Benz', 'EQS 580', '4MATIC Electric', 2025, 16200000, 'Sedan', 'Electric', 'Single-Speed EV', '857 km range', 'Dual Electric Motors', '516 bhp', '855 Nm', '4.3 s (0–100 km/h)', '210 km/h', 'AWD (4MATIC)', 5, '/images/merc-sedan.jpg', '/images/mercedes-amg-gt.jpg', 'Electric Flagship', false, false, false, 'Available', 'Bengaluru Studio'],

  // === Audi (+8 -> 10 total) ===
  ['Audi', 'A4', 'Technology 40 TFSI', 2025, 5580000, 'Sedan', 'Petrol', 'Dual-Clutch', '17.4 km/l', '2.0L TFSI Turbo', '201 bhp', '320 Nm', '7.1 s (0–100 km/h)', '241 km/h', 'FWD', 5, '/images/audi-rs-etron-gt.jpg', '/images/audi-q8.jpg', undefined, false, false, false, 'Available', 'Delhi NCR Gallery'],
  ['Audi', 'A6', 'Technology 45 TFSI', 2025, 7180000, 'Sedan', 'Petrol', 'Dual-Clutch', '14.1 km/l', '2.0L TFSI MHEV', '241 bhp', '370 Nm', '6.8 s (0–100 km/h)', '250 km/h', 'FWD', 5, '/images/audi-rs-etron-gt.jpg', '/images/audi-q8-rear.jpg', 'Executive', false, false, true, 'Available', 'Mumbai Flagship'],
  ['Audi', 'A8 L', 'Celebration 55 TFSI', 2025, 16300000, 'Sedan', 'Petrol', 'Automatic', '11.4 km/l', '3.0L V6 TFSI MHEV', '335 bhp', '500 Nm', '5.7 s (0–100 km/h)', '250 km/h', 'AWD (quattro)', 4, '/images/audi-rs-etron-gt.jpg', '/images/hero-showroom.jpg', 'Limousine', false, false, false, 'Limited', 'Delhi NCR Gallery'],
  ['Audi', 'S5 Sportback', '3.0 TFSI quattro', 2025, 8150000, 'Coupe', 'Petrol', 'Automatic', '10.6 km/l', '3.0L V6 Turbo', '349 bhp', '500 Nm', '4.8 s (0–100 km/h)', '250 km/h', 'AWD (quattro)', 5, '/images/audi-rs-etron-gt.jpg', '/images/auth-showroom.jpg', 'Performance', false, false, false, 'Available', 'Bengaluru Studio'],
  ['Audi', 'RS5 Sportback', 'quattro Performance', 2026, 11400000, 'Coupe', 'Petrol', 'Automatic', '9.4 km/l', '2.9L V6 Biturbo', '444 bhp', '600 Nm', '3.9 s (0–100 km/h)', '250 km/h', 'AWD (quattro)', 5, '/images/audi-rs-etron-gt.jpg', '/images/audi-q8-rear.jpg', 'RS Icon', false, true, false, 'Limited', 'Mumbai Flagship'],
  ['Audi', 'RS Q8', 'Performance quattro', 2026, 24900000, 'SUV', 'Petrol', 'Automatic', '8.2 km/l', '4.0L V8 Biturbo', '631 bhp', '850 Nm', '3.6 s (0–100 km/h)', '305 km/h', 'AWD (quattro)', 5, '/images/audi-q8.jpg', '/images/audi-q8-rear.jpg', 'Super SUV', true, true, false, 'Limited', 'Mumbai Flagship'],
  ['Audi', 'Q3 Sportback', 'Technology quattro', 2025, 5690000, 'SUV', 'Petrol', 'Dual-Clutch', '14.9 km/l', '2.0L TFSI Turbo', '188 bhp', '320 Nm', '7.3 s (0–100 km/h)', '222 km/h', 'AWD (quattro)', 5, '/images/audi-q8.jpg', '/images/audi-rs-etron-gt.jpg', undefined, false, false, false, 'Available', 'Bengaluru Studio'],
  ['Audi', 'Q7', 'Technology 55 TFSI', 2025, 9870000, 'SUV', 'Petrol', 'Automatic', '11.2 km/l', '3.0L V6 TFSI MHEV', '335 bhp', '500 Nm', '5.6 s (0–100 km/h)', '250 km/h', 'AWD (quattro)', 7, '/images/audi-q8-rear.jpg', '/images/audi-q8.jpg', 'Family Luxury', false, false, true, 'Available', 'Delhi NCR Gallery'],

  // === Porsche (+6 -> 8 total) ===
  ['Porsche', '718 Cayman', 'GTS 4.0', 2025, 14700000, 'Coupe', 'Petrol', 'Dual-Clutch', '9.6 km/l', '4.0L Naturally Aspirated F6', '394 bhp', '430 Nm', '4.0 s (0–100 km/h)', '288 km/h', 'RWD', 2, '/images/porsche-911-gts.jpg', '/images/auth-showroom.jpg', 'Purist Icon', false, false, false, 'Limited', 'Mumbai Flagship'],
  ['Porsche', '718 Boxster', 'S Roadster', 2025, 15200000, 'Convertible', 'Petrol', 'Dual-Clutch', '10.2 km/l', '2.5L Turbo Flat-4', '345 bhp', '420 Nm', '4.2 s (0–100 km/h)', '285 km/h', 'RWD', 2, '/images/porsche-911-gts.jpg', '/images/porsche-taycan.jpg', 'Roadster', false, false, false, 'Available', 'Bengaluru Studio'],
  ['Porsche', 'Panamera', 'GTS V8', 2026, 23400000, 'Sedan', 'Petrol', 'Dual-Clutch', '9.1 km/l', '4.0L V8 Biturbo', '493 bhp', '660 Nm', '3.8 s (0–100 km/h)', '302 km/h', 'AWD', 4, '/images/porsche-taycan.jpg', '/images/porsche-911-gts.jpg', 'New Arrival', false, true, false, 'Limited', 'Delhi NCR Gallery'],
  ['Porsche', 'Macan', 'Electric Turbo', 2026, 16900000, 'SUV', 'Electric', 'Single-Speed EV', '591 km range', 'Dual Electric Motors', '630 bhp', '1,130 Nm', '3.3 s (0–100 km/h)', '260 km/h', 'AWD', 5, '/images/porsche-taycan.jpg', '/images/hero-showroom.jpg', 'Electric SUV', true, true, false, 'Available', 'Mumbai Flagship'],
  ['Porsche', 'Cayenne', 'GTS Coupe', 2025, 20000000, 'SUV', 'Petrol', 'Automatic', '8.6 km/l', '4.0L V8 Biturbo', '493 bhp', '660 Nm', '4.4 s (0–100 km/h)', '275 km/h', 'AWD', 5, '/images/porsche-911-gts.jpg', '/images/hero-showroom.jpg', 'Best Seller', false, false, true, 'Available', 'Delhi NCR Gallery'],
  ['Porsche', '911 GT3 RS', 'Weissach Package', 2026, 35100000, 'Coupe', 'Petrol', 'Dual-Clutch', '7.5 km/l', '4.0L High-Rev Flat-6', '518 bhp', '465 Nm', '3.2 s (0–100 km/h)', '296 km/h', 'RWD', 2, '/images/porsche-911-gts.jpg', '/images/auth-showroom.jpg', 'Track Weapon', true, true, false, 'On Order', 'Mumbai Flagship'],

  // === Toyota (+7 -> 8 total) ===
  ['Toyota', 'Fortuner', 'Legender 4x4 AT', 2025, 4809000, 'SUV', 'Diesel', 'Automatic', '14.2 km/l', '2.8L Turbo Diesel', '201 bhp', '500 Nm', '10.6 s (0–100 km/h)', '190 km/h', '4WD', 7, '/images/toyota-land-cruiser.jpg', '/images/hero-showroom.jpg', 'Best Seller', false, false, true, 'Available', 'Delhi NCR Gallery'],
  ['Toyota', 'Vellfire', 'VIP Executive Lounge', 2025, 13200000, 'MPV', 'Hybrid', 'Automatic', '19.3 km/l', '2.5L Strong Hybrid', '190 bhp', '240 Nm', '10.8 s (0–100 km/h)', '170 km/h', 'AWD (E-Four)', 7, '/images/toyota-land-cruiser.jpg', '/images/hero-showroom.jpg', 'Executive MPV', false, false, false, 'On Order', 'Mumbai Flagship'],
  ['Toyota', 'Camry', 'Elegance Hybrid', 2025, 4800000, 'Sedan', 'Hybrid', 'Automatic', '25.5 km/l', '2.5L Dynamic Force Hybrid', '227 bhp', '221 Nm', '7.2 s (0–100 km/h)', '180 km/h', 'FWD', 5, '/images/toyota-sedan.jpg', '/images/toyota-land-cruiser.jpg', 'Hybrid', false, true, false, 'Available', 'Bengaluru Studio'],
  ['Toyota', 'Hilux', 'High 4x4 AT', 2025, 3790000, 'Pickup', 'Diesel', 'Automatic', '13.5 km/l', '2.8L Turbo Diesel', '201 bhp', '500 Nm', '10.7 s (0–100 km/h)', '175 km/h', '4WD', 5, '/images/toyota-land-cruiser.jpg', '/images/auth-showroom.jpg', 'Expedition', false, false, false, 'Available', 'Delhi NCR Gallery'],
  ['Toyota', 'Innova Hycross', 'ZX(O) Hybrid', 2025, 3134000, 'MPV', 'Hybrid', 'Automatic', '23.2 km/l', '2.0L Strong Hybrid', '184 bhp', '206 Nm', '9.5 s (0–100 km/h)', '170 km/h', 'FWD', 7, '/images/toyota-land-cruiser.jpg', '/images/hyundai-ioniq-5.jpg', 'Best Seller', false, false, true, 'Available', 'Mumbai Flagship'],
  ['Toyota', 'Urban Cruiser Hyryder', 'V Hybrid', 2025, 1999000, 'SUV', 'Hybrid', 'Automatic', '27.9 km/l', '1.5L Self-Charging Hybrid', '114 bhp', '141 Nm', '11.4 s (0–100 km/h)', '165 km/h', 'FWD', 5, '/images/toyota-land-cruiser.jpg', '/images/mahindra-xuv700.jpg', 'Efficiency', false, false, false, 'Available', 'Bengaluru Studio'],
  ['Toyota', 'Glanza', 'V AMT', 2025, 1000000, 'Hatchback', 'Petrol', 'Automatic', '22.9 km/l', '1.2L K-Series DualJet', '89 bhp', '113 Nm', '11.9 s (0–100 km/h)', '165 km/h', 'FWD', 5, '/images/hyundai-ioniq-5.jpg', '/images/toyota-land-cruiser.jpg', 'City Hatch', false, false, false, 'Available', 'Mumbai Flagship'],

  // === Hyundai (+7 -> 8 total) ===
  ['Hyundai', 'Tucson', 'Signature AWD Diesel', 2025, 3594000, 'SUV', 'Diesel', 'Automatic', '15.3 km/l', '2.0L CRDi Turbo Diesel', '184 bhp', '416 Nm', '9.5 s (0–100 km/h)', '201 km/h', 'AWD', 5, '/images/hyundai-ioniq-5.jpg', '/images/mahindra-xuv700.jpg', 'ADAS SUV', false, false, false, 'Available', 'Mumbai Flagship'],
  ['Hyundai', 'Creta N Line', 'N10 DCT', 2025, 2045000, 'SUV', 'Petrol', 'Dual-Clutch', '18.2 km/l', '1.5L Turbo GDi', '158 bhp', '253 Nm', '8.9 s (0–100 km/h)', '195 km/h', 'FWD', 5, '/images/hyundai-ioniq-5.jpg', '/images/tata-front.jpg', 'Best Seller', false, false, true, 'Available', 'Delhi NCR Gallery'],
  ['Hyundai', 'Alcazar', 'Signature 6-Seat DCT', 2025, 2155000, 'SUV', 'Petrol', 'Dual-Clutch', '18.0 km/l', '1.5L Turbo GDi', '158 bhp', '253 Nm', '9.6 s (0–100 km/h)', '190 km/h', 'FWD', 6, '/images/hyundai-ioniq-5.jpg', '/images/mahindra-xuv700.jpg', '6-Seat SUV', false, false, false, 'Available', 'Bengaluru Studio'],
  ['Hyundai', 'Verna', 'SX(O) 1.5 Turbo DCT', 2025, 1742000, 'Sedan', 'Petrol', 'Dual-Clutch', '20.6 km/l', '1.5L Turbo GDi', '158 bhp', '253 Nm', '8.1 s (0–100 km/h)', '210 km/h', 'FWD', 5, '/images/hyundai-ioniq-5.jpg', '/images/audi-rs-etron-gt.jpg', '5-Star Sedan', false, false, true, 'Available', 'Mumbai Flagship'],
  ['Hyundai', 'i20 N Line', 'N8 DCT', 2025, 1252000, 'Hatchback', 'Petrol', 'Dual-Clutch', '20.2 km/l', '1.0L Turbo GDi', '118 bhp', '172 Nm', '9.9 s (0–100 km/h)', '190 km/h', 'FWD', 5, '/images/brand-vw-golf-gti.jpg', '/images/hyundai-ioniq-5.jpg', 'Sport Hatch', false, false, false, 'Available', 'Bengaluru Studio'],
  ['Hyundai', 'Exter', 'SX(O) Connect AMT', 2025, 1043000, 'SUV', 'Petrol', 'Automatic', '19.2 km/l', '1.2L Kappa Petrol', '82 bhp', '114 Nm', '12.6 s (0–100 km/h)', '155 km/h', 'FWD', 5, '/images/hyundai-ioniq-5.jpg', '/images/tata-front.jpg', 'Urban SUV', false, false, false, 'Available', 'Delhi NCR Gallery'],
  ['Hyundai', 'IONIQ 5 N', 'Performance AWD', 2026, 7490000, 'SUV', 'Electric', 'Single-Speed EV', '448 km range', 'Dual High-Output Motors', '641 bhp (Boost)', '770 Nm', '3.4 s (0–100 km/h)', '260 km/h', 'AWD', 5, '/images/hyundai-ioniq-5.jpg', '/images/auth-showroom.jpg', 'Track EV', true, true, false, 'Limited', 'Mumbai Flagship'],

  // === Tata (+7 -> 8 total) ===
  ['Tata', 'Curvv.ev', 'Empowered+ A 55', 2025, 2199000, 'SUV', 'Electric', 'Single-Speed EV', '585 km range', '55 kWh Permanent Magnet', '165 bhp', '215 Nm', '8.6 s (0–100 km/h)', '160 km/h', 'FWD', 5, '/images/tata-front.jpg', '/images/tata-harrier-dark.jpg', 'EV Coupe SUV', false, true, true, 'Available', 'Mumbai Flagship'],
  ['Tata', 'Nexon.ev', 'Empowered+ LR 45', 2025, 1699000, 'SUV', 'Electric', 'Single-Speed EV', '489 km range', '45 kWh Prismatic EV', '143 bhp', '215 Nm', '8.9 s (0–100 km/h)', '150 km/h', 'FWD', 5, '/images/tata-front.jpg', '/images/hyundai-ioniq-5.jpg', 'Best Seller', false, false, true, 'Available', 'Bengaluru Studio'],
  ['Tata', 'Harrier', 'Fearless+ Dark AT', 2025, 2644000, 'SUV', 'Diesel', 'Automatic', '14.6 km/l', '2.0L Kryotec Diesel', '168 bhp', '350 Nm', '10.4 s (0–100 km/h)', '190 km/h', 'FWD', 5, '/images/tata-harrier-dark.jpg', '/images/tata-front.jpg', 'Dark Edition', false, false, true, 'Available', 'Mumbai Flagship'],
  ['Tata', 'Safari', 'Accomplished+ Dark', 2025, 2734000, 'SUV', 'Diesel', 'Automatic', '14.1 km/l', '2.0L Kryotec Diesel', '168 bhp', '350 Nm', '10.8 s (0–100 km/h)', '185 km/h', 'FWD', 6, '/images/tata-front.jpg', '/images/tata-harrier-dark.jpg', 'Flagship SUV', false, false, false, 'Available', 'Delhi NCR Gallery'],
  ['Tata', 'Altroz Racer', 'R3 Manual', 2025, 1099000, 'Hatchback', 'Petrol', 'Manual', '19.3 km/l', '1.2L i-Turbo Petrol', '118 bhp', '170 Nm', '10.2 s (0–100 km/h)', '185 km/h', 'FWD', 5, '/images/tata-front.jpg', '/images/auth-showroom.jpg', 'Hot Hatch', false, false, false, 'Available', 'Bengaluru Studio'],
  ['Tata', 'Punch.ev', 'Empowered+ S LR', 2025, 1429000, 'SUV', 'Electric', 'Single-Speed EV', '421 km range', '35 kWh Ziptron EV', '121 bhp', '190 Nm', '9.5 s (0–100 km/h)', '140 km/h', 'FWD', 5, '/images/tata-front.jpg', '/images/hyundai-ioniq-5.jpg', 'City EV', false, false, false, 'Available', 'Mumbai Flagship'],
  ['Tata', 'Sierra.ev', 'Signature AWD Spec', 2026, 2950000, 'SUV', 'Electric', 'Single-Speed EV', '560 km range', 'Dual Motor acti.ev+', '280 bhp', '460 Nm', '6.4 s (0–100 km/h)', '180 km/h', 'AWD', 5, '/images/tata-harrier-dark.jpg', '/images/tata-front.jpg', 'New Arrival', true, true, false, 'On Order', 'Mumbai Flagship'],

  // === Mahindra (+7 -> 8 total) ===
  ['Mahindra', 'Thar Roxx', 'AX7L 4x4 Diesel AT', 2025, 2249000, 'SUV', 'Diesel', 'Automatic', '15.2 km/l', '2.2L mHawk Turbo Diesel', '172 bhp', '370 Nm', '10.1 s (0–100 km/h)', '170 km/h', '4WD', 5, '/images/mahindra-xuv700.jpg', '/images/brand-jeep-wrangler.jpg', 'Best Seller', true, true, true, 'Available', 'Delhi NCR Gallery'],
  ['Mahindra', 'Scorpio-N', 'Z8L 4x4 AT', 2025, 2454000, 'SUV', 'Diesel', 'Automatic', '14.8 km/l', '2.2L mHawk Turbo Diesel', '172 bhp', '400 Nm', '10.3 s (0–100 km/h)', '175 km/h', '4WD', 7, '/images/mahindra-xuv700.jpg', '/images/tata-front.jpg', 'Body-on-Frame', false, false, true, 'Available', 'Mumbai Flagship'],
  ['Mahindra', 'XEV 9e', 'Pack Three 79 kWh', 2026, 3050000, 'SUV', 'Electric', 'Single-Speed EV', '656 km range', 'INGLO Rear Motor', '282 bhp', '380 Nm', '6.8 s (0–100 km/h)', '200 km/h', 'RWD', 5, '/images/mahindra-xuv700.jpg', '/images/hyundai-ioniq-5.jpg', 'New Arrival', true, true, false, 'Available', 'Bengaluru Studio'],
  ['Mahindra', 'BE 6', 'Pack Three 79 kWh', 2026, 2690000, 'SUV', 'Electric', 'Single-Speed EV', '682 km range', 'INGLO Rear Motor', '282 bhp', '380 Nm', '6.7 s (0–100 km/h)', '202 km/h', 'RWD', 5, '/images/mahindra-xuv700.jpg', '/images/auth-showroom.jpg', 'Born Electric', false, true, false, 'Available', 'Mumbai Flagship'],
  ['Mahindra', 'XUV 3XO', 'AX7L Turbo AT', 2025, 1549000, 'SUV', 'Petrol', 'Automatic', '18.2 km/l', '1.2L mStallion TGDi', '129 bhp', '230 Nm', '9.8 s (0–100 km/h)', '175 km/h', 'FWD', 5, '/images/mahindra-xuv700.jpg', '/images/tata-front.jpg', 'Compact SUV', false, false, false, 'Available', 'Bengaluru Studio'],
  ['Mahindra', 'Bolero Neo+', 'P10 9-Seat', 2025, 1399000, 'SUV', 'Diesel', 'Manual', '14.5 km/l', '2.2L mHawk Diesel', '118 bhp', '280 Nm', '13.5 s (0–100 km/h)', '150 km/h', 'RWD', 9, '/images/mahindra-xuv700.jpg', '/images/toyota-land-cruiser.jpg', 'Utility SUV', false, false, false, 'Available', 'Delhi NCR Gallery'],
  ['Mahindra', 'Thar', 'LX Hard Top 4x4 AT', 2025, 1760000, 'SUV', 'Diesel', 'Automatic', '15.2 km/l', '2.2L mHawk Diesel', '130 bhp', '300 Nm', '11.4 s (0–100 km/h)', '155 km/h', '4WD', 4, '/images/brand-jeep-wrangler.jpg', '/images/mahindra-xuv700.jpg', 'Off-Roader', false, false, true, 'Available', 'Mumbai Flagship'],

  // === Land Rover (+6) ===
  ['Land Rover', 'Defender 110', 'V8 Carpathian', 2026, 25900000, 'SUV', 'Petrol', 'Automatic', '8.1 km/l', '5.0L Supercharged V8', '518 bhp', '625 Nm', '5.4 s (0–100 km/h)', '240 km/h', 'AWD', 5, '/images/brand-landrover-defender.jpg', '/images/hero-showroom.jpg', 'V8 Icon', true, true, false, 'Limited', 'Mumbai Flagship'],
  ['Land Rover', 'Defender 130', 'Outbound Diesel', 2025, 14600000, 'SUV', 'Diesel', 'Automatic', '11.5 km/l', '3.0L Inline-6 MHEV', '296 bhp', '650 Nm', '7.5 s (0–100 km/h)', '191 km/h', 'AWD', 5, '/images/brand-landrover-defender.jpg', '/images/toyota-land-cruiser.jpg', 'Expedition', false, false, false, 'Available', 'Delhi NCR Gallery'],
  ['Land Rover', 'Range Rover', 'Autobiography LWB', 2026, 31500000, 'SUV', 'Petrol', 'Automatic', '9.2 km/l', '4.4L Twin-Turbo V8', '523 bhp', '750 Nm', '4.6 s (0–100 km/h)', '250 km/h', 'AWD', 5, '/images/brand-landrover-defender.jpg', '/images/mercedes-g63.jpg', 'Flagship SUV', true, true, true, 'On Order', 'Mumbai Flagship'],
  ['Land Rover', 'Range Rover Sport', 'Dynamic SE', 2025, 16900000, 'SUV', 'Diesel', 'Automatic', '12.6 km/l', '3.0L Inline-6 Diesel', '346 bhp', '700 Nm', '5.9 s (0–100 km/h)', '234 km/h', 'AWD', 5, '/images/brand-landrover-defender.jpg', '/images/audi-q8.jpg', 'Performance', false, false, false, 'Available', 'Bengaluru Studio'],
  ['Land Rover', 'Range Rover Velar', 'Dynamic HSE', 2025, 8790000, 'SUV', 'Diesel', 'Automatic', '15.8 km/l', '2.0L Ingenium Diesel', '201 bhp', '430 Nm', '8.3 s (0–100 km/h)', '210 km/h', 'AWD', 5, '/images/brand-landrover-defender.jpg', '/images/audi-q8-rear.jpg', 'Design Icon', false, false, false, 'Available', 'Delhi NCR Gallery'],
  ['Land Rover', 'Discovery Sport', 'Dynamic SE', 2025, 6790000, 'SUV', 'Diesel', 'Automatic', '15.0 km/l', '2.0L Ingenium Diesel', '201 bhp', '430 Nm', '8.6 s (0–100 km/h)', '209 km/h', 'AWD', 7, '/images/brand-landrover-defender.jpg', '/images/mahindra-xuv700.jpg', '7-Seat AWD', false, false, false, 'Available', 'Mumbai Flagship'],

  // === Lexus (+5) ===
  ['Lexus', 'ES 300h', 'Luxury Hybrid', 2025, 6970000, 'Sedan', 'Hybrid', 'Automatic', '22.5 km/l', '2.5L Self-Charging Hybrid', '215 bhp', '221 Nm', '8.9 s (0–100 km/h)', '180 km/h', 'FWD', 5, '/images/merc-sedan.jpg', '/images/audi-rs-etron-gt.jpg', 'Serene Hybrid', false, false, true, 'Available', 'Bengaluru Studio'],
  ['Lexus', 'RX 500h', 'F Sport Performance', 2025, 11800000, 'SUV', 'Hybrid', 'Automatic', '16.5 km/l', '2.4L Turbo Hybrid', '366 bhp', '460 Nm', '6.2 s (0–100 km/h)', '210 km/h', 'AWD (DIRECT4)', 5, '/images/audi-q8.jpg', '/images/brand-landrover-defender.jpg', 'F Sport', false, false, false, 'Available', 'Mumbai Flagship'],
  ['Lexus', 'LX 500d', 'Signature 4WD', 2025, 28400000, 'SUV', 'Diesel', 'Automatic', '10.6 km/l', '3.3L V6 Twin-Turbo Diesel', '304 bhp', '700 Nm', '8.0 s (0–100 km/h)', '210 km/h', '4WD', 5, '/images/toyota-land-cruiser.jpg', '/images/mercedes-g63.jpg', 'Ultra Flagship', false, false, false, 'On Order', 'Delhi NCR Gallery'],
  ['Lexus', 'NX 350h', 'Overtrail Edition', 2025, 7117000, 'SUV', 'Hybrid', 'Automatic', '20.4 km/l', '2.5L Strong Hybrid', '240 bhp', '239 Nm', '7.7 s (0–100 km/h)', '200 km/h', 'AWD (E-Four)', 5, '/images/audi-q8.jpg', '/images/hyundai-ioniq-5.jpg', 'Overtrail', false, false, false, 'Available', 'Bengaluru Studio'],
  ['Lexus', 'LM 350h', '4-Seat Ultra Luxury', 2026, 25000000, 'MPV', 'Hybrid', 'Automatic', '18.1 km/l', '2.5L Strong Hybrid', '247 bhp', '239 Nm', '8.7 s (0–100 km/h)', '190 km/h', 'AWD (E-Four)', 4, '/images/toyota-land-cruiser.jpg', '/images/merc-sedan.jpg', 'First Class', true, true, false, 'On Order', 'Mumbai Flagship'],

  // === Volvo (+4) ===
  ['Volvo', 'XC90', 'B5 Ultra Mild-Hybrid', 2025, 10200000, 'SUV', 'Hybrid', 'Automatic', '13.5 km/l', '2.0L Turbo MHEV', '247 bhp', '350 Nm', '7.7 s (0–100 km/h)', '180 km/h', 'AWD', 7, '/images/audi-q8.jpg', '/images/brand-skoda-kodiaq.jpg', 'Scandinavian', false, true, false, 'Available', 'Delhi NCR Gallery'],
  ['Volvo', 'XC60', 'B5 Ultimate', 2025, 6990000, 'SUV', 'Hybrid', 'Automatic', '12.4 km/l', '2.0L Turbo MHEV', '247 bhp', '350 Nm', '6.9 s (0–100 km/h)', '180 km/h', 'AWD', 5, '/images/brand-skoda-kodiaq.jpg', '/images/audi-q8.jpg', 'Safety Icon', false, false, true, 'Available', 'Bengaluru Studio'],
  ['Volvo', 'EC40', 'Twin Motor Recharge', 2025, 5990000, 'SUV', 'Electric', 'Single-Speed EV', '530 km range', 'Dual Electric Motors', '402 bhp', '660 Nm', '4.7 s (0–100 km/h)', '180 km/h', 'AWD', 5, '/images/hyundai-ioniq-5.jpg', '/images/brand-kia-ev6.jpg', 'Electric Coupe', false, false, false, 'Available', 'Mumbai Flagship'],
  ['Volvo', 'EX30', 'Ultra Single Motor', 2026, 4190000, 'SUV', 'Electric', 'Single-Speed EV', '480 km range', '69 kWh NMC Battery', '268 bhp', '343 Nm', '5.3 s (0–100 km/h)', '180 km/h', 'RWD', 5, '/images/brand-kia-ev6.jpg', '/images/hyundai-ioniq-5.jpg', 'New Arrival', false, true, false, 'Available', 'Bengaluru Studio'],

  // === Kia (+5) ===
  ['Kia', 'EV6', 'GT-Line AWD', 2025, 6595000, 'SUV', 'Electric', 'Single-Speed EV', '663 km range', 'Dual Motors (84 kWh)', '320 bhp', '605 Nm', '5.2 s (0–100 km/h)', '192 km/h', 'AWD', 5, '/images/brand-kia-ev6.jpg', '/images/hyundai-ioniq-5.jpg', 'EV Flagship', false, true, false, 'Available', 'Bengaluru Studio'],
  ['Kia', 'EV9', 'GT-Line AWD', 2026, 12990000, 'SUV', 'Electric', 'Single-Speed EV', '561 km range', 'Dual Motors (99.8 kWh)', '379 bhp', '700 Nm', '5.3 s (0–100 km/h)', '200 km/h', 'AWD', 6, '/images/brand-kia-ev9.jpg', '/images/brand-kia-ev6.jpg', 'Electric 3-Row', true, true, false, 'Limited', 'Mumbai Flagship'],
  ['Kia', 'Carnival', 'Limousine+ 7-Seat', 2025, 6390000, 'MPV', 'Diesel', 'Automatic', '14.8 km/l', '2.2L CRDi Turbo Diesel', '190 bhp', '441 Nm', '10.6 s (0–100 km/h)', '190 km/h', 'FWD', 7, '/images/brand-kia-ev9.jpg', '/images/toyota-land-cruiser.jpg', 'Executive MPV', false, false, true, 'Available', 'Delhi NCR Gallery'],
  ['Kia', 'Seltos', 'X-Line Turbo DCT', 2025, 2045000, 'SUV', 'Petrol', 'Dual-Clutch', '17.9 km/l', '1.5L Turbo GDi', '158 bhp', '253 Nm', '8.9 s (0–100 km/h)', '190 km/h', 'FWD', 5, '/images/brand-kia-ev6.jpg', '/images/hyundai-ioniq-5.jpg', 'Matte Edition', false, false, false, 'Available', 'Mumbai Flagship'],
  ['Kia', 'Sonet', 'X-Line Diesel AT', 2025, 1577000, 'SUV', 'Diesel', 'Automatic', '19.0 km/l', '1.5L CRDi Diesel', '114 bhp', '250 Nm', '11.3 s (0–100 km/h)', '175 km/h', 'FWD', 5, '/images/brand-kia-ev9.jpg', '/images/tata-front.jpg', 'Compact', false, false, false, 'Available', 'Bengaluru Studio'],

  // === Skoda (+4) ===
  ['Skoda', 'Kodiaq', 'L&K 4x4 DSG', 2026, 4869000, 'SUV', 'Petrol', 'Dual-Clutch', '14.8 km/l', '2.0L TSI Turbo', '201 bhp', '320 Nm', '7.8 s (0–100 km/h)', '221 km/h', 'AWD', 7, '/images/brand-skoda-kodiaq.jpg', '/images/audi-q8.jpg', 'New Arrival', false, true, false, 'Available', 'Mumbai Flagship'],
  ['Skoda', 'Superb', 'L&K 2.0 TSI', 2025, 5400000, 'Sedan', 'Petrol', 'Dual-Clutch', '15.1 km/l', '2.0L TSI Turbo', '188 bhp', '320 Nm', '7.7 s (0–100 km/h)', '238 km/h', 'FWD', 5, '/images/brand-skoda-kodiaq.jpg', '/images/merc-sedan.jpg', 'Executive', false, false, false, 'Limited', 'Delhi NCR Gallery'],
  ['Skoda', 'Octavia RS', '2.0 TSI Performance', 2026, 4990000, 'Sedan', 'Petrol', 'Dual-Clutch', '13.6 km/l', '2.0L EA888 Evo4', '261 bhp', '370 Nm', '6.4 s (0–100 km/h)', '250 km/h', 'FWD', 5, '/images/brand-vw-golf-gti.jpg', '/images/brand-skoda-kodiaq.jpg', 'Enthusiast', false, true, false, 'Limited', 'Bengaluru Studio'],
  ['Skoda', 'Slavia', 'Monte Carlo 1.5 DSG', 2025, 1869000, 'Sedan', 'Petrol', 'Dual-Clutch', '19.4 km/l', '1.5L TSI ACT', '148 bhp', '250 Nm', '8.7 s (0–100 km/h)', '205 km/h', 'FWD', 5, '/images/brand-skoda-kodiaq.jpg', '/images/audi-rs-etron-gt.jpg', 'Monte Carlo', false, false, false, 'Available', 'Mumbai Flagship'],

  // === Volkswagen (+4) ===
  ['Volkswagen', 'Golf GTI', 'Mk8.5 Performance', 2026, 5300000, 'Hatchback', 'Petrol', 'Dual-Clutch', '13.9 km/l', '2.0L TSI EA888', '261 bhp', '370 Nm', '5.9 s (0–100 km/h)', '250 km/h', 'FWD (VAQ Diff)', 5, '/images/brand-vw-golf-gti.jpg', '/images/auth-showroom.jpg', 'Hot Hatch Icon', true, true, false, 'Limited', 'Mumbai Flagship'],
  ['Volkswagen', 'Tiguan R-Line', '4MOTION DSG', 2026, 4900000, 'SUV', 'Petrol', 'Dual-Clutch', '12.6 km/l', '2.0L TSI Turbo', '201 bhp', '320 Nm', '7.1 s (0–100 km/h)', '229 km/h', 'AWD (4MOTION)', 5, '/images/brand-skoda-kodiaq.jpg', '/images/brand-vw-golf-gti.jpg', 'New Arrival', false, true, false, 'Available', 'Delhi NCR Gallery'],
  ['Volkswagen', 'Virtus', 'GT Plus Sport DSG', 2025, 1940000, 'Sedan', 'Petrol', 'Dual-Clutch', '19.6 km/l', '1.5L TSI EVO', '148 bhp', '250 Nm', '8.8 s (0–100 km/h)', '205 km/h', 'FWD', 5, '/images/brand-vw-golf-gti.jpg', '/images/merc-sedan.jpg', 'Best Seller', false, false, true, 'Available', 'Bengaluru Studio'],
  ['Volkswagen', 'Taigun', 'GT Plus Chrome DSG', 2025, 1983000, 'SUV', 'Petrol', 'Dual-Clutch', '19.0 km/l', '1.5L TSI EVO', '148 bhp', '250 Nm', '9.1 s (0–100 km/h)', '195 km/h', 'FWD', 5, '/images/brand-skoda-kodiaq.jpg', '/images/tata-front.jpg', '5-Star SUV', false, false, false, 'Available', 'Mumbai Flagship'],

  // === MG (+3) ===
  ['MG', 'Cyberster', 'GT Electric Roadster', 2026, 7499000, 'Convertible', 'Electric', 'Single-Speed EV', '580 km range', 'Dual Motors (77 kWh)', '503 bhp', '725 Nm', '3.2 s (0–100 km/h)', '200 km/h', 'AWD', 2, '/images/brand-mg-cyberster.jpg', '/images/auth-showroom.jpg', 'Scissor Doors', true, true, false, 'Limited', 'Mumbai Flagship'],
  ['MG', 'Gloster', 'Savvy 4x4 7-Seat', 2025, 4387000, 'SUV', 'Diesel', 'Automatic', '12.0 km/l', '2.0L Twin-Turbo Diesel', '213 bhp', '478 Nm', '10.6 s (0–100 km/h)', '185 km/h', '4WD', 7, '/images/brand-mg-cyberster.jpg', '/images/toyota-land-cruiser.jpg', 'Full-Size SUV', false, false, false, 'Available', 'Delhi NCR Gallery'],
  ['MG', 'ZS EV', 'Essence Dark Grey', 2025, 2520000, 'SUV', 'Electric', 'Single-Speed EV', '461 km range', '50.3 kWh Prismatic EV', '174 bhp', '280 Nm', '8.5 s (0–100 km/h)', '140 km/h', 'FWD', 5, '/images/brand-kia-ev6.jpg', '/images/hyundai-ioniq-5.jpg', 'EV SUV', false, false, false, 'Available', 'Bengaluru Studio'],

  // === Jaguar (+2) ===
  ['Jaguar', 'F-Type', 'R75 V8 Coupe', 2025, 15600000, 'Coupe', 'Petrol', 'Automatic', '9.2 km/l', '5.0L Supercharged V8', '567 bhp', '700 Nm', '3.7 s (0–100 km/h)', '300 km/h', 'AWD', 2, '/images/brand-jaguar-ftype.jpg', '/images/hero-showroom.jpg', 'Final Edition', false, false, false, 'Limited', 'Mumbai Flagship'],
  ['Jaguar', 'F-Pace', 'SVR 575 Edition', 2025, 13100000, 'SUV', 'Petrol', 'Automatic', '8.5 km/l', '5.0L Supercharged V8', '567 bhp', '700 Nm', '4.0 s (0–100 km/h)', '286 km/h', 'AWD', 5, '/images/brand-jaguar-ftype.jpg', '/images/brand-landrover-defender.jpg', 'SVR V8', false, false, false, 'Limited', 'Delhi NCR Gallery'],

  // === Jeep (+3) ===
  ['Jeep', 'Wrangler', 'Rubicon Unlimited', 2025, 7165000, 'SUV', 'Petrol', 'Automatic', '10.6 km/l', '2.0L Hurricane Turbo', '268 bhp', '400 Nm', '7.6 s (0–100 km/h)', '180 km/h', '4WD (Rock-Trac)', 5, '/images/brand-jeep-wrangler.jpg', '/images/brand-landrover-defender.jpg', 'Trail Rated', false, false, false, 'Available', 'Mumbai Flagship'],
  ['Jeep', 'Grand Cherokee', 'Limited(O) 4x4', 2025, 6750000, 'SUV', 'Petrol', 'Automatic', '10.2 km/l', '2.0L Turbo Petrol', '268 bhp', '400 Nm', '7.8 s (0–100 km/h)', '205 km/h', '4WD', 5, '/images/brand-jeep-wrangler.jpg', '/images/toyota-land-cruiser.jpg', 'Flagship Jeep', false, false, false, 'Available', 'Delhi NCR Gallery'],
  ['Jeep', 'Meridian', 'Overland 4x4 AT', 2025, 3879000, 'SUV', 'Diesel', 'Automatic', '14.1 km/l', '2.0L MultiJet II Diesel', '168 bhp', '350 Nm', '10.8 s (0–100 km/h)', '198 km/h', '4WD', 7, '/images/brand-jeep-wrangler.jpg', '/images/mahindra-xuv700.jpg', '7-Seat 4x4', false, false, false, 'Available', 'Bengaluru Studio'],

  // === Ferrari (+2) ===
  ['Ferrari', '296 GTB', 'V6 PHEV Berlinetta', 2026, 54000000, 'Coupe', 'Hybrid', 'Dual-Clutch', '14.5 km/l eq', '3.0L Twin-Turbo V6 PHEV', '819 bhp', '740 Nm', '2.9 s (0–100 km/h)', '330 km/h', 'RWD', 2, '/images/brand-ferrari-296.jpg', '/images/auth-showroom.jpg', 'Maranello Icon', true, true, false, 'On Order', 'Mumbai Flagship'],
  ['Ferrari', 'Purosangue', 'V12 Four-Door', 2026, 105000000, 'SUV', 'Petrol', 'Dual-Clutch', '5.8 km/l', '6.5L Naturally Aspirated V12', '715 bhp', '716 Nm', '3.3 s (0–100 km/h)', '310 km/h', 'AWD', 4, '/images/brand-ferrari-purosangue.jpg', '/images/brand-ferrari-296.jpg', 'V12 Flagship', true, true, false, 'On Order', 'Mumbai Flagship'],

  // === Lamborghini (+2) ===
  ['Lamborghini', 'Revuelto', 'V12 HPEV Coupe', 2026, 88900000, 'Coupe', 'Hybrid', 'Dual-Clutch', '8.4 km/l eq', '6.5L V12 Tri-Motor PHEV', '1,001 bhp', '1,062 Nm', '2.5 s (0–100 km/h)', '350 km/h', 'AWD', 2, '/images/brand-lamborghini-revuelto.jpg', '/images/auth-showroom.jpg', '1001 bhp Hyper', true, true, false, 'On Order', 'Delhi NCR Gallery'],
  ['Lamborghini', 'Urus SE', 'Twin-Turbo V8 PHEV', 2026, 45700000, 'SUV', 'Hybrid', 'Automatic', '19.5 km/l eq', '4.0L V8 Twin-Turbo PHEV', '789 bhp', '950 Nm', '3.4 s (0–100 km/h)', '312 km/h', 'AWD', 5, '/images/brand-lamborghini-urus.jpg', '/images/brand-lamborghini-revuelto.jpg', 'Super SUV', true, true, false, 'Limited', 'Mumbai Flagship'],

  // === Mini (+2) ===
  ['Mini', 'Cooper S', 'JCW Pack', 2025, 5590000, 'Hatchback', 'Petrol', 'Dual-Clutch', '16.8 km/l', '2.0L TwinPower Turbo', '201 bhp', '300 Nm', '6.6 s (0–100 km/h)', '242 km/h', 'FWD', 4, '/images/brand-vw-golf-gti.jpg', '/images/brand-mg-cyberster.jpg', 'JCW Pack', false, true, false, 'Available', 'Mumbai Flagship'],
  ['Mini', 'Countryman SE', 'ALL4 Electric', 2026, 6690000, 'SUV', 'Electric', 'Single-Speed EV', '433 km range', 'Dual Motors (66.5 kWh)', '308 bhp', '494 Nm', '5.6 s (0–100 km/h)', '180 km/h', 'AWD (ALL4)', 5, '/images/brand-kia-ev6.jpg', '/images/hyundai-ioniq-5.jpg', 'Electric Mini', false, true, false, 'Available', 'Bengaluru Studio'],
];

export const EXPANDED_VEHICLES: Vehicle[] = EXPANDED_ROWS.map(buildVehicle);
