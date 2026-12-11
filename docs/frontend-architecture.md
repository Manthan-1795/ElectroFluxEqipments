# Frontend & Admin Dashboard Architecture — Electro Flux Equipments Pvt. Ltd.

> **Stack:** React.js + Vite + JavaScript + Tailwind CSS + React Router DOM + Framer Motion + Lucide React + Axios

---

## 1. Public Website Page Hierarchy (React Router DOM)

All existing 49 pages and 107 blog posts from `https://electrofluxpvtltd.com/` are mapped to clean, SEO-preserving routes inside `PublicLayout`:

```text
/                                                        -> HomePage
├── /our-story                                           -> OurStoryPage
├── /equipments                                          -> EquipmentsPage (all 6 categories & 23 products)
│   ├── /equipments/:categorySlug                        -> CategoryPage (all 6 categories supported uniformly)
│   ├── /equipments/:categorySlug/:productSlug           -> ProductDetailPage (canonical nested product route)
│   └── /equipments/:productSlug                         -> ProductDetailPage (supports flat legacy URLs like /equipments/plate-magnet)
├── /industries                                          -> IndustriesIndexPage (new — resolves existing 404)
│   └── /industry/:slug                                  -> IndustryDetailPage (all 11 industry pages)
├── /services                                            -> ServicesPage (workflows, scope, guarantees)
├── /service-and-repair-work                             -> ServiceRepairWorkPage (technical intake form + 3 photo uploads)
├── /clients                                             -> ClientsPage (34+ client logos + sector filter)
├── /careers                                             -> CareersPage (culture + openings + application form)
├── /blogs                                               -> BlogsPage (107+ posts, category filter, search, pagination)
│   └── /blogs/:slug                                     -> BlogDetailPage
├── /faqs                                                -> FaqsPage (new — aggregated general, product, industry, service FAQs)
├── /download-brochure                                   -> DownloadBrochurePage (lead-gated full catalogue download)
├── /contact-us                                          -> ContactUsPage (offices, staff directory, map, contact form)
├── /thank-you                                           -> ThankYouPage
├── /:legacyBlogSlug                                     -> LegacyBlogRedirect (checks if slug matches a 2025 root-level blog post and redirects/renders)
└── *                                                    -> NotFoundPage (404)
```

### URL Preservation & Redirect Strategy
- Flat legacy product URLs (`/equipments/excavator-electromagnet`, `/equipments/vibrating-feeder`, etc.) and nested category product URLs (`/equipments/lifting-electromagnets/circular-lifting-electro-magnet`) both resolve cleanly to `ProductDetailPage`.
- `/equipments/cross-inline-belt-separator` resolves or redirects cleanly to `/equipments/conveyor-magnets/electro-magnetic-separator` (or renders if kept distinct).
- Older blogs (`/blogs/:slug`) and newer root-level blogs (`/:slug`) both work seamlessly without breaking existing search rankings.

---

## 2. Reusable React Component Architecture

### 2.1 Layout & Navigation (`src/layouts/PublicLayout.jsx`)
- **`Navbar` & `MegaMenu`:** Desktop sticky header with `Equipments` mega-menu (6 categories + 22+ products), `Industries` clickable dropdown (`/industries` + 11 sectors), `Our Story`, `Services`, `Clients`, `Careers`, `Blogs`, `Contact Us`, and quick-contact trigger.
- **`MobileDrawer`:** Accessible slide-over navigation for mobile/tablet with expandable category accordions.
- **`Footer`:** Corporate office & factory quick-view, phone/email links, quick links, equipment categories, industries, and social links (LinkedIn, Instagram, YouTube, WhatsApp).
- **`FloatingActionBar`:** Sticky WhatsApp widget + quick "Request Quote" / "Equipments" mobile bar.

### 2.2 Global Single-Modal Enquiry & Brochure System (`ModalContext.jsx` + `EnquiryModal.jsx`)
Replaces the **26 duplicate Contact Form 7 popups** embedded on every page of the legacy WordPress site:
- Any `"Enquire Now"` or `"Download Brochure"` button on any page calls `openModal({ mode: 'quote' | 'brochure', productId, productName, categoryName, brochureUrl })`.
- `EnquiryModal` renders a single animated Framer Motion dialog, pre-filled with the selected product/model context.
- On `'brochure'` submission, `POST /api/v1/submissions/brochure` logs the lead and immediately triggers/displays the verified PDF download link.

### 2.3 Domain-Specific Reusable Components
- **`HeroSection`:** Animated headline, CTA buttons, industrial background/visuals (Framer Motion).
- **`CategoryCard` & `ProductCard`:** Consistent cards with Lucide icons, lazy-loaded WebP images, `"Know More"`, and `"Enquire Now"` triggers.
- **`SpecTable`:** Dynamically renders model specification tables from `product_specifications` (`series_group`, `model_name`, `spec_attributes_json`), supporting multi-series tabs (e.g., Vibrating Motor `900 / 1440 / 2880 RPM`) and per-row `"Enquire"` buttons that pre-fill the model name.
- **`VideoDemoModal`:** Lazy YouTube facade (loads iframe only on user click to protect Core Web Vitals).
- **`FaqAccordion`:** Reusable animated accordion used on Home, Category, Product, Industry, and `/faqs` pages.
- **`ClientsStrip` & `TestimonialsSlider`:** Reusable social-proof blocks.
- **`Breadcrumbs` & `useDocumentTitle`:** Dynamic breadcrumb trail and per-route `<title>` / `<meta name="description">` updates.

---

## 3. Admin Dashboard Hierarchy (`/admin`)

Protected by `ProtectedRoute` (`AuthContext`), which verifies the JWT via `/api/v1/auth/me` and enforces role-based visibility and route access.

```text
/admin/login                                             -> AdminLoginPage (Public)
/admin                                                   -> AdminLayout (JWT Protected)
├── /admin                                               -> DashboardOverview (KPIs, recent leads, quick actions)
├── /admin/products                                      -> ProductsManager (CRUD, rich overview, features/apps, spec rows, images, PDF upload)
├── /admin/categories                                    -> CategoriesManager (CRUD, display order)
├── /admin/industries                                    -> IndustriesManager (CRUD, recommended products mapping)
├── /admin/services                                      -> ServicesManager (CRUD repair workflows & scope)
├── /admin/enquiries                                     -> EnquiriesManager (Filter by type/status, assign sales engineer, notes)
├── /admin/service-requests                              -> ServiceRequestsManager (Inspect magnet specs + 3 uploaded photos, update repair status)
├── /admin/blogs                                         -> BlogsManager (Create/edit/publish posts, categories, Cloudinary cover)
├── /admin/faqs                                          -> FaqsManager (CRUD general/product/industry FAQs)
├── /admin/clients                                       -> ClientsManager (Logo upload, home strip toggle, order)
├── /admin/testimonials                                  -> TestimonialsManager (CRUD customer quotes)
├── /admin/careers                                       -> CareersManager (Job openings CRUD + view/status applications & resumes)
├── /admin/users                                         -> UsersManager (super_admin only — create staff, assign roles)
└── /admin/settings                                      -> SettingsManager (super_admin only — addresses, phones, emails, social links, full catalogue PDF)
```

### Role-Based UI Access Matrix

| Admin Section | `super_admin` | `content_editor` | `sales_engineer` |
|---|---|---|---|
| Dashboard Overview | Full | Content stats | Lead stats |
| Products, Categories, Industries, Services | Full CRUD | Create / Edit | Read-only / Hidden |
| Blogs, FAQs, Clients, Testimonials | Full CRUD | Create / Edit | Hidden |
| Enquiries & Brochure Leads | Full CRUD | Hidden | View / Update Status & Notes |
| Service & Repair Requests | Full CRUD | Hidden | View / Update Status & Notes |
| Careers (Openings & Applications) | Full CRUD | Openings CRUD | View Applications |
| Users & Site Settings | Full CRUD | Hidden | Hidden |

---

## 4. API Client & State Management (`src/api/axiosClient.js`)

- Single `axios.create({ baseURL: import.meta.env.VITE_API_BASE_URL })` instance.
- **Request Interceptor:** Automatically attaches `Authorization: Bearer <token>` from `localStorage` when present.
- **Response Interceptor:** Normalizes backend `{ success, message, errors }` errors; on `401 Unauthorized` (expired/invalid admin token), clears auth state and redirects to `/admin/login`.
- **No unnecessary global state library:** React Context (`AuthContext`, `ModalContext`) + custom `useFetch` hook handle all client state cleanly.
