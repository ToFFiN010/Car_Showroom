# AutoVogue — Premium Car Showroom Website

A luxury automotive showroom web application built with **React 19**, **Vite**, **TypeScript**, **Tailwind CSS v4**, **Framer Motion**, and **Lucide React**, with **dual-mode backend support** for **Supabase** (default, preserved untouched) and **Django REST Framework + SimpleJWT + PostgreSQL** (`backend/`).

## Key Features

- **Real Authentication**: Login Page as entry route (`/` -> `/login`), email/password login, Sign Up with password strength meter, Forgot Password & Reset Password recovery pages, password visibility toggles, real dynamic **Remember Me** persistence (`localStorage` vs `sessionStorage`), optional Google OAuth (Supabase mode), protected routes, and session persistence. Zero mock/fake auth bypasses.
- **Showroom Experience (`/home`)**: Full-width hero (`Drive the Future.`), Featured Vehicles with multi-criteria Search & Filters (Brand, Price range in INR, Fuel type, Transmission, Model year), New Arrivals, Best Selling Cars, Exclusive Offers, Why Choose AutoVogue?, Customer Testimonials, Book a Test Drive form, Contact Galleries, and Newsletter signup.
- **Full Catalog (`/cars`) & Side-by-Side Comparison**: 112 demo vehicles across 20 marquee brands; compare up to 3 vehicles across 14 engineering specs from any vehicle card.
- **Vehicle Details (`/cars/:slug`)**: Interactive gallery with fullscreen lightbox zoom, clickable exterior finish swatches (live INR price updates), full specifications, categorized features, live **EMI Calculator** (down payment, rate, tenure, principal/interest breakdown), Book Test Drive modal, and Enquiry form.
- **Complete Subpages**: `/new-arrivals`, `/offers` (with copyable offer codes & Claim Offer flow), `/services` (with interactive Trade-In Estimator), `/about`, `/contact`, `/test-drive`, and `/account` (Profile editor, Saved Garage wishlist, Test Drive bookings history with cancel action, Enquiries history).

## Backend Provider Switch (`VITE_API_PROVIDER`)

The React frontend supports switching between **Supabase** and **Django** via `.env.local` without changing any UI or deleting existing Supabase functionality:

```env
# Default — keeps existing Supabase Auth + PostgreSQL active
VITE_API_PROVIDER=supabase

# Switch to Django REST Framework + SimpleJWT + PostgreSQL
VITE_API_PROVIDER=django
VITE_DJANGO_API_URL=http://127.0.0.1:8000/api/v1
```

Restart Vite after changing `.env.local`.

## Setup — Option A: Django + DRF + PostgreSQL (`backend/`)

The Django backend is isolated in `backend/` with its own Python virtual environment (`backend/.venv`), dependencies (`backend/requirements.txt`), and environment file (`backend/.env`).

1. **Create the PostgreSQL database** (PostgreSQL 18 is installed locally on Windows)
   Open pgAdmin or `psql` and create `autovogue_db`:
   ```sql
   CREATE DATABASE autovogue_db;
   ```

2. **Install Python dependencies** (already installed in `backend/.venv`)
   ```powershell
   py -3.12 -m venv backend\.venv
   backend\.venv\Scripts\python.exe -m pip install -r backend\requirements.txt
   ```

3. **Configure `backend/.env`**
   Copy `backend/.env.example` to `backend/.env` (never commit `backend/.env`) and set a strong `DJANGO_SECRET_KEY` plus your PostgreSQL password (or `DATABASE_URL`):
   ```env
   DJANGO_SECRET_KEY=replace-with-a-long-random-secret-key
   DJANGO_DEBUG=True
   DJANGO_ALLOWED_HOSTS=localhost,127.0.0.1
   DB_NAME=autovogue_db
   DB_USER=postgres
   DB_PASSWORD=your-postgres-password
   DB_HOST=127.0.0.1
   DB_PORT=5432
   CORS_ALLOWED_ORIGINS=http://localhost:5173,http://127.0.0.1:5173,http://localhost:5174,http://127.0.0.1:5174
   FRONTEND_URL=http://localhost:5173
   ```

4. **Apply migrations, seed inventory (112 vehicles + 4 offers), and create admin user**
   ```powershell
   backend\.venv\Scripts\python.exe backend\manage.py migrate
   backend\.venv\Scripts\python.exe backend\manage.py seed_showroom
   backend\.venv\Scripts\python.exe backend\manage.py createsuperuser
   ```

5. **Run the Django API server**
   ```powershell
   backend\.venv\Scripts\python.exe backend\manage.py runserver 127.0.0.1:8000
   ```
   Health check: `http://127.0.0.1:8000/api/v1/health/` | Admin: `http://127.0.0.1:8000/admin/`

6. **Run Django API tests**
   ```powershell
   # Against configured PostgreSQL:
   backend\.venv\Scripts\python.exe backend\manage.py test accounts showroom --verbosity=2

   # Or isolated SQLite test DB (no PostgreSQL password needed):
   $env:DJANGO_USE_SQLITE_FOR_TESTS="true"
   backend\.venv\Scripts\python.exe backend\manage.py test accounts showroom --verbosity=2
   ```

7. **Run the React frontend connected to Django**
   Set `VITE_API_PROVIDER=django` and `VITE_DJANGO_API_URL=http://127.0.0.1:8000/api/v1` in `.env.local`, then in a second terminal:
   ```powershell
   npm install
   npm run dev
   ```

## Setup — Option B: Supabase (Default, Existing Integration)

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Create a Supabase project** at [supabase.com](https://supabase.com).

3. **Run database schema & seed data**
   Open **Supabase Dashboard -> SQL Editor**, paste and run:
   - `supabase/schema.sql` (tables, RLS policies, auth trigger, offers seed)
   - `supabase/seed_vehicles.sql` (112 realistic demo showroom vehicles)

4. **Configure environment variables**
   Copy `.env.example` to `.env.local` and fill in your **public** Supabase keys (never commit `.env.local` or put `service_role` keys in frontend code):
   ```env
   VITE_API_PROVIDER=supabase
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

## Note on Password Reset in Django Mode

By default, `DJANGO_EMAIL_BACKEND` uses Django's `console.EmailBackend`, so password-reset links (`/reset-password?uid=...&token=...`) print to the Django terminal during local development. Configure an SMTP backend via `DJANGO_EMAIL_BACKEND` in `backend/.env` for production email delivery.

## Demo Inventory Note

All vehicle pricing (ex-showroom INR), specifications, and seasonal offers are realistic **demo data** for showcase evaluation until live showroom inventory is loaded into `public.vehicles`.
