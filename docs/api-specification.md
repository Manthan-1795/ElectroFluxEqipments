# REST API Specification — Electro Flux Equipments Pvt. Ltd.

> **Base URL:** `/api/v1`  
> **Content-Type:** `application/json` (or `multipart/form-data` for file uploads)

---

## 1. Standard Response & Error Format

### Success Response
```json
{
  "success": true,
  "message": "Products fetched successfully",
  "data": { ... },
  "meta": {
    "page": 1,
    "limit": 12,
    "total": 107,
    "totalPages": 9
  }
}
```

### Centralized Error Response
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    { "field": "email", "message": "Valid email is required" }
  ]
}
```
*HTTP Status Codes:* `200 OK`, `201 Created`, `400 Bad Request`, `401 Unauthorized`, `403 Forbidden`, `404 Not Found`, `409 Conflict`, `429 Too Many Requests`, `500 Internal Server Error`.

---

## 2. Public Read Endpoints (`/api/v1/public`)

| Method | Endpoint | Description | Query Params |
|---|---|---|---|
| `GET` | `/health` | API & MySQL connectivity health check | — |
| `GET` | `/public/settings` | Corporate/Factory addresses, phones, emails, social links, full catalogue URL | — |
| `GET` | `/public/categories` | All active equipment categories with product counts | — |
| `GET` | `/public/categories/:slug` | Single category overview + its active products | — |
| `GET` | `/public/products` | List/filter active products | `category`, `search`, `featured`, `page`, `limit` |
| `GET` | `/public/products/:slug` | Full product detail, gallery images, spec rows, FAQs, brochure & video URLs | — |
| `GET` | `/public/industries` | All active industries served | — |
| `GET` | `/public/industries/:slug` | Industry detail, applications, recommended products, and FAQs | — |
| `GET` | `/public/services` | Repair/rewinding service types, workflows, and scope of work | — |
| `GET` | `/public/clients` | Active client logos (`?home=true` for homepage strip) | `home` |
| `GET` | `/public/testimonials` | Active customer testimonials (`?featured=true`) | `featured` |
| `GET` | `/public/faqs` | Aggregated FAQs for `/faqs` page | `scope`, `search` |
| `GET` | `/public/blogs` | Published blog posts with pagination & filtering | `category`, `search`, `page`, `limit` |
| `GET` | `/public/blogs/categories` | Blog categories with published post counts | — |
| `GET` | `/public/blogs/:slug` | Single blog post detail (+ related posts) | — |
| `GET` | `/public/careers/openings` | Active career openings | — |

---

## 3. Public Form Submission Endpoints (`/api/v1/submissions`)
*(Protected by `submissionRateLimiter`: max 15 requests / 15 min per IP + honeypot/validation)*

| Method | Endpoint | Content-Type | Description & Side Effects |
|---|---|---|---|
| `POST` | `/submissions/enquiry` | `application/json` | Saves `Enquiry` (`general`, `product_quote`, `industry_quote`); sends Nodemailer alert to Sales. |
| `POST` | `/submissions/brochure` | `application/json` | Saves `Enquiry` (`brochure_download`); returns verified `brochure_pdf_url` (product PDF or Full Catalogue) for immediate download + sends lead alert. |
| `POST` | `/submissions/service-request` | `multipart/form-data` | Accepts magnet specs + up to 3 images (`image_top`, `image_bottom`, `image_side`); uploads to Cloudinary; saves `ServiceRequest`; emails Service team. |
| `POST` | `/submissions/career` | `multipart/form-data` | Accepts applicant details + `resume` (`.pdf`, `.doc`, `.docx`); uploads to Cloudinary; saves `CareerApplication`; emails HR/Admin. |

---

## 4. Authentication Endpoints (`/api/v1/auth`)

| Method | Endpoint | Auth Required | Description |
|---|---|---|---|
| `POST` | `/auth/login` | Public (Rate-limited) | Validates email + `bcrypt` password; returns JWT + user profile (`id, name, email, role`). |
| `GET` | `/auth/me` | Bearer JWT | Returns current authenticated admin user profile. |
| `PUT` | `/auth/change-password` | Bearer JWT | Updates own password after verifying current password. |

---

## 5. Admin Management Endpoints (`/api/v1/admin`)
*(All routes require `authMiddleware` + `roleMiddleware`)*

### 5.1 Dashboard & Media
| Method | Endpoint | Allowed Roles | Description |
|---|---|---|---|
| `GET` | `/admin/dashboard/stats` | All Admin Roles | Counts of products, blogs, new enquiries, open service requests, career applications. |
| `POST` | `/admin/upload` | `super_admin`, `content_editor` | Multipart upload (image or PDF) to Cloudinary; returns `{ url, public_id }`. |
| `DELETE` | `/admin/upload/:publicId` | `super_admin`, `content_editor` | Deletes asset from Cloudinary. |

### 5.2 Catalogue & Content CRUD
| Resource | Endpoints | Allowed Roles |
|---|---|---|
| **Categories** | `GET /admin/categories`, `POST /admin/categories`, `PUT /admin/categories/:id`, `DELETE /admin/categories/:id` | `super_admin`, `content_editor` *(DELETE: `super_admin`)* |
| **Products** | `GET /admin/products`, `POST /admin/products`, `PUT /admin/products/:id`, `DELETE /admin/products/:id` | `super_admin`, `content_editor` *(DELETE: `super_admin`)* |
| **Product Specs** | `POST /admin/products/:id/specs`, `PUT /admin/specs/:specId`, `DELETE /admin/specs/:specId` | `super_admin`, `content_editor` |
| **Product Images** | `POST /admin/products/:id/images`, `DELETE /admin/product-images/:imageId` | `super_admin`, `content_editor` |
| **Industries** | `GET /admin/industries`, `POST /admin/industries`, `PUT /admin/industries/:id`, `DELETE /admin/industries/:id` | `super_admin`, `content_editor` *(DELETE: `super_admin`)* |
| **Services** | `GET /admin/services`, `POST /admin/services`, `PUT /admin/services/:id`, `DELETE /admin/services/:id` | `super_admin`, `content_editor` *(DELETE: `super_admin`)* |
| **Clients** | `GET /admin/clients`, `POST /admin/clients`, `PUT /admin/clients/:id`, `DELETE /admin/clients/:id` | `super_admin`, `content_editor` |
| **Testimonials** | `GET /admin/testimonials`, `POST /admin/testimonials`, `PUT /admin/testimonials/:id`, `DELETE /admin/testimonials/:id` | `super_admin`, `content_editor` |
| **FAQs** | `GET /admin/faqs`, `POST /admin/faqs`, `PUT /admin/faqs/:id`, `DELETE /admin/faqs/:id` | `super_admin`, `content_editor` |
| **Blogs & Categories** | `GET/POST/PUT/DELETE /admin/blogs`, `GET/POST/PUT/DELETE /admin/blog-categories` | `super_admin`, `content_editor` |

### 5.3 Leads, Service Requests & Careers
| Resource | Endpoints | Allowed Roles |
|---|---|---|
| **Enquiries** | `GET /admin/enquiries`, `GET /admin/enquiries/:id`, `PATCH /admin/enquiries/:id` (status, assignee, notes), `DELETE /admin/enquiries/:id` | `super_admin`, `sales_engineer` *(DELETE: `super_admin`)* |
| **Service Requests** | `GET /admin/service-requests`, `GET /admin/service-requests/:id`, `PATCH /admin/service-requests/:id`, `DELETE /admin/service-requests/:id` | `super_admin`, `sales_engineer` *(DELETE: `super_admin`)* |
| **Careers** | `GET/POST/PUT/DELETE /admin/career-openings`, `GET/PATCH /admin/career-applications` | `super_admin`, `content_editor` (openings), `sales_engineer` (view) |

### 5.4 System Administration (`super_admin` only)
| Method | Endpoint | Allowed Roles | Description |
|---|---|---|---|
| `GET/POST/PUT/DELETE` | `/admin/users` | `super_admin` | Create/disable/update roles for admin & staff accounts. |
| `GET/PUT` | `/admin/settings` | `super_admin` | Update global addresses, phone numbers, emails, social links, ISO & catalogue URLs. |
