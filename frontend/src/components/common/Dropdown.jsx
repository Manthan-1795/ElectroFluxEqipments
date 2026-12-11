import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';

export default function Dropdown({
  label,
  items = [],
  align = 'left',
  triggerClassName = '',
  onSelect,
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const handleEscape = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  return (
    <div ref={containerRef} className="relative inline-block text-left">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className={`inline-flex items-center gap-1.5 text-sm font-medium text-[#1C2635] hover:text-[#174A78] transition-colors ${triggerClassName}`}
      >
        <span>{label}</span>
        <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div
          className={`absolute z-50 mt-2 w-60 rounded-xl bg-white border border-slate-200 shadow-lg py-1.5 ${
            align === 'right' ? 'right-0' : 'left-0'
          }`}
        >
          {items.map((item) =>
            item.to ? (
              <Link
                key={item.label}
                to={item.to}
                onClick={() => setOpen(false)}
                className="flex items-center gap-2.5 px-4 py-2 text-sm text-[#1C2635] hover:bg-[#F4F6F9] hover:text-[#174A78] transition-colors"
              >
                {item.icon && <item.icon className="w-4 h-4 text-[#697586] shrink-0" />}
                <span>{item.label}</span>
              </Link>
            ) : (
              <button
                key={item.label}
                type="button"
                onClick={() => {
                  onSelect?.(item);
                  setOpen(false);
                }}
                className="w-full text-left flex items-center gap-2.5 px-4 py-2 text-sm text-[#1C2635] hover:bg-[#F4F6F9] hover:text-[#174A78] transition-colors"
              >
                {item.icon && <item.icon className="w-4 h-4 text-[#697586] shrink-0" />}
                <span>{item.label}</span>
              </button>
            )
          )}
        </div>
      )}
    </div>
  );
}
