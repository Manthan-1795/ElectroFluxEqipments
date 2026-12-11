export default function SectionHeading({
  eyebrow,
  title,
  subtitle,
  align = 'left',
  className = '',
}) {
  const alignment = align === 'center' ? 'text-center mx-auto' : 'text-left';

  return (
    <div className={`max-w-3xl ${alignment} ${className}`}>
      {eyebrow && (
        <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#F28C28]">
          <span className="h-0.5 w-5 bg-[#F28C28] inline-block" />
          {eyebrow}
        </span>
      )}
      <h2 className="mt-2 text-2xl sm:text-3xl lg:text-4xl font-bold text-[#101D35] leading-tight">
        {title}
      </h2>
      {subtitle && (
        <p className="mt-3 text-sm sm:text-base text-[#697586] leading-relaxed">
          {subtitle}
        </p>
      )}
    </div>
  );
}
