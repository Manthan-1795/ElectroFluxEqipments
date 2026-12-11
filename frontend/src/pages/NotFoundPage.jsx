import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="max-w-xl mx-auto px-4 py-24 text-center">
      <h1 className="text-5xl font-bold text-brand-primary">404</h1>
      <p className="mt-3 text-slate-600">The page you are looking for does not exist.</p>
      <Link
        to="/"
        className="mt-6 inline-block px-5 py-2.5 rounded-lg bg-brand-primary text-white text-sm font-medium hover:bg-slate-800 transition-colors"
      >
        Back to Home
      </Link>
    </div>
  );
}
