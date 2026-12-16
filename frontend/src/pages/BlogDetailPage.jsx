import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, Tag, Loader2 } from 'lucide-react';
import { fetchPublicBlogBySlug } from '../api/publicApi';
import Breadcrumbs from '../components/common/Breadcrumbs';

export default function BlogDetailPage() {
  const { slug } = useParams();
  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const res = await fetchPublicBlogBySlug(slug);
        const post = res?.data || null;
        setBlog(post);
        if (post) {
          document.title = post.meta_title || `${post.title} | Electro Flux Equipments`;
          if (post.meta_description) {
            let meta = document.querySelector('meta[name="description"]');
            if (!meta) {
              meta = document.createElement('meta');
              meta.name = 'description';
              document.head.appendChild(meta);
            }
            meta.setAttribute('content', post.meta_description);
          }
        }
      } catch {
        setError('Blog article not found.');
      } finally {
        setLoading(false);
      }
    })();
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center bg-[#F4F6F9]">
        <Loader2 className="w-6 h-6 animate-spin text-[#174A78] mr-2" />
        <span className="text-sm text-[#697586]">Loading article...</span>
      </div>
    );
  }

  if (error || !blog) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center bg-[#F4F6F9] p-6 text-center">
        <h1 className="text-xl font-bold text-[#101D35]">{error || 'Article not found'}</h1>
        <Link to="/blogs" className="mt-4 text-sm font-semibold text-[#174A78] hover:underline">
          Back to Blogs
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-[#F4F6F9] min-h-screen pb-16">
      <div className="bg-[#101D35] text-white py-12">
        <div className="container-industrial max-w-4xl">
          <Breadcrumbs items={[{ label: 'Blogs', to: '/blogs' }, { label: blog.title }]} light />
          <div className="mt-4 space-y-3">
            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-300">
              <span className="inline-flex items-center gap-1 font-semibold uppercase tracking-wider text-[#F28C28]">
                <Tag className="w-3.5 h-3.5" /> {blog.category}
              </span>
              {blog.published_at && (
                <span className="inline-flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" />
                  {new Date(blog.published_at).toLocaleDateString()}
                </span>
              )}
            </div>
            <h1 className="text-3xl md:text-4xl font-bold">{blog.title}</h1>
          </div>
        </div>
      </div>

      <article className="container-industrial max-w-4xl mt-8 bg-white rounded-xl border border-slate-200 p-6 md:p-10 shadow-sm space-y-6">
        <Link
          to="/blogs"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#174A78] hover:underline"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Blogs
        </Link>

        {blog.featured_image_url && (
          <img
            src={blog.featured_image_url}
            alt={blog.title}
            className="w-full max-h-[420px] object-contain bg-white p-2 rounded-xl border border-slate-200"
          />
        )}

        <div
          className="prose prose-slate max-w-none text-[#1C2635] leading-relaxed whitespace-pre-line"
          dangerouslySetInnerHTML={{ __html: blog.content_html || '' }}
        />
      </article>
    </div>
  );
}
