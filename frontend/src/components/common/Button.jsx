import { Loader2 } from 'lucide-react';

const VARIANTS = {
  primary: 'bg-[#101D35] text-white hover:bg-[#174A78] focus-visible:ring-[#101D35]',
  secondary: 'bg-[#174A78] text-white hover:bg-[#101D35] focus-visible:ring-[#174A78]',
  accent: 'bg-[#F28C28] text-white hover:bg-[#d97819] focus-visible:ring-[#F28C28]',
  outline: 'border border-slate-300 bg-white text-[#101D35] hover:border-[#174A78] hover:text-[#174A78] focus-visible:ring-[#174A78]',
  ghost: 'bg-transparent text-[#1C2635] hover:bg-slate-200/70 focus-visible:ring-slate-400',
};

const SIZES = {
  sm: 'px-3.5 py-2 text-xs',
  md: 'px-5 py-2.5 text-sm',
  lg: 'px-6 py-3 text-base',
};

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  type = 'button',
  loading = false,
  disabled = false,
  leftIcon: LeftIcon = null,
  rightIcon: RightIcon = null,
  className = '',
  ...props
}) {
  const isDisabled = disabled || loading;

  return (
    <button
      type={type}
      disabled={isDisabled}
      className={`inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-60 disabled:cursor-not-allowed ${VARIANTS[variant] || VARIANTS.primary} ${SIZES[size] || SIZES.md} ${className}`}
      {...props}
    >
      {loading ? (
        <Loader2 className="w-4 h-4 animate-spin shrink-0" />
      ) : (
        LeftIcon && <LeftIcon className="w-4 h-4 shrink-0" />
      )}
      <span>{children}</span>
      {!loading && RightIcon && <RightIcon className="w-4 h-4 shrink-0" />}
    </button>
  );
}
