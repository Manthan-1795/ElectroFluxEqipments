import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Search, Calendar, ArrowRight, Loader2 } from 'lucide-react';
import { fetchPublicBlogs } from '../api/publicApi';
import Breadcrumbs from '../components/common/Breadcrumbs';

export default function BlogsPage() {
  const [blogs, setBlogs] = useState([]);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [page, setPage] = useState(1);

  useEffect(() => {
    document.title = 'Technical Blogs & Articles | Electro Flux Equipments Pvt. Ltd.';
  }, []);

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const res = await fetchPublicBlogs({
          search: search.trim() || undefined,
          category: category || undefined,
          page,
          limit: 9,
        });
        setBlogs(res?.data || []);
        if (res?.meta) setMeta(res.meta);
      } finally {
        setLoading(false);
      }
    })();
  }, [search, category, page]);

  const categories = ['', 'Technical Guides', 'Maintenance', 'Industry Insights', 'Company News'];

  return (
    <div className="bg-[#F4F6F9] min-h-screen pb-16">
      <div className="bg-[#101D35] text-white py-12">
        <div className="container-industrial">
          <Breadcrumbs items={[{ label: 'Blogs' }]} light />
          <div className="mt-4 max-w-3xl">
            <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#F28C28]">
              <BookOpen className="w-4 h-4" /> Knowledge Base
            </span>
            <h1 className="text-3xl md:text-4xl font-bold mt-2">Technical Blogs &amp; Insights</h1>
            <p className="text-slate-300 mt-2 text-sm md:text-base">
              Engineering articles, maintenance best practices, and industrial magnetic equipment updates.
            </p>
          </div>
        </div>
      </div>

      <div className="container-industrial mt-8 space-y-6">
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="relative w-full md:max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search articles..."
              className="w-full rounded-lg border border-slate-200 pl-9 pr-3 py-2 text-sm focus:border-[#174A78] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat || 'all'}
                type="button"
                onClick={() => {
                  setCategory(cat);
                  setPage(1);
                }}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                  category === cat
                    ? 'bg-[#101D35] text-white'
                    : 'bg-slate-50 border border-slate-200 text-[#1C2635] hover:bg-slate-100'
                }`}
              >
                {cat || 'All Categories'}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="bg-white rounded-xl border border-slate-200 p-16 flex items-center justify-center">
            <Loader2 className="w-6 h-6 animate-spin text-[#174A78] mr-2" />
            <span className="text-sm text-[#697586]">Loading articles...</span>
          </div>
        ) : blogs.length === 0 ? (
          <div className="bg-white rounded-xl border border-slate-200 p-12 text-center text-sm text-[#697586]">
            No published articles matched your search.
          </div>
        ) : (
          <>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {blogs.map((blog) => (
                <article
                  key={blog.id}
                  className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm flex flex-col justify-between"
                >
                  <div>
                    {blog.featured_image_url && (
                      <div className="aspect-[16/9] bg-white p-2 overflow-hidden flex items-center justify-center">
                        <img
                          src={blog.featured_image_url}
                          alt={blog.title}
                          loading="lazy"
                          decoding="async"
                          className="w-full h-full object-contain"
                        />
                      </div>
                    )}
                    <div className="p-5">
                      <div className="flex items-center justify-between text-xs text-[#697586]">
                        <span className="font-semibold text-[#F28C28] uppercase tracking-wider">
                          {blog.category}
                        </span>
                        {blog.published_at && (
                          <span className="inline-flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5" />
                            {new Date(blog.published_at).toLocaleDateString()}
                          </span>
                        )}
                      </div>
                      <Link to={`/blogs/${blog.slug}`}>
                        <h2 className="text-lg font-bold text-[#101D35] hover:text-[#174A78] mt-2">
                          {blog.title}
                        </h2>
                      </Link>
                      {blog.excerpt && (
                        <p className="text-sm text-[#697586] mt-2 line-clamp-3">{blog.excerpt}</p>
                      )}
                    </div>
                  </div>
                  <div className="px-5 pb-5">
                    <Link
                      to={`/blogs/${blog.slug}`}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#174A78] hover:underline"
                    >
                      Read Full Article <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>

            {meta.totalPages > 1 && (
              <div className="flex justify-center gap-2 pt-4">
                {Array.from({ length: meta.totalPages }, (_, i) => i + 1).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPage(p)}
                    className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold ${
                      page === p
                        ? 'bg-[#101D35] text-white'
                        : 'bg-white border border-slate-200 text-[#1C2635]'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
