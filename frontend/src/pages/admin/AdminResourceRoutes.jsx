import ResourceCrudPage from './ResourceCrudPage';
import {
  fetchAdminCategories,
  createAdminCategory,
  updateAdminCategory,
  deleteAdminCategory,
  fetchAdminIndustries,
  createAdminIndustry,
  updateAdminIndustry,
  deleteAdminIndustry,
  fetchAdminServices,
  createAdminService,
  updateAdminService,
  deleteAdminService,
  fetchAdminClients,
  createAdminClient,
  updateAdminClient,
  deleteAdminClient,
  fetchAdminTestimonials,
  createAdminTestimonial,
  updateAdminTestimonial,
  deleteAdminTestimonial,
  fetchAdminBlogs,
  createAdminBlog,
  updateAdminBlog,
  deleteAdminBlog,
  fetchAdminCareers,
  createAdminCareer,
  updateAdminCareer,
  deleteAdminCareer,
  fetchAdminBrochures,
  createAdminBrochure,
  updateAdminBrochure,
  deleteAdminBrochure,
  fetchAdminGallery,
  createAdminGalleryImage,
  deleteAdminGalleryImage,
  fetchAdminFaqs,
  createAdminFaq,
  updateAdminFaq,
  deleteAdminFaq,
} from '../../api/adminApi';

const statusBadge = (active) => (
  <span
    className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
      active ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'
    }`}
  >
    {active ? 'Published' : 'Draft'}
  </span>
);

export function CategoriesManagerPage() {
  return (
    <ResourceCrudPage
      title="Product Categories"
      subtitle="Manage the six core industrial magnetic equipment categories."
      singularLabel="Category"
      fetchList={fetchAdminCategories}
      createItem={createAdminCategory}
      updateItem={updateAdminCategory}
      deleteItem={deleteAdminCategory}
      columns={[
        { key: 'name', label: 'Name', render: (r) => <span className="font-semibold text-[#101D35]">{r.name}</span> },
        { key: 'slug', label: 'Slug' },
        { key: 'display_order', label: 'Order' },
        { key: 'is_active', label: 'Status', render: (r) => statusBadge(r.is_active) },
      ]}
      fields={[
        { name: 'name', label: 'Category Name', required: true },
        { name: 'slug', label: 'URL Slug', placeholder: 'auto-generated-if-empty' },
        { name: 'description', label: 'Description', type: 'textarea' },
        { name: 'image_url', label: 'Category Image', type: 'upload' },
        { name: 'display_order', label: 'Display Order', type: 'number', defaultValue: 0 },
        { name: 'is_active', label: 'Published', type: 'checkbox', defaultValue: true },
      ]}
    />
  );
}

export function IndustriesManagerPage() {
  return (
    <ResourceCrudPage
      title="Industries Served"
      subtitle="Manage industry solutions, requirements, and overview content."
      singularLabel="Industry"
      fetchList={fetchAdminIndustries}
      createItem={createAdminIndustry}
      updateItem={updateAdminIndustry}
      deleteItem={deleteAdminIndustry}
      columns={[
        { key: 'name', label: 'Industry Name', render: (r) => <span className="font-semibold text-[#101D35]">{r.name}</span> },
        { key: 'slug', label: 'Slug' },
        { key: 'display_order', label: 'Order' },
        { key: 'is_active', label: 'Status', render: (r) => statusBadge(r.is_active) },
      ]}
      fields={[
        { name: 'name', label: 'Industry Name', required: true },
        { name: 'slug', label: 'URL Slug' },
        { name: 'short_description', label: 'Short Description', type: 'textarea', rows: 2 },
        { name: 'overview', label: 'Industry Overview', type: 'textarea', rows: 4 },
        { name: 'requirements', label: 'Common Requirements (one per line)', type: 'json', rows: 3 },
        { name: 'applications', label: 'Equipment Applications (one per line)', type: 'json', rows: 3 },
        { name: 'image_url', label: 'Supporting Image', type: 'upload' },
        { name: 'display_order', label: 'Display Order', type: 'number', defaultValue: 0 },
        { name: 'is_active', label: 'Published', type: 'checkbox', defaultValue: true },
      ]}
    />
  );
}

export function ServicesManagerPage() {
  return (
    <ResourceCrudPage
      title="Repair & Maintenance Services"
      subtitle="Manage electromagnet repair, coil rewinding, and on-site maintenance services."
      singularLabel="Service"
      fetchList={fetchAdminServices}
      createItem={createAdminService}
      updateItem={updateAdminService}
      deleteItem={deleteAdminService}
      columns={[
        { key: 'name', label: 'Service Name', render: (r) => <span className="font-semibold text-[#101D35]">{r.name}</span> },
        { key: 'slug', label: 'Slug' },
        { key: 'display_order', label: 'Order' },
        { key: 'is_active', label: 'Status', render: (r) => statusBadge(r.is_active) },
      ]}
      fields={[
        { name: 'name', label: 'Service Name', required: true },
        { name: 'slug', label: 'URL Slug' },
        { name: 'short_description', label: 'Short Description', type: 'textarea', rows: 2 },
        { name: 'overview', label: 'Service Overview', type: 'textarea', rows: 3 },
        { name: 'problem_identification', label: 'Problem Identification', type: 'textarea', rows: 2 },
        { name: 'workflow', label: 'Service Workflow (one step per line)', type: 'json', rows: 3 },
        { name: 'benefits', label: 'Key Benefits (one per line)', type: 'json', rows: 3 },
        { name: 'image_url', label: 'Service Image', type: 'upload' },
        { name: 'display_order', label: 'Display Order', type: 'number', defaultValue: 0 },
        { name: 'is_active', label: 'Published', type: 'checkbox', defaultValue: true },
      ]}
    />
  );
}

export function ClientsManagerPage() {
  return (
    <ResourceCrudPage
      title="Clients"
      subtitle="Manage verified industrial client logos and references."
      singularLabel="Client"
      fetchList={fetchAdminClients}
      createItem={createAdminClient}
      updateItem={updateAdminClient}
      deleteItem={deleteAdminClient}
      columns={[
        {
          key: 'logo_url',
          label: 'Logo',
          render: (r) =>
            r.logo_url ? (
              <img src={r.logo_url} alt={r.company_name} className="h-8 w-16 object-contain" />
            ) : (
              '—'
            ),
        },
        { key: 'company_name', label: 'Company Name', render: (r) => <span className="font-semibold text-[#101D35]">{r.company_name}</span> },
        { key: 'show_on_home', label: 'On Home', render: (r) => (r.show_on_home ? 'Yes' : 'No') },
        { key: 'display_order', label: 'Order' },
        { key: 'is_active', label: 'Status', render: (r) => statusBadge(r.is_active) },
      ]}
      fields={[
        { name: 'company_name', label: 'Company Name', required: true },
        { name: 'logo_url', label: 'Client Logo', type: 'upload', accept: 'image/*', required: true },
        { name: 'show_on_home', label: 'Show on Homepage', type: 'checkbox', defaultValue: true },
        {
          name: 'display_order',
          label: 'Display Order',
          type: 'number',
          defaultValue: 0,
          helpText: 'Controls the sorting sequence on the website (smaller numbers appear first, e.g. 1 before 2).',
        },
        { name: 'is_active', label: 'Published', type: 'checkbox', defaultValue: true },
      ]}
    />
  );
}

export function TestimonialsManagerPage() {
  return (
    <ResourceCrudPage
      title="Testimonials"
      subtitle="Manage verified customer feedback displayed on the website."
      singularLabel="Testimonial"
      fetchList={fetchAdminTestimonials}
      createItem={createAdminTestimonial}
      updateItem={updateAdminTestimonial}
      deleteItem={deleteAdminTestimonial}
      columns={[
        { key: 'client_name', label: 'Client / Person', render: (r) => <span className="font-semibold text-[#101D35]">{r.client_name}</span> },
        { key: 'company_name', label: 'Company' },
        { key: 'is_featured', label: 'Featured', render: (r) => (r.is_featured ? 'Yes' : 'No') },
        { key: 'is_active', label: 'Status', render: (r) => statusBadge(r.is_active) },
      ]}
      fields={[
        { name: 'client_name', label: 'Client Name', required: true },
        { name: 'designation', label: 'Designation' },
        { name: 'company_name', label: 'Company Name' },
        { name: 'quote', label: 'Verified Quote', type: 'textarea', required: true, rows: 4 },
        { name: 'is_featured', label: 'Featured on Homepage', type: 'checkbox', defaultValue: true },
        { name: 'is_active', label: 'Published', type: 'checkbox', defaultValue: true },
      ]}
    />
  );
}

export function BlogsManagerPage() {
  return (
    <ResourceCrudPage
      title="Blogs & Technical Articles"
      subtitle="Publish technical insights, maintenance guides, and SEO metadata."
      singularLabel="Blog Post"
      fetchList={fetchAdminBlogs}
      createItem={createAdminBlog}
      updateItem={updateAdminBlog}
      deleteItem={deleteAdminBlog}
      columns={[
        { key: 'title', label: 'Title', render: (r) => <span className="font-semibold text-[#101D35]">{r.title}</span> },
        { key: 'category', label: 'Category' },
        { key: 'slug', label: 'Slug' },
        { key: 'status', label: 'Status', render: (r) => statusBadge(r.status === 'published') },
      ]}
      fields={[
        { name: 'title', label: 'Article Title', required: true },
        { name: 'slug', label: 'URL Slug', required: true },
        { name: 'category', label: 'Category', defaultValue: 'Technical Guides' },
        { name: 'excerpt', label: 'Short Excerpt', type: 'textarea', rows: 2 },
        { name: 'content_html', label: 'Full Content (HTML / Text)', type: 'textarea', rows: 6, required: true },
        { name: 'featured_image_url', label: 'Featured Image', type: 'upload', accept: 'image/*' },
        { name: 'meta_title', label: 'SEO Meta Title' },
        { name: 'meta_description', label: 'SEO Meta Description', type: 'textarea', rows: 2 },
        {
          name: 'status',
          label: 'Publishing Status',
          type: 'select',
          defaultValue: 'published',
          options: [
            { value: 'published', label: 'Published' },
            { value: 'draft', label: 'Draft' },
          ],
        },
      ]}
    />
  );
}

export function CareersManagerPage() {
  return (
    <ResourceCrudPage
      title="Careers & Job Openings"
      subtitle="Publish open roles for engineering, manufacturing, and field service."
      singularLabel="Job Opening"
      fetchList={fetchAdminCareers}
      createItem={createAdminCareer}
      updateItem={updateAdminCareer}
      deleteItem={deleteAdminCareer}
      columns={[
        { key: 'title', label: 'Role Title', render: (r) => <span className="font-semibold text-[#101D35]">{r.title}</span> },
        { key: 'department', label: 'Department' },
        { key: 'location', label: 'Location' },
        { key: 'employment_type', label: 'Type' },
        { key: 'is_active', label: 'Status', render: (r) => statusBadge(r.is_active) },
      ]}
      fields={[
        { name: 'title', label: 'Job Title', required: true },
        { name: 'department', label: 'Department' },
        { name: 'location', label: 'Location', defaultValue: 'Chennai, Tamil Nadu' },
        {
          name: 'employment_type',
          label: 'Employment Type',
          type: 'select',
          defaultValue: 'Full-Time',
          options: [
            { value: 'Full-Time', label: 'Full-Time' },
            { value: 'Part-Time', label: 'Part-Time' },
            { value: 'Contract', label: 'Contract' },
            { value: 'Internship', label: 'Internship' },
          ],
        },
        { name: 'description', label: 'Role Description', type: 'textarea', rows: 5, required: true },
        { name: 'is_active', label: 'Active / Accepting Applications', type: 'checkbox', defaultValue: true },
      ]}
    />
  );
}

export function BrochuresManagerPage() {
  return (
    <ResourceCrudPage
      title="Product Documentation & Brochures"
      subtitle="Upload and manage product manuals, brochures, catalogues, and technical documents."
      singularLabel="Document"
      fetchList={fetchAdminBrochures}
      createItem={createAdminBrochure}
      updateItem={updateAdminBrochure}
      deleteItem={deleteAdminBrochure}
      columns={[
        { key: 'title', label: 'Title', render: (r) => <span className="font-semibold text-[#101D35]">{r.title}</span> },
        { key: 'doc_type', label: 'Type', render: (r) => <span className="capitalize">{(r.doc_type || 'brochure').replace('_', ' ')}</span> },
        {
          key: 'file_url',
          label: 'PDF File',
          render: (r) =>
            r.file_url ? (
              <a href={r.file_url} target="_blank" rel="noreferrer" className="text-[#174A78] underline">
                Open PDF
              </a>
            ) : (
              '—'
            ),
        },
        { key: 'is_active', label: 'Status', render: (r) => statusBadge(r.is_active) },
      ]}
      fields={[
        { name: 'title', label: 'Document Title', required: true },
        {
          name: 'doc_type',
          label: 'Document Type',
          type: 'select',
          defaultValue: 'brochure',
          options: [
            { value: 'brochure', label: 'Product Brochure' },
            { value: 'manual', label: 'Equipment Manual' },
            { value: 'technical_document', label: 'Technical Document' },
            { value: 'catalogue', label: 'Catalogue' },
          ],
        },
        { name: 'file_url', label: 'PDF File', type: 'upload', accept: '.pdf,application/pdf', required: true },
        { name: 'product_id', label: 'Linked Product ID (optional)', type: 'number' },
        { name: 'is_active', label: 'Published', type: 'checkbox', defaultValue: true },
      ]}
    />
  );
}

export function GalleryManagerPage() {
  return (
    <ResourceCrudPage
      title="Manufacturing & Project Gallery"
      subtitle="Upload installations, product photographs, and manufacturing images."
      singularLabel="Gallery Image"
      fetchList={fetchAdminGallery}
      createItem={createAdminGalleryImage}
      deleteItem={deleteAdminGalleryImage}
      allowEdit={false}
      columns={[
        {
          key: 'image_url',
          label: 'Preview',
          render: (r) =>
            r.image_url ? (
              <img src={r.image_url} alt={r.alt_text || r.title || 'Gallery'} className="h-12 w-16 rounded object-contain bg-white" />
            ) : (
              '—'
            ),
        },
        { key: 'title', label: 'Title', render: (r) => <span className="font-semibold text-[#101D35]">{r.title}</span> },
        { key: 'category', label: 'Category' },
        { key: 'is_active', label: 'Status', render: (r) => statusBadge(r.is_active) },
      ]}
      fields={[
        { name: 'title', label: 'Image Title', required: true },
        {
          name: 'category',
          label: 'Category',
          type: 'select',
          defaultValue: 'manufacturing',
          options: [
            { value: 'installations', label: 'Installations' },
            { value: 'products', label: 'Products' },
            { value: 'manufacturing', label: 'Manufacturing' },
          ],
        },
        { name: 'image_url', label: 'Image File', type: 'upload', accept: 'image/*', required: true },
        { name: 'alt_text', label: 'Alt Text / Description' },
        { name: 'display_order', label: 'Display Order', type: 'number', defaultValue: 0 },
        { name: 'is_active', label: 'Published', type: 'checkbox', defaultValue: true },
      ]}
    />
  );
}

export function FaqsManagerPage() {
  return (
    <ResourceCrudPage
      title="FAQs"
      subtitle="Manage frequently asked questions displayed on the homepage and FAQ page."
      singularLabel="FAQ"
      fetchList={fetchAdminFaqs}
      createItem={createAdminFaq}
      updateItem={updateAdminFaq}
      deleteItem={deleteAdminFaq}
      columns={[
        { key: 'question', label: 'Question', render: (r) => <span className="font-semibold text-[#101D35]">{r.question}</span> },
        { key: 'category', label: 'Category' },
        { key: 'display_order', label: 'Order' },
        { key: 'is_active', label: 'Status', render: (r) => statusBadge(r.is_active) },
      ]}
      fields={[
        { name: 'question', label: 'Question', required: true },
        { name: 'answer', label: 'Answer', type: 'textarea', rows: 4, required: true },
        { name: 'category', label: 'Category', defaultValue: 'General' },
        { name: 'display_order', label: 'Display Order', type: 'number', defaultValue: 0 },
        { name: 'is_active', label: 'Published', type: 'checkbox', defaultValue: true },
      ]}
    />
  );
}
