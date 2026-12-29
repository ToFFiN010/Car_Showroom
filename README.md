# AutoVogue — Premium Car Showroom Website

A luxury automotive showroom web application built with **React 19**, **Vite**, **TypeScript**, **Tailwind CSS v4**, **Framer Motion**, **Lucide React**, and **Supabase** (Authentication + PostgreSQL).

## Key Features

- **Real Supabase Authentication**: Login Page as entry route (`/` -> `/login`), email/password login, Sign Up with password strength meter, Forgot Password & Reset Password recovery pages, password visibility toggles, real dynamic **Remember Me** persistence (`localStorage` vs `sessionStorage`), optional Google OAuth, protected routes, and session persistence. Zero mock/fake auth bypasses.
- **Showroom Experience (`/home`)**: Full-width hero (`Drive the Future.`), Featured Vehicles with multi-criteria Search & Filters (Brand, Price range in INR, Fuel type, Transmission, Model year), New Arrivals, Best Selling Cars, Exclusive Offers, Why Choose AutoVogue?, Customer Testimonials, Book a Test Drive form, Contact Galleries, and Newsletter signup.
- **Full Catalog (`/cars`) & Side-by-Side Comparison**: Compare up to 3 vehicles across 14 engineering specs from any vehicle card.
- **Vehicle Details (`/cars/:slug`)**: Interactive gallery with fullscreen lightbox zoom, clickable exterior finish swatches (live INR price updates), full specifications, categorized features, live **EMI Calculator** (down payment, rate, tenure, principal/interest breakdown), Book Test Drive modal, and Enquiry form.
- **Complete Subpages**: `/new-arrivals`, `/offers` (with copyable offer codes & Claim Offer flow), `/services` (with interactive Trade-In Estimator), `/about`, `/contact`, `/test-drive`, and `/account` (Profile editor, Saved Garage wishlist, Test Drive bookings history with cancel action, Enquiries history).

## Setup Instructions

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Create a Supabase project** at [supabase.com](https://supabase.com).

3. **Run database schema & seed data**
   Open **Supabase Dashboard -> SQL Editor**, paste and run:
   - `supabase/schema.sql` (tables, RLS policies, auth trigger, offers seed)
   - `supabase/seed_vehicles.sql` (12 realistic demo showroom vehicles)

4. **Configure environment variables**
   Copy `.env.example` to `.env.local` and fill in your **public** Supabase keys (never commit `.env.local` or put `service_role` keys in frontend code):
   ```env
   VITE_SUPABASE_URL=https://your-project-ref.supabase.co
   VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_your-publishable-key
   VITE_ENABLE_GOOGLE_AUTH=true
   ```

5. **Configure Supabase Auth URLs**
   In **Supabase Dashboard -> Authentication -> URL Configuration**:
   - Site URL: `http://localhost:5173`
   - Redirect URLs:
     - `http://localhost:5173/auth/callback`
     - `http://localhost:5173/home`
     - `http://localhost:5173/reset-password`
   *(Optional)* Enable Google under **Authentication -> Providers -> Google**, and enable **Leaked Password Protection** under **Authentication -> Security**.

6. **Run locally**
   ```bash
   npm run dev
   ```

7. **Production build**
   ```bash
   npm run typecheck
   npm run build
   ```

## Demo Inventory Note

All vehicle pricing (ex-showroom INR), specifications, and seasonal offers are realistic **demo data** for showcase evaluation until live showroom inventory is loaded into `public.vehicles`.
