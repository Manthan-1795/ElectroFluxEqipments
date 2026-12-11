import { AlertTriangle, RotateCcw } from 'lucide-react';
import Button from './Button';

export default function ErrorState({
  title = 'Unable to load data',
  message = 'Something went wrong while communicating with the server. Please try again.',
  onRetry,
  className = '',
}) {
  return (
    <div
      className={`bg-white rounded-xl border border-red-200 p-8 text-center max-w-lg mx-auto ${className}`}
      role="alert"
    >
      <div className="w-12 h-12 rounded-full bg-red-50 text-red-600 flex items-center justify-center mx-auto">
        <AlertTriangle className="w-6 h-6" />
      </div>
      <h3 className="mt-4 text-lg font-bold text-[#101D35]">{title}</h3>
      <p className="mt-2 text-sm text-[#697586]">{message}</p>
      {onRetry && (
        <div className="mt-5">
          <Button variant="outline" size="sm" leftIcon={RotateCcw} onClick={onRetry}>
            Try Again
          </Button>
        </div>
      )}
    </div>
  );
}
