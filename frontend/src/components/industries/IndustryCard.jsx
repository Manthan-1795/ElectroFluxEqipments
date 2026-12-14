import { Link } from 'react-router-dom';
import { ArrowRight, Factory } from 'lucide-react';

export default function IndustryCard({
  name,
  description,
  icon: Icon = Factory,
  equipmentCount,
  to = '/industries',
}) {
  return (
    <Link
      to={to}
      className="group bg-white rounded-xl border border-slate-200 p-6 shadow-card hover:shadow-card-hover hover:-translate-y-1 hover:border-[#174A78]/40 transition-all duration-300 ease-out flex flex-col"
    >
      <div className="w-11 h-11 rounded-lg bg-[#F4F6F9] text-[#174A78] group-hover:bg-[#101D35] group-hover:text-[#F28C28] flex items-center justify-center transition-colors">
        <Icon className="w-5 h-5" />
      </div>
      <h3 className="mt-4 text-lg font-bold text-[#101D35] group-hover:text-[#174A78] transition-colors">
        {name}
      </h3>
      <p className="mt-2 text-sm text-[#697586] leading-relaxed flex-1">
        {description}
      </p>
      <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between text-xs font-semibold">
        <span className="text-[#697586]">
          {equipmentCount ? `${equipmentCount} Recommended Systems` : 'Industry Solutions'}
        </span>
        <span className="inline-flex items-center gap-1 text-[#174A78] group-hover:translate-x-0.5 transition-transform">
          Explore <ArrowRight className="w-3.5 h-3.5" />
        </span>
      </div>
    </Link>
  );
}
