import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FileDown, BookOpen, HelpCircle, FileText, FolderOpen, ArrowRight, Loader2, ChevronDown } from 'lucide-react';
import { fetchPublicBrochures, fetchPublicBlogs, fetchPublicFaqs } from '../api/publicApi';
import Breadcrumbs from '../components/common/Breadcrumbs';
import Button from '../components/common/Button';

const DOC_TABS = [
  { id: 'all', label: 'All Documents' },
  { id: 'brochure', label: 'Product Brochures' },
  { id: 'technical_document', label: 'Technical Documents' },
  { id: 'catalogue', label: 'Catalogues' },
  { id: 'manual', label: 'Manuals' },
];

const DOC_BADGE_LABELS = {
  brochure: 'Product Brochure',
  technical_document: 'Technical Document',
  catalogue: 'Catalogue',
  manual: 'User Manual',
};

export default function ResourceCentrePage() {
  const [brochures, setBrochures] = useState([]);
  const [blogs, setBlogs] = useState([]);
  const [faqs, setFaqs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [docTab, setDocTab] = useState('all');
  const [openFaqId, setOpenFaqId] = useState(null);

  useEffect(() => {
    document.title = 'Resource Centre | Electro Flux Equipments Pvt. Ltd.';
    (async () => {
      try {
        const [bRes, blogRes, faqRes] = await Promise.all([
          fetchPublicBrochures(),
          fetchPublicBlogs({ limit: 4 }),
          fetchPublicFaqs(),
        ]);
        setBrochures(bRes?.data || []);
        setBlogs(blogRes?.data || []);
        setFaqs(faqRes?.data || []);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const filteredDocs =
    docTab === 'all' ? brochures : brochures.filter((b) => (b.doc_type || 'brochure') === docTab);

  return (
    <div className="bg-[#F4F6F9] min-h-screen pb-16">
      <div className="bg-[#101D35] text-white py-12">
        <div className="container-industrial">
          <Breadcrumbs items={[{ label: 'Resource Centre' }]} light />
          <div className="mt-4 max-w-3xl">
            <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#F28C28]">
              <FolderOpen className="w-4 h-4" /> Technical Library &amp; Downloads
            </span>
            <h1 className="text-3xl md:text-4xl font-bold mt-2">Resource Centre</h1>
            <p className="text-slate-300 mt-2 text-sm md:text-base">
              Access product brochures, technical documents, equipment catalogues, engineering articles, and frequently asked questions.
            </p>
          </div>
        </div>
      </div>

      <div className="container-industrial mt-8 space-y-12">
        {/* Section 1: Documents, Brochures & Catalogues */}
        <section className="space-y-5">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold text-[#101D35]">
                Product Brochures, Catalogues &amp; Technical Documents
              </h2>
              <p className="text-sm text-[#697586] mt-1">
                Filter documentation by type or request a direct PDF download.
              </p>
            </div>
            <Link to="/download-brochure">
              <Button>Request Full Catalogue</Button>
            </Link>
          </div>

          <div className="flex flex-wrap gap-2">
            {DOC_TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setDocTab(t.id)}
                className={`rounded-lg px-4 py-2 text-xs font-semibold transition ${
                  docTab === t.id
                    ? 'bg-[#101D35] text-white'
                    : 'bg-white border border-slate-200 text-[#1C2635] hover:bg-slate-50'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="bg-white rounded-xl border border-slate-200 p-10 flex items-center justify-center">
              <Loader2 className="w-5 h-5 animate-spin text-[#174A78] mr-2" />
              <span className="text-sm text-[#697586]">Loading documents...</span>
            </div>
          ) : filteredDocs.length === 0 ? (
            <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-sm text-[#697586]">
              No published documents in this category yet.{' '}
              <Link to="/download-brochure" className="text-[#174A78] font-semibold underline">
                Request the main product catalogue
              </Link>
              .
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {filteredDocs.map((doc) => (
                <div
                  key={doc.id}
                  className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm flex flex-col justify-between gap-4"
                >
                  <div>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-[#174A78]">
                      <FileText className="w-3.5 h-3.5" />
                      {DOC_BADGE_LABELS[doc.doc_type] || 'Brochure'}
                    </span>
                    <h3 className="text-base font-bold text-[#101D35] mt-2.5">{doc.title}</h3>
                  </div>
                  <Link
                    to={`/download-brochure?brochureId=${doc.id}`}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#F28C28] hover:underline"
                  >
                    <FileDown className="w-4 h-4" /> Download PDF
                  </Link>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Section 2: Technical Blogs */}
        <section className="space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-[#101D35]">Technical Blogs &amp; Guides</h2>
              <p className="text-sm text-[#697586] mt-1">
                Insights on magnetic separation, lifting safety, and equipment maintenance.
              </p>
            </div>
            <Link
              to="/blogs"
              className="inline-flex items-center gap-1 text-sm font-semibold text-[#174A78] hover:underline"
            >
              View All Blogs <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {blogs.length === 0 ? (
            <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-sm text-[#697586]">
              No technical articles published yet.
            </div>
          ) : (
            <div className="grid gap-5 md:grid-cols-2">
              {blogs.map((blog) => (
                <Link
                  key={blog.id}
                  to={`/blogs/${blog.slug}`}
                  className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm hover:border-[#174A78] transition flex flex-col justify-between"
                >
                  <div>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-[#F28C28]">
                      <BookOpen className="w-3.5 h-3.5" /> {blog.category}
                    </span>
                    <h3 className="text-lg font-bold text-[#101D35] mt-2">{blog.title}</h3>
                    {blog.excerpt && (
                      <p className="text-sm text-[#697586] mt-1.5 line-clamp-2">{blog.excerpt}</p>
                    )}
                  </div>
                  <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#174A78]">
                    Read Article <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* Section 3: Frequently Asked Questions */}
        <section className="space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-[#101D35]">Frequently Asked Questions</h2>
              <p className="text-sm text-[#697586] mt-1">
                Common questions about Electro Flux magnetic systems, repair, and ordering.
              </p>
            </div>
            <Link
              to="/faqs"
              className="inline-flex items-center gap-1 text-sm font-semibold text-[#174A78] hover:underline"
            >
              Full FAQ Page <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="space-y-3">
            {faqs.slice(0, 8).map((faq) => {
              const isOpen = openFaqId === faq.id;
              return (
                <div key={faq.id} className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                    className="w-full flex items-center justify-between gap-4 p-4 text-left font-semibold text-[#101D35] hover:bg-slate-50"
                  >
                    <span className="flex items-center gap-2 text-sm">
                      <HelpCircle className="w-4 h-4 text-[#F28C28] shrink-0" />
                      {faq.question}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-slate-400 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-4 pb-4 pt-1 text-sm text-[#697586] border-t border-slate-100">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
