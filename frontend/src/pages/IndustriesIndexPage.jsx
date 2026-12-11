import { useEffect, useState } from 'react';
import {
  Building2,
  Factory,
  Flame,
  Gem,
  Hammer,
  Layers,
  Mountain,
  Recycle,
  RefreshCw,
  Wheat,
  Zap,
} from 'lucide-react';
import { fetchIndustries } from '../api/publicApi';
import useDocumentTitle from '../hooks/useDocumentTitle';
import Breadcrumbs from '../components/common/Breadcrumbs';
import SectionHeading from '../components/common/SectionHeading';
import LoadingState from '../components/common/LoadingState';
import ErrorState from '../components/common/ErrorState';
import IndustryCard from '../components/industries/IndustryCard';

const ICON_MAP = {
  Hammer,
  Flame,
  Recycle,
  Zap,
  Mountain,
  Gem,
  Factory,
  Building2,
  RefreshCw,
  Layers,
  Wheat,
};

export default function IndustriesIndexPage() {
  const [industries, setIndustries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useDocumentTitle(
    'Industries Served',
    'Magnetic separation, lifting electromagnets, and vibratory solutions across 11 core heavy industries.'
  );

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchIndustries();
      setIndustries(res.data || []);
    } catch (err) {
      setError(err.message || 'Failed to load industries.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="bg-[#F4F6F9] pb-20">
      <div className="bg-[#101D35] text-white py-12 border-b border-slate-800">
        <div className="container-industrial">
          <Breadcrumbs
            className="!text-slate-300 mb-4 [&_span]:text-white [&_a:hover]:text-[#F28C28]"
            items={[{ label: 'Industries' }]}
          />
          <h1 className="text-3xl sm:text-4xl font-bold text-white">Industries Served</h1>
          <p className="mt-2 text-sm sm:text-base text-slate-300 max-w-2xl">
            Custom-engineered electromagnetic lifting, tramp-iron separation, and vibratory systems
            for eleven core industrial sectors.
          </p>
        </div>
      </div>

      <div className="container-industrial pt-12">
        <SectionHeading
          eyebrow="11 Industrial Sectors"
          title="Application-Specific Magnetic Engineering"
          subtitle="Select an industry below to explore common operational requirements, applications, and recommended Electro Flux equipment."
        />

        <div className="mt-10">
          {loading ? (
            <LoadingState variant="cards" count={6} />
          ) : error ? (
            <ErrorState title="Unable to Load Industries" message={error} onRetry={load} />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {industries.map((ind) => (
                <IndustryCard
                  key={ind.id || ind.slug}
                  name={ind.name}
                  description={ind.description}
                  icon={ICON_MAP[ind.icon_name] || Factory}
                  equipmentCount={ind.equipment_count}
                  to={`/industry/${ind.slug}`}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
