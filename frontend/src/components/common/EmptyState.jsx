import { FolderOpen } from 'lucide-react';
import Button from './Button';

export default function EmptyState({
  icon: Icon = FolderOpen,
  title = 'No records found',
  message = 'Try adjusting your search or filter criteria.',
  actionLabel,
  onAction,
  className = '',
}) {
  return (
    <div
      className={`bg-white rounded-xl border border-slate-200 p-10 text-center max-w-lg mx-auto ${className}`}
    >
      <div className="w-12 h-12 rounded-full bg-[#F4F6F9] text-[#174A78] flex items-center justify-center mx-auto">
        <Icon className="w-6 h-6" />
      </div>
      <h3 className="mt-4 text-lg font-bold text-[#101D35]">{title}</h3>
      <p className="mt-2 text-sm text-[#697586]">{message}</p>
      {actionLabel && onAction && (
        <div className="mt-5">
          <Button variant="secondary" size="sm" onClick={onAction}>
            {actionLabel}
          </Button>
        </div>
      )}
    </div>
  );
}
