import { useEffect, useState } from 'react';
import { Image as ImageIcon, Loader2, X, ZoomIn } from 'lucide-react';
import { fetchPublicGallery } from '../api/publicApi';
import Breadcrumbs from '../components/common/Breadcrumbs';

export default function GalleryPage() {
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('all');
  const [lightboxImage, setLightboxImage] = useState(null);

  useEffect(() => {
    document.title = 'Project & Manufacturing Gallery | Electro Flux Equipments Pvt. Ltd.';
    (async () => {
      try {
        const res = await fetchPublicGallery();
        setImages(res?.data || []);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const categories = ['all', ...new Set(images.map((img) => img.category).filter(Boolean))];
  const filtered =
    activeCategory === 'all' ? images : images.filter((img) => img.category === activeCategory);

  return (
    <div className="bg-[#F4F6F9] min-h-screen pb-16">
      <div className="bg-[#101D35] text-white py-12">
        <div className="container-industrial">
          <Breadcrumbs items={[{ label: 'Project Gallery' }]} light />
          <div className="mt-4 max-w-3xl">
            <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#F28C28]">
              <ImageIcon className="w-4 h-4" /> Installations &amp; Manufacturing
            </span>
            <h1 className="text-3xl md:text-4xl font-bold mt-2">Project &amp; Equipment Gallery</h1>
            <p className="text-slate-300 mt-2 text-sm md:text-base">
              Explore our manufacturing facility, industrial installations, and custom magnetic equipment deliveries.
            </p>
          </div>
        </div>
      </div>

      <div className="container-industrial mt-8 space-y-6">
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCategory(cat)}
              className={`rounded-lg px-4 py-2 text-xs font-semibold capitalize transition ${
                activeCategory === cat
                  ? 'bg-[#101D35] text-white'
                  : 'bg-white border border-slate-200 text-[#1C2635] hover:bg-slate-50'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="bg-white rounded-xl border border-slate-200 p-16 flex items-center justify-center">
            <Loader2 className="w-6 h-6 animate-spin text-[#174A78] mr-2" />
            <span className="text-sm text-[#697586]">Loading gallery...</span>
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-white rounded-xl border border-slate-200 p-12 text-center text-sm text-[#697586]">
            No gallery images available in this category.
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setLightboxImage(item)}
                className="group relative overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm text-left"
              >
                <div className="aspect-[4/3] overflow-hidden bg-white p-2 flex items-center justify-center">
                  <img
                    src={item.image_url}
                    alt={item.alt_text || item.title}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <div className="p-4 flex items-center justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[#F28C28]">
                      {item.category}
                    </span>
                    <h3 className="text-sm font-bold text-[#101D35] mt-0.5">{item.title}</h3>
                  </div>
                  <ZoomIn className="w-4 h-4 text-slate-400 group-hover:text-[#174A78] shrink-0" />
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {lightboxImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4"
          onClick={() => setLightboxImage(null)}
        >
          <div
            className="relative max-w-4xl w-full bg-white rounded-2xl overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxImage(null)}
              className="absolute top-3 right-3 z-10 rounded-full bg-slate-900/70 p-2 text-white hover:bg-slate-900"
            >
              <X className="w-5 h-5" />
            </button>
            <img
              src={lightboxImage.image_url}
              alt={lightboxImage.alt_text || lightboxImage.title}
              className="w-full max-h-[75vh] object-contain bg-slate-900"
            />
            <div className="p-4 bg-white">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#F28C28]">
                {lightboxImage.category}
              </span>
              <h3 className="text-lg font-bold text-[#101D35]">{lightboxImage.title}</h3>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
