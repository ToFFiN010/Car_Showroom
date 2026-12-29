import { CalendarCheck, Check } from 'lucide-react';
import { TestDriveForm } from '@/components/forms/TestDriveForm';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

export function TestDrivePage() {
  useDocumentTitle('Book a Test Drive — AutoVogue');

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <div className="grid items-start gap-10 lg:grid-cols-12">
        <div className="lg:col-span-5 space-y-6">
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.22em] text-red-400 uppercase">
            <CalendarCheck className="h-3.5 w-3.5" />
            Concierge Booking
          </p>
          <h1 className="font-display text-4xl font-bold tracking-tight text-white sm:text-5xl">
            Schedule Your Drive.
          </h1>
          <p className="text-sm leading-relaxed text-zinc-400">
            Choose your preferred vehicle, gallery, date, and time slot. A dedicated product
            specialist will prepare the car sanitized, fueled/charged, and waiting under the
            spotlight.
          </p>

          <ul className="space-y-3 border-y border-white/[0.07] py-5 text-sm text-zinc-300">
            {[
              'Complimentary 45–60 minute curated driving route',
              'Optional doorstep chauffeur delivery to your residence',
              'Bring a valid Indian driving license on the day of drive',
              'Back-to-back comparison drives available upon request',
            ].map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <div className="overflow-hidden rounded-2xl border border-white/10">
            <img
              src="/images/porsche-911-gts.jpg"
              alt="Porsche 911 Carrera GTS awaiting test drive"
              className="aspect-[16/10] w-full object-cover"
            />
          </div>
        </div>

        <div className="glass-panel rounded-2xl p-6 sm:p-8 lg:col-span-7">
          <h2 className="mb-1 font-display text-2xl font-bold text-white">Reservation Details</h2>
          <p className="mb-6 text-xs text-zinc-400">
            All reservations sync directly with your AutoVogue account under My Account.
          </p>
          <TestDriveForm />
        </div>
      </div>
    </div>
  );
}
