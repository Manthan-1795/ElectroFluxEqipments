# Electro Flux Equipments Pvt. Ltd. — Full-Stack Web Application

## 1. Project Introduction

A full-stack industrial web platform and administrative CMS built for **Electro Flux Equipments Pvt. Ltd.** (an ISO 9001:2015 certified manufacturer of lifting electromagnets, excavator magnets, conveyor magnets, magnetic separators, plate magnets, and vibrating equipment, established in 2005).

The platform includes:

- **Public Corporate & Product Portal:** 13-section Homepage, Dynamic Product Catalogue (6 categories, 22 products), Industry Solutions (11 industries), Repair & Maintenance Services, Side-by-Side Product Comparison (up to 3 products, compatible specs), Smart Product Finder (5-step rule-based assistant), Resource Centre, Project Gallery, Career Portal with CV uploads, Technical Blogs, Customer Enquiry & Quotation System, and Lead-Gated Brochure Downloads.
- **Admin Dashboard (`/admin`):** JWT + bcrypt authenticated CMS with role-based access control (`super_admin`, `content_editor`, `sales_engineer`), live MySQL KPIs, Analytics (Monthly Enquiries, Popular Products, Enquiry Conversion Statuses, Privacy-Controlled Most Viewed Pages), full CRUD for all content modules, Enquiry management with CSV export, Job Application review, and Cloudinary file uploads.

---

## 2. Technology Stack

| Layer                  | Technologies                                                                                           |
| ---------------------- | ------------------------------------------------------------------------------------------------------ |
| **Frontend**           | React 18, Vite 7, Tailwind CSS, React Router DOM 7, Framer Motion, Lucide React, Axios                 |
| **Backend**            | Node.js (ES Modules), Express.js, Helmet, CORS, Express Rate Limit, Express Validator, Morgan          |
| **Database & ORM**     | MySQL 8+, Sequelize ORM, `mysql2`, `sequelize-cli`                                                     |
| **Auth, Media & Mail** | JWT (`jsonwebtoken`), `bcrypt`, Cloudinary, Multer, Nodemailer                                         |
| **Testing**            | Vitest, React Testing Library (`@testing-library/react`, `jsdom`), Node.js Test Runner (`node --test`) |

---

## 3. Folder Structure

```text
Electro Flux Equipments/
├── frontend/
│   ├── public/
│   │   ├── robots.txt
│   │   └── sitemap.xml
│   ├── src/
│   │   ├── api/                 # Axios client, publicApi.js, adminApi.js
│   │   ├── components/          # Reusable UI, navigation, forms, admin, SEO
│   │   ├── context/             # AuthContext, ModalContext, ToastContext
│   │   ├── layouts/             # PublicLayout, AdminLayout
│   │   ├── pages/               # Public pages & pages/admin/*
│   │   └── tests/               # Vitest + React Testing Library suites
│   ├── .env.example
│   ├── vercel.json
│   └── package.json
├── backend/
│   ├── config/                  # Sequelize CLI config
│   ├── scripts/                 # createInitialAdmin.mjs, testApiRoutes.mjs
│   ├── src/
│   │   ├── config/              # env.js, database.js, cloudinary.js
│   │   ├── controllers/         # MVC controllers
│   │   ├── middlewares/         # auth, role, rateLimit, upload, validate, error
│   │   ├── migrations/          # Sequelize MySQL migrations
│   │   ├── models/              # Normalized Sequelize models & associations
│   │   ├── routes/              # apiRouter.js & modular route groups
│   │   ├── seeders/             # seedHomeData.js
│   │   ├── services/            # authService, cloudinaryService, emailService
│   │   ├── utils/               # AppError, asyncHandler, apiResponse, referenceCode
│   │   └── validators/          # express-validator schemas
│   ├── tests/                   # node --test unit & integration tests
│   ├── .env.example
│   ├── render.yaml
│   └── package.json
├── docs/                        # Research, ER diagram, API & architecture docs
└── README.md
```

---

## 4. Installation Instructions

### Prerequisites

- Node.js `v18+` (tested on `v22.19.0`)
- npm `v9+`
- MySQL `v8.0+`

### Install Dependencies

```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

---

## 5. MySQL Setup

1. Start your local MySQL server and create the database:
   ```sql
   CREATE DATABASE electro_flux_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   ```
2. Copy `backend/.env.example` to `backend/.env` and set your MySQL credentials (`DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`).

---

## 6. Environment Variables

### Backend (`backend/.env`)

- `NODE_ENV` (`development` or `production`)
- `PORT` (default `5000`)
- `FRONTEND_URL` (comma-separated allowed CORS origins, e.g. `http://localhost:5173`)
- `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_POOL_MAX`
- `JWT_SECRET` (strong random 64-char secret), `JWT_EXPIRES_IN` (e.g. `7d`)
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM`, `SALES_NOTIFY_EMAIL`

### Frontend (`frontend/.env`)

- `VITE_API_BASE_URL` (e.g. `http://localhost:5000/api/v1`)
- `VITE_SITE_NAME` (`Electro Flux Equipments Pvt. Ltd.`)
- `VITE_SITE_URL` (`https://electrofluxpvtltd.com`)
- `VITE_CLOUDINARY_CLOUD_NAME` and `VITE_CLOUDINARY_UPLOAD_PRESET` (Cloudinary unsigned browser uploads)

### Cloudinary uploads (Firebase Storage not required)

The admin uploads images and documents directly to Cloudinary; Firestore stores the returned URL and the content record. This works independently of Firebase Storage and does not require the Firebase Blaze plan. The frontend only needs the Cloudinary cloud name and an **unsigned upload preset**. Create or check the preset in Cloudinary Console → Settings → Upload, set its signing mode to **Unsigned**, and restrict allowed formats to `jpg,jpeg,png,webp,pdf,doc,docx` with a 10 MB maximum. Set `VITE_CLOUDINARY_CLOUD_NAME` and `VITE_CLOUDINARY_UPLOAD_PRESET` in `frontend/.env` (and the same Vite variables in the frontend deployment environment), then restart/rebuild the frontend.

Never put `CLOUDINARY_API_SECRET` or any Cloudinary API secret in a `VITE_*` variable: Vite publishes those values in the browser bundle. Keep API credentials only in the backend environment. New product images and PDF brochures, CMS images/documents, career resumes, and enquiry attachments are uploaded to Cloudinary, and their secure URLs are saved with the related records.

---

## 7. Running the Application & Commands

### Backend Commands (`backend/`)

- `npm run dev` — Start Express server with Nodemon
- `npm start` — Start production Express server
- `npm test` — Run Node.js test suite (`tests/app.test.mjs`)
- `npm run test:api` — Run Express middleware, validation, and security checks

### Frontend Commands (`frontend/`)

- `npm run dev` — Start Vite development server (`http://localhost:5173`)
- `npm run build` — Build optimized production bundle (`dist/`)
- `npm run preview` — Preview production build locally
- `npm test` — Run Vitest + React Testing Library suite

### Database Migration & Seeding Commands (`backend/`)

- `npm run migrate` — Run all Sequelize migrations (`npx sequelize-cli db:migrate`)
- `npm run migrate:undo` — Roll back last migration
- `npm run seed` — Seed verified product categories, 22 products, 11 industries, 7 services, clients, FAQs, and settings

### Initial Admin Setup (`backend/`)

Never hardcode production admin credentials. Create the initial `super_admin` interactively or via environment variables:

```bash
npm run setup:admin
# Or non-interactive:
ADMIN_INIT_EMAIL=admin@electrofluxpvtltd.com ADMIN_INIT_PASSWORD="YourStrongPassword!" npm run setup:admin
```

---

## 8. API Documentation Summary

Base URL: `/api/v1`

- **Health:** `GET /health`
- **Auth:** `POST /auth/login`, `GET /auth/me`, `PUT /auth/change-password`
- **Public Catalogue & Advanced Tools:**
  - `GET /products`, `GET /products/:slug`, `GET /products/:slug/related`
  - `GET /products/compare?slugs=a,b,c`
  - `POST /product-finder`
  - `POST /products/:slug/view` (privacy-controlled; honors `DNT` / `Sec-GPC`)
  - `GET /categories`, `GET /industries`, `GET /industries/:slug`, `GET /services`, `GET /services/:slug`
- **Content & Portal:**
  - `GET /blogs`, `GET /blogs/:slug`
  - `GET /careers`, `GET /careers/:id`, `POST /careers/apply`
  - `GET /brochures`, `POST /brochures/download`
  - `GET /gallery`, `GET /faqs`, `GET /clients`, `GET /testimonials`, `GET /settings`
- **Enquiries:** `POST /enquiries` (supports multipart attachment), Admin `GET /enquiries`, `PATCH /enquiries/:id`, `GET /enquiries/export/csv`
- **Admin CMS & Analytics (JWT + RBAC Protected):**
  - `GET /admin/stats`, `GET /admin/analytics`
  - `POST /admin/upload` (Cloudinary upload for images & PDFs)
  - Full CRUD endpoints for products, categories, industries, services, blogs, careers, job applications, brochures/manuals, gallery, FAQs, clients, testimonials, settings, and admin users.

Full API specification and Postman collection are available in [docs/api-specification.md](docs/api-specification.md) and [docs/postman-collection.json](docs/postman-collection.json).

---

## 9. Deployment Instructions

1. **Managed MySQL:** Provision a MySQL 8+ instance (e.g., AWS RDS, PlanetScale/Aiven MySQL, or Railway MySQL) with automated daily backups and SSL/TLS enabled. Run `npm run migrate` and `npm run seed` against the production DB.
2. **Backend (Render / Railway / Node Host):** Deploy `backend/` using [backend/render.yaml](backend/render.yaml). Set all production environment variables (`NODE_ENV=production`, `FRONTEND_URL=https://your-frontend-domain.com`, `JWT_SECRET`, `DB_*`, `CLOUDINARY_*`, `SMTP_*`). Verify `GET /api/v1/health`.
3. **Frontend (Vercel / Netlify):** Deploy `frontend/` using [frontend/vercel.json](frontend/vercel.json) (includes SPA rewrite rules and security headers). Set `VITE_API_BASE_URL=https://your-backend-domain.com/api/v1` and `VITE_SITE_URL=https://your-frontend-domain.com`.
4. **HTTPS & CORS:** Enforce HTTPS on both frontend and backend domains and ensure `FRONTEND_URL` matches the exact production frontend origin.
