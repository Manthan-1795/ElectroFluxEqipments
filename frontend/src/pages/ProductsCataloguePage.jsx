import { useEffect, useState, useCallback, useRef } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import { Search, X, ChevronLeft, ChevronRight, SlidersHorizontal } from 'lucide-react';
import { fetchCategories, fetchProducts } from '../api/publicApi';
import Breadcrumbs from '../components/common/Breadcrumbs';
import SectionHeading from '../components/common/SectionHeading';
import Button from '../components/common/Button';
import LoadingState from '../components/common/LoadingState';
import ErrorState from '../components/common/ErrorState';
import EmptyState from '../components/common/EmptyState';
import ProductCard from '../components/products/ProductCard';

export default function ProductsCataloguePage() {
  const { categorySlug } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const activeCategory = categorySlug || searchParams.get('category') || 'all';
  const activeSearch = searchParams.get('search') || '';
  const activePage = Number(searchParams.get('page')) || 1;

  const [searchInput, setSearchInput] = useState(activeSearch);
  const productsSectionRef = useRef(null);

  useEffect(() => {
    setSearchInput(activeSearch);
  }, [activeSearch]);

  useEffect(() => {
    fetchCategories()
      .then((res) => setCategories(res.data || []))
      .catch(() => setCategories([]));
  }, []);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchProducts({
        category: activeCategory === 'all' ? '' : activeCategory,
        search: activeSearch,
        page: activePage,
        limit: 9,
      });
      setProducts(res.data || []);
      setMeta(res.meta || { page: 1, totalPages: 1, total: 0 });
    } catch (err) {
      setError(err.message || 'Failed to load products.');
    } finally {
      setLoading(false);
    }
  }, [activeCategory, activeSearch, activePage]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  useEffect(() => {
    if (categorySlug && !loading && productsSectionRef.current) {
      productsSectionRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [categorySlug, loading]);

  const updateFilters = (updates) => {
    const next = new URLSearchParams(searchParams);
    let nextCategory = categorySlug;

    Object.entries(updates).forEach(([k, v]) => {
      if (k === 'category') {
        nextCategory = !v || v === 'all' ? null : String(v);
        next.delete('category');
      } else if (!v || v === 'all') {
        next.delete(k);
      } else {
        next.set(k, String(v));
      }
    });

    if (Object.prototype.hasOwnProperty.call(updates, 'category')) {
      const targetPath = nextCategory ? `/products/${nextCategory}` : '/products';
      const qs = next.toString();
      navigate(qs ? `${targetPath}?${qs}` : targetPath);
      return;
    }

    setSearchParams(next);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    updateFilters({ search: searchInput.trim(), page: 1 });
  };

  const handleClearFilters = () => {
    setSearchInput('');
    navigate('/products');
  };

  const activeCategoryObj = categories.find((c) => c.slug === activeCategory);

  return (
    <div className="bg-[#F4F6F9] pb-20">
      {/* Page Banner */}
      <div className="bg-[#101D35] text-white py-12 border-b border-slate-800">
        <div className="container-industrial">
          <Breadcrumbs
            className="!text-slate-300 mb-4 [&_span]:text-white [&_a:hover]:text-[#F28C28]"
            items={[
              { label: 'Products', to: '/products' },
              ...(activeCategoryObj ? [{ label: activeCategoryObj.name }] : []),
            ]}
          />
          <h1 className="text-3xl sm:text-4xl font-bold text-white">
            {activeCategoryObj ? activeCategoryObj.name : 'Industrial Equipment Catalogue'}
          </h1>
          <p className="mt-2 text-sm sm:text-base text-slate-300 max-w-2xl">
            {activeCategoryObj?.short_description ||
              `Explore all ${categories.length || 6} categories and ${
                categories.reduce((sum, c) => sum + Number(c.productCount || 0), 0) || meta.total || 'our'
              } industrial lifting electromagnets, magnetic separators, and vibratory systems.`}
          </p>
        </div>
      </div>

      <div className="container-industrial pt-10 space-y-8">
        {/* Search & Category Filters */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-card space-y-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <form onSubmit={handleSearchSubmit} className="flex-1 flex gap-2 max-w-xl">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-[#697586] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Search equipment by name, application, or type..."
                  className="input-industrial pl-10"
                />
              </div>
              <Button type="submit" variant="primary" size="md">
                Search
              </Button>
            </form>

            {(activeCategory !== 'all' || activeSearch) && (
              <Button variant="outline" size="sm" leftIcon={X} onClick={handleClearFilters}>
                Clear Filters
              </Button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#697586] mr-2">
              <SlidersHorizontal className="w-3.5 h-3.5" /> Categories:
            </span>
            <button
              type="button"
              onClick={() => updateFilters({ category: 'all', page: 1 })}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                activeCategory === 'all'
                  ? 'bg-[#101D35] text-white'
                  : 'bg-[#F4F6F9] text-[#1C2635] hover:bg-slate-200'
              }`}
            >
              All Products
            </button>
            {categories.map((cat) => (
              <button
                key={cat.slug}
                type="button"
                onClick={() => updateFilters({ category: cat.slug, page: 1 })}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  activeCategory === cat.slug
                    ? 'bg-[#174A78] text-white'
                    : 'bg-[#F4F6F9] text-[#1C2635] hover:bg-slate-200'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        {/* Results Count & Products Available */}
        <div id="products-available" ref={productsSectionRef} className="scroll-mt-24 space-y-6">
        {!loading && !error && (
          <div className="flex items-center justify-between text-sm text-[#697586]">
            <p>
              Showing <strong className="text-[#101D35]">{products.length}</strong> of{' '}
              <strong className="text-[#101D35]">{meta.total}</strong> industrial products
            </p>
          </div>
        )}

        {/* Product Grid */}
        {loading ? (
          <LoadingState variant="cards" count={6} />
        ) : error ? (
          <ErrorState title="Unable to Load Products" message={error} onRetry={loadProducts} />
        ) : products.length === 0 ? (
          <EmptyState
            icon={Search}
            title="No Matching Products"
            message="No equipment matched your search or category filter."
            actionLabel="Clear Filters"
            onAction={handleClearFilters}
          />
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {products.map((prod) => (
                <ProductCard
                  key={prod.id || prod.slug}
                  name={prod.name}
                  category={prod.category?.name}
                  description={prod.short_description}
                  imageUrl={prod.primary_image_url || prod.images?.[0]?.image_url}
                  to={`/products/${prod.category?.slug || 'equipment'}/${prod.slug}`}
                />
              ))}
            </div>

            {/* Pagination */}
            {meta.totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 pt-6">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={meta.page <= 1}
                  leftIcon={ChevronLeft}
                  onClick={() => updateFilters({ page: meta.page - 1 })}
                >
                  Prev
                </Button>
                {Array.from({ length: meta.totalPages }).map((_, idx) => {
                  const p = idx + 1;
                  return (
                    <button
                      key={p}
                      type="button"
                      onClick={() => updateFilters({ page: p })}
                      className={`w-9 h-9 rounded-lg text-sm font-semibold transition-colors ${
                        meta.page === p
                          ? 'bg-[#101D35] text-white'
                          : 'bg-white border border-slate-200 text-[#1C2635] hover:bg-slate-100'
                      }`}
                    >
                      {p}
                    </button>
                  );
                })}
                <Button
                  variant="outline"
                  size="sm"
                  disabled={meta.page >= meta.totalPages}
                  rightIcon={ChevronRight}
                  onClick={() => updateFilters({ page: meta.page + 1 })}
                >
                  Next
                </Button>
              </div>
            )}
          </>
        )}
        </div>
      </div>
    </div>
  );
}
