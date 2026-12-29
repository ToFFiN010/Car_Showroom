import { Outlet } from 'react-router-dom';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { CompareDrawer } from '@/components/vehicles/CompareDrawer';

export function MainLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-[#070709] text-zinc-100">
      <Navbar />
      <main className="flex-1 pt-18">
        <Outlet />
      </main>
      <Footer />
      <CompareDrawer />
    </div>
  );
}
