import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Layers } from 'lucide-react';

export default function CategoryCard({ name, slug, short_description, hero_image_url }) {
  const [imgError, setImgError] = useState(false);

  return (
    <Link
      to={`/products/${slug}`}
      className="group bg-white rounded-xl border border-slate-200 shadow-card hover:shadow-card-hover hover:border-[#174A78]/40 transition-all duration-200 overflow-hidden flex flex-col"
    >
      <div className="h-48 bg-white border-b border-slate-100 overflow-hidden flex items-center justify-center p-3">
        {hero_image_url && !imgError ? (
          <img
            src={hero_image_url}
            alt={name}
            onError={() => setImgError(true)}
            loading="lazy"
            decoding="async"
            className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500 ease-out"
          />
        ) : (
          <Layers className="w-10 h-10 text-[#174A78]/50" />
        )}
      </div>

      <div className="p-5 flex-1 flex flex-col">
        <h3 className="text-lg font-bold text-[#101D35] group-hover:text-[#174A78] transition-colors">
          {name}
        </h3>
        <p className="mt-2 text-sm text-[#697586] leading-relaxed flex-1 line-clamp-3">
          {short_description}
        </p>
        <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-sm font-semibold text-[#174A78]">
          <span>Explore Category</span>
          <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
        </div>
      </div>
    </Link>
  );
}
