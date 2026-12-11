import { Loader2 } from 'lucide-react';

export default function LoadingState({
  variant = 'spinner',
  message = 'Loading equipment data...',
  count = 3,
}) {
  if (variant === 'cards') {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {Array.from({ length: count }).map((_, idx) => (
          <div
            key={idx}
            className="bg-white rounded-xl border border-slate-200 overflow-hidden animate-pulse"
          >
            <div className="h-44 bg-slate-200" />
            <div className="p-5 space-y-3">
              <div className="h-3 w-24 bg-slate-200 rounded" />
              <div className="h-5 w-3/4 bg-slate-200 rounded" />
              <div className="h-3 w-full bg-slate-200 rounded" />
              <div className="h-3 w-5/6 bg-slate-200 rounded" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
      <Loader2 className="w-8 h-8 text-[#174A78] animate-spin" />
      <p className="mt-3 text-sm font-medium text-[#697586]">{message}</p>
    </div>
  );
}
