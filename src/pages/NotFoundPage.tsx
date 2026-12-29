import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

export function NotFoundPage() {
  useDocumentTitle('Page Not Found — AutoVogue');
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-6 text-center">
      <p className="font-mono text-xs tracking-[0.25em] text-red-500 uppercase">404 Error</p>
      <h1 className="mt-3 font-display text-4xl font-bold text-white sm:text-5xl">
        Route not found
      </h1>
      <p className="mt-3 max-w-md text-sm text-zinc-400">
        The gallery page you are looking for has moved or does not exist.
      </p>
      <Link to="/home" className="mt-7">
        <Button size="lg">
          <ArrowLeft className="h-4 w-4" />
          Return to AutoVogue
        </Button>
      </Link>
    </div>
  );
}
