# System Architecture Overview — Electro Flux Equipments Pvt. Ltd.

> **Scope:** Technical architecture for rebuilding `https://electrofluxpvtltd.com/` as a decoupled full-stack web application.  
> **Database Rule:** **MySQL only** (via `mysql2` + Sequelize ORM). No MongoDB, Firebase, or Supabase.

---

## 1. High-Level Architecture

```mermaid
flowchart LR
    User["Public Visitor / B2B Buyer"] -->|"HTTPS"| FE["React + Vite SPA (Tailwind, Framer Motion)"]
    Admin["Company Admin / Sales / Editor"] -->|"HTTPS + JWT"| FE
    FE -->|"REST JSON / Multipart (Axios)"| API["Express.js API Server (MVC + Services)"]
    API -->|"Helmet + Rate Limit + CORS"| MW["Middleware Layer (Auth, RBAC, Upload, Error)"]
    MW --> CTRL["Controllers & Services"]
    CTRL -->|"Sequelize ORM (mysql2)"| DB[("MySQL 8.0 Database")]
    CTRL -->|"Multer + Cloudinary SDK"| CLD["Cloudinary (Images, Resumes, Brochures)"]
    CTRL -->|"Nodemailer (SMTP)"| SMTP["Email Notifications (Sales / HR / Service)"]
```

### Technology Stack Summary

| Layer | Technologies |
|---|---|
| **Frontend** | React.js, Vite, JavaScript (ES6+), Tailwind CSS, React Router DOM, Framer Motion, Lucide React, Axios |
| **Backend** | Node.js, Express.js (REST APIs, MVC + Service Layer) |
| **Database** | MySQL 8.0+, Sequelize ORM, `mysql2` |
| **Media & Uploads** | Multer (in-memory upload handling) + Cloudinary (image optimization, brochure PDFs, service/resume attachments) |
| **Auth & Security** | JWT (`jsonwebtoken`), `bcrypt`, `helmet`, `express-rate-limit`, `cors`, `dotenv` |
| **Notifications** | Nodemailer (SMTP notifications for enquiries, service requests, brochure downloads, and career applications) |

---

## 2. Complete Folder Structure

```text
electro-flux-web/
├── docs/                                # Research & Architecture Documentation
│   ├── company-profile.md
│   ├── product-catalogue.md
│   ├── industries.md
│   ├── services.md
│   ├── website-content-inventory.md
│   ├── website-improvement-plan.md
│   ├── missing-information.md
│   ├── architecture-overview.md
│   ├── database-schema.md
│   ├── api-specification.md
│   └── frontend-architecture.md
│
├── backend/                             # Express.js + Sequelize + MySQL API
│   ├── .env.example
│   ├── package.json
│   ├── server.js                        # App bootstrap, DB connection check, HTTP listen
│   ├── src/
│   │   ├── app.js                       # Express app config (helmet, cors, rate-limit, routes, errorHandler)
│   │   ├── config/
│   │   │   ├── env.js                   # Validated environment variables
│   │   │   ├── database.js              # Sequelize instance & mysql2 pool config
│   │   │   ├── cloudinary.js            # Cloudinary v2 SDK config
│   │   │   └── mailer.js                # Nodemailer transporter config
│   │   ├── models/
│   │   │   ├── index.js                 # Loads models & initializes Sequelize associations
│   │   │   ├── User.js                  # Admin users & roles
│   │   │   ├── Category.js              # 6 Equipment categories
│   │   │   ├── Product.js               # 23+ Products
│   │   │   ├── ProductSpecification.js  # Model-level spec rows (EF CLM, EF SEM, EF VM, etc.)
│   │   │   ├── ProductImage.js          # Product gallery & application photos
│   │   │   ├── Industry.js              # 11+ Industries served
│   │   │   ├── IndustryProduct.js       # Join table: recommended products per industry
│   │   │   ├── ServiceType.js           # Repair/rewinding service types & workflows
│   │   │   ├── Client.js                # Client logos & metadata
│   │   │   ├── Testimonial.js           # Customer testimonials (admin-managed)
│   │   │   ├── Faq.js                   # Categorized FAQs (general, product, industry, service)
│   │   │   ├── BlogCategory.js          # Blog categories (replacing "Uncategorized")
│   │   │   ├── BlogPost.js              # 107+ Blog articles
│   │   │   ├── Enquiry.js               # Product/general enquiries & brochure lead captures
│   │   │   ├── ServiceRequest.js        # /service-and-repair-work/ technical requests
│   │   │   ├── CareerOpening.js         # Job openings (optional/expandable)
│   │   │   ├── CareerApplication.js     # Job applications + resume URL
│   │   │   └── SiteSetting.js           # Corporate/Factory addresses, phones, emails, social URLs
│   │   ├── controllers/
│   │   │   ├── authController.js
│   │   │   ├── userController.js
│   │   │   ├── categoryController.js
│   │   │   ├── productController.js
│   │   │   ├── industryController.js
│   │   │   ├── serviceController.js
│   │   │   ├── clientController.js
│   │   │   ├── testimonialController.js
│   │   │   ├── faqController.js
│   │   │   ├── blogController.js
│   │   │   ├── enquiryController.js
│   │   │   ├── serviceRequestController.js
│   │   │   ├── careerController.js
│   │   │   ├── brochureController.js
│   │   │   ├── settingController.js
│   │   │   └── uploadController.js
│   │   ├── services/
│   │   │   ├── authService.js           # Password verify, JWT issue/verify
│   │   │   ├── cloudinaryService.js     # Upload/delete buffers (images, PDFs, docs)
│   │   │   ├── emailService.js          # Transactional HTML email templates (Nodemailer)
│   │   │   ├── productService.js        # Product queries, spec matrix, filtering
│   │   │   └── dashboardService.js      # Admin analytics & lead counts
│   │   ├── middlewares/
│   │   │   ├── authMiddleware.js        # JWT bearer token verification -> req.user
│   │   │   ├── roleMiddleware.js        # authorizeRoles(...allowedRoles)
│   │   │   ├── uploadMiddleware.js      # Multer memoryStorage + MIME/size filters
│   │   │   ├── rateLimitMiddleware.js   # Public API, Auth, and Form submission limiters
│   │   │   ├── validateMiddleware.js    # Reusable request body/param validation
│   │   │   └── errorMiddleware.js       # Centralized 404 & global errorHandler
│   │   ├── routes/
│   │   │   ├── index.js                 # Mounts /api/v1/* sub-routers
│   │   │   ├── authRoutes.js
│   │   │   ├── publicRoutes.js          # Read-only public catalogue, industries, blogs, FAQs, settings
│   │   │   ├── submissionRoutes.js      # Public POST forms (enquiry, brochure, service-request, career)
│   │   │   └── adminRoutes.js           # Protected CRUD & lead management routes
│   │   ├── utils/
│   │   │   ├── AppError.js              # Custom operational error class
│   │   │   ├── asyncHandler.js          # Eliminates repetitive try/catch in controllers
│   │   │   ├── apiResponse.js           # Standardized { success, message, data, meta } helper
│   │   │   └── slugify.js               # URL slug generator
│   │   ├── migrations/                  # Sequelize CLI migrations
│   │   └── seeders/                     # Initial seed data from docs/ (categories, products, industries, etc.)
│
└── frontend/                            # React + Vite + Tailwind CSS SPA
    ├── .env.example
    ├── index.html
    ├── package.json
    ├── vite.config.js
    ├── tailwind.config.js
    └── src/
        ├── main.jsx
        ├── App.jsx                      # Router + ModalProvider + AuthProvider
        ├── api/
        │   ├── axiosClient.js           # Axios instance with baseURL & JWT interceptor
        │   ├── publicApi.js             # Public GET/POST API wrappers
        │   └── adminApi.js              # Protected Admin API wrappers
        ├── context/
        │   ├── AuthContext.jsx          # Admin JWT state, login, logout, role helpers
        │   └── ModalContext.jsx         # Single global Enquiry / Brochure modal state
        ├── hooks/
        │   ├── useFetch.js
        │   ├── useDocumentTitle.js      # Dynamic SEO title & meta description per route
        │   └── useDebounce.js
        ├── layouts/
        │   ├── PublicLayout.jsx         # Header (mega-menu), Footer, Sticky Bar, EnquiryModal
        │   └── AdminLayout.jsx          # Sidebar, Topbar, Role-guarded outlet
        ├── components/
        │   ├── common/                  # Button, Card, Badge, Loader, Pagination, Breadcrumbs, EmptyState
        │   ├── navigation/              # Navbar, MegaMenu, MobileDrawer, Footer
        │   ├── forms/                   # EnquiryModal, ServiceRepairForm, CareerForm, ContactForm
        │   ├── products/                # CategoryCard, ProductCard, SpecTable, VideoDemoModal, BrochureButton
        │   ├── industries/              # IndustryCard, RecommendedEquipmentGrid
        │   ├── home/                    # HeroSection, WhyChooseUs, ClientsStrip, TestimonialsSlider, FaqAccordion
        │   └── admin/                   # DataTable, StatusBadge, ImageUploader, SpecRowEditor, ConfirmDialog
        ├── pages/
        │   ├── public/                  # Home, OurStory, Equipments, CategoryPage, ProductDetail, Industries, IndustryDetail, Services, ServiceRepairWork, Clients, Careers, Blogs, BlogDetail, Faqs, DownloadBrochure, ContactUs, ThankYou, NotFound
        │   └── admin/                   # AdminLogin, Dashboard, ProductsManager, CategoriesManager, IndustriesManager, EnquiriesManager, ServiceRequestsManager, BlogsManager, ClientsManager, TestimonialsManager, FaqsManager, CareersManager, UsersManager, SettingsManager
        └── utils/
            ├── formatters.js
            └── constants.js
```

---

## 3. Backend MVC, Middleware & Centralized Error Handling

### MVC + Service Layer Separation
- **Routes (`src/routes/`):** Map HTTP methods and URLs to middleware chains and controller functions.
- **Middlewares (`src/middlewares/`):** Handle cross-cutting concerns (`authMiddleware`, `roleMiddleware`, `uploadMiddleware`, `rateLimitMiddleware`, `validateMiddleware`).
- **Controllers (`src/controllers/`):** Parse `req.params`/`req.query`/`req.body`, invoke Services or Models, and return standardized JSON via `apiResponse.js`. Wrapped in `asyncHandler` so any thrown error automatically forwards to `errorMiddleware`.
- **Services (`src/services/`):** Encapsulate multi-step business logic (e.g., uploading 3 magnet inspection photos to Cloudinary + saving a `ServiceRequest` row + sending an email alert via Nodemailer).
- **Models (`src/models/`):** Sequelize schemas, validations, hooks, and relational associations.

### Centralized Error Handling (`errorMiddleware.js` + `AppError.js`)
All errors flow into a single Express error-handling middleware `(err, req, res, next)`:
- **`AppError`:** Operational errors (400 Bad Request, 401 Unauthorized, 403 Forbidden, 404 Not Found, 409 Conflict) carry `statusCode`, `message`, and `isOperational = true`.
- **Sequelize Errors:** `SequelizeValidationError` and `SequelizeUniqueConstraintError` are normalized into `400` / `409` JSON responses with field-level details.
- **Multer Errors:** `LIMIT_FILE_SIZE` and invalid MIME type errors are normalized into `400` responses.
- **JWT Errors:** `JsonWebTokenError` and `TokenExpiredError` return `401`.
- **Production vs. Development:** Stack traces are included only when `NODE_ENV=development`.

---

## 4. Security, Authentication & Role-Based Authorization

1. **HTTP Hardening:** `helmet()` sets security headers; `cors()` restricts origins to `FRONTEND_URL`.
2. **Rate Limiting (`express-rate-limit`):**
   - General API: 200 requests / 15 min per IP.
   - Auth (`/api/v1/auth/login`): 10 requests / 15 min per IP.
   - Public Form Submissions (`/api/v1/submissions/*`): 15 requests / 15 min per IP.
3. **Admin Authentication:**
   - Passwords hashed with `bcrypt` (12 salt rounds).
   - Login issues a signed **JWT** (`Authorization: Bearer <token>`) containing `{ id, email, role }`.
   - Passwords are never returned in API responses (`defaultScope` excludes `password_hash`).
4. **Role-Based Authorization (RBAC):**
   - `super_admin`: Full access, including `UsersManager`, `SettingsManager`, and destructive deletes.
   - `content_editor`: Manage Products, Categories, Specs, Industries, Services, Blogs, FAQs, Clients, Testimonials.
   - `sales_engineer`: View and update status/notes on Enquiries, Brochure Leads, Service & Repair Requests, and Career Applications.

---

## 5. File Upload & Email Pipelines

- **Cloudinary + Multer:**
  - `uploadMiddleware` uses `multer.memoryStorage()` with strict MIME allowlists:
    - Product/Client/Repair images: `image/jpeg`, `image/png`, `image/webp` (max 5 MB per file).
    - Brochures: `application/pdf` (max 15 MB).
    - Career Resumes: `.pdf`, `.doc`, `.docx` (max 5 MB).
  - `cloudinaryService` streams buffers to organized folders: `electroflux/products/`, `electroflux/brochures/`, `electroflux/repairs/`, `electroflux/resumes/`, `electroflux/clients/`, `electroflux/blogs/`.
- **Nodemailer:**
  - On every Enquiry, Brochure Download, Service & Repair Request, or Career Application, `emailService` sends a formatted notification email to the configured internal team address (`SALES_EMAIL` / `SERVICE_EMAIL` / `HR_EMAIL`) and optionally a confirmation email to the submitter.

---

## 6. Environment Variable Documentation

### `backend/.env.example`
```env
NODE_ENV=development
PORT=5000
FRONTEND_URL=http://localhost:5173

# MySQL Database
DB_HOST=localhost
DB_PORT=3306
DB_NAME=electroflux_db
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_POOL_MAX=10

# JWT Authentication
JWT_SECRET=replace_with_64_char_random_hex_secret
JWT_EXPIRES_IN=7d

# Cloudinary
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Nodemailer (SMTP)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=no-reply@electrofluxpvtltd.com
SMTP_PASS=your_smtp_app_password
MAIL_FROM="Electro Flux Equipments <no-reply@electrofluxpvtltd.com>"
SALES_NOTIFY_EMAIL=sales@electrofluxpvtltd.com
MARKETING_NOTIFY_EMAIL=marketing@electrofluxpvtltd.com
```

### `frontend/.env.example`
```env
VITE_API_BASE_URL=http://localhost:5000/api/v1
VITE_SITE_NAME=Electro Flux Equipments Pvt. Ltd.
VITE_WHATSAPP_PRIMARY=919444392388
VITE_WHATSAPP_SECONDARY=919944989245
```

---

## 7. Development Workflow

1. **Database Setup (MySQL):**
   - Create MySQL database `electroflux_db` (`utf8mb4_unicode_ci`).
   - Copy `backend/.env.example` → `backend/.env` and fill in MySQL, JWT, Cloudinary, and SMTP credentials.
2. **Backend Setup & Seeding:**
   - `cd backend && npm install`
   - Run Sequelize migrations (`npx sequelize-cli db:migrate`) to create all normalized tables.
   - Run seeders (`npx sequelize-cli db:seed:all`) to populate the initial `super_admin` user, 6 categories, 23 products + spec tables, 11 industries, 34 clients, service workflows, and site settings.
   - Start dev server: `npm run dev` (nodemon on `http://localhost:5000`).
3. **Frontend Setup:**
   - `cd frontend && npm install`
   - Copy `frontend/.env.example` → `frontend/.env`.
   - Start Vite dev server: `npm run dev` (`http://localhost:5173`).
4. **Verification & Build:**
   - Test all public routes, form submissions, and RBAC-protected admin endpoints.
   - Production build: `cd frontend && npm run build` (outputs static `dist/` bundle; backend runs via `node server.js` behind Nginx/PM2).
