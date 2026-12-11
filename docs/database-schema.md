# Database Schema & Sequelize Models — Electro Flux Equipments Pvt. Ltd.

> **Database Engine:** MySQL 8.0+ (`utf8mb4_unicode_ci`, InnoDB)  
> **ORM:** Sequelize + `mysql2`  
> **Design Goal:** Normalized relational schema covering all equipment categories, 23+ products, multi-series specification rows, 11+ industries, repair services, 107+ blogs, FAQs, clients, testimonials, leads, and RBAC admin users.

---

## 1. Entity-Relationship (ER) Diagram

```mermaid
erDiagram
    users {
        int id PK
        string name
        string email UK
        string password_hash
        enum role
        boolean is_active
        datetime last_login_at
    }

    categories {
        int id PK
        string name
        string slug UK
        text short_description
        string hero_image_url
        int display_order
        boolean is_active
    }

    products {
        int id PK
        int category_id FK
        string name
        string slug UK
        string short_description
        text overview_html
        json features_json
        json applications_json
        string brochure_pdf_url
        string youtube_demo_url
        string meta_title
        string meta_description
        int display_order
        boolean is_featured
        boolean is_active
    }

    product_specifications {
        int id PK
        int product_id FK
        string series_group
        string model_name
        json spec_attributes_json
        int display_order
    }

    product_images {
        int id PK
        int product_id FK
        string image_url
        string cloudinary_public_id
        string alt_text
        boolean is_primary
        int display_order
    }

    industries {
        int id PK
        string name
        string slug UK
        string hero_title
        text description
        json applications_json
        json why_choose_json
        string hero_image_url
        string meta_title
        string meta_description
        int display_order
        boolean is_active
    }

    industry_products {
        int id PK
        int industry_id FK
        int product_id FK
        int display_order
    }

    service_types {
        int id PK
        string name
        string slug UK
        enum category
        text description
        json workflow_steps_json
        json images_json
        int display_order
        boolean is_active
    }

    clients {
        int id PK
        string company_name
        string logo_url
        string cloudinary_public_id
        string industry_sector
        boolean show_on_home
        int display_order
        boolean is_active
    }

    testimonials {
        int id PK
        string client_name
        string designation
        string company_name
        text quote
        tinyint rating
        boolean is_featured
        boolean is_active
    }

    faqs {
        int id PK
        enum scope
        int product_id FK
        int industry_id FK
        string question
        text answer
        int display_order
        boolean is_active
    }

    blog_categories {
        int id PK
        string name
        string slug UK
    }

    blog_posts {
        int id PK
        int blog_category_id FK
        int author_id FK
        string title
        string slug UK
        string legacy_path
        text excerpt
        longtext content_html
        string featured_image_url
        string meta_title
        string meta_description
        enum status
        datetime published_at
    }

    enquiries {
        int id PK
        int product_id FK
        enum enquiry_type
        string name
        string company_name
        string designation
        string email
        string phone
        text message
        enum status
        int assigned_to FK
        text admin_notes
    }

    service_requests {
        int id PK
        string company_name
        string contact_name
        string phone
        string email
        text address
        string magnet_make
        string magnet_ref_number
        string magnet_od_mm
        string magnet_height_mm
        string magnet_lwh_mm
        string magnet_kw
        int magnet_qty
        string image_top_url
        string image_bottom_url
        string image_side_url
        enum status
        int assigned_to FK
        text admin_notes
    }

    career_openings {
        int id PK
        string title
        string department
        string location
        string employment_type
        text description
        boolean is_active
    }

    career_applications {
        int id PK
        int opening_id FK
        string name
        string email
        string phone
        string resume_url
        text cover_letter
        enum status
    }

    site_settings {
        int id PK
        string setting_key UK
        text setting_value
        string group_name
    }

    categories ||--o{ products : "has many"
    products ||--o{ product_specifications : "has many"
    products ||--o{ product_images : "has many"
    industries ||--o{ industry_products : "recommends"
    products ||--o{ industry_products : "featured in"
    products ||--o{ faqs : "has FAQs"
    industries ||--o{ faqs : "has FAQs"
    blog_categories ||--o{ blog_posts : "categorizes"
    users ||--o{ blog_posts : "authors"
    products ||--o{ enquiries : "receives"
    users ||--o{ enquiries : "assigned to"
    users ||--o{ service_requests : "assigned to"
    career_openings ||--o{ career_applications : "receives"
```

---

## 2. Normalized MySQL Table Definitions

### 2.1 `users` (Admin & Staff Accounts)
| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | `INT UNSIGNED` | PK, AUTO_INCREMENT | |
| `name` | `VARCHAR(120)` | NOT NULL | |
| `email` | `VARCHAR(180)` | NOT NULL, UNIQUE | |
| `password_hash` | `VARCHAR(255)` | NOT NULL | bcrypt hash (12 rounds) |
| `role` | `ENUM('super_admin','content_editor','sales_engineer')` | NOT NULL, DEFAULT `'content_editor'` | RBAC role |
| `is_active` | `TINYINT(1)` | NOT NULL, DEFAULT `1` | |
| `last_login_at` | `DATETIME` | NULL | |
| `created_at` / `updated_at` | `DATETIME` | NOT NULL | Sequelize timestamps |

### 2.2 `categories` (6 Equipment Categories)
| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | `INT UNSIGNED` | PK, AUTO_INCREMENT | |
| `name` | `VARCHAR(150)` | NOT NULL | e.g., Lifting Electromagnets |
| `slug` | `VARCHAR(160)` | NOT NULL, UNIQUE | e.g., `lifting-electromagnets` |
| `short_description` | `TEXT` | NULL | Card summary on `/equipments` |
| `overview_html` | `LONGTEXT` | NULL | Rich overview for category page |
| `hero_image_url` | `VARCHAR(500)` | NULL | Cloudinary URL |
| `cloudinary_public_id` | `VARCHAR(255)` | NULL | |
| `meta_title` | `VARCHAR(180)` | NULL | |
| `meta_description` | `VARCHAR(320)` | NULL | |
| `display_order` | `INT` | NOT NULL, DEFAULT `0` | |
| `is_active` | `TINYINT(1)` | NOT NULL, DEFAULT `1` | |

### 2.3 `products` (23+ Industrial Equipment Pages)
| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | `INT UNSIGNED` | PK, AUTO_INCREMENT | |
| `category_id` | `INT UNSIGNED` | FK → `categories.id` (ON DELETE RESTRICT) | |
| `name` | `VARCHAR(180)` | NOT NULL | e.g., Circular Lifting Electro Magnet |
| `slug` | `VARCHAR(190)` | NOT NULL, UNIQUE | |
| `short_description` | `TEXT` | NULL | |
| `overview_html` | `LONGTEXT` | NULL | Construction, working principle, body/coil/bumper details |
| `features_json` | `JSON` | NULL | Array of feature bullets |
| `applications_json` | `JSON` | NULL | Array of industry/application bullets |
| `customization_json` | `JSON` | NULL | Custom configuration options |
| `safety_guidelines_json` | `JSON` | NULL | Safety & maintenance bullets |
| `brochure_pdf_url` | `VARCHAR(500)` | NULL | Cloudinary PDF URL |
| `brochure_public_id` | `VARCHAR(255)` | NULL | |
| `youtube_demo_url` | `VARCHAR(300)` | NULL | YouTube Watch Demo URL |
| `meta_title` | `VARCHAR(180)` | NULL | |
| `meta_description` | `VARCHAR(320)` | NULL | |
| `display_order` | `INT` | NOT NULL, DEFAULT `0` | |
| `is_featured` | `TINYINT(1)` | NOT NULL, DEFAULT `0` | |
| `is_active` | `TINYINT(1)` | NOT NULL, DEFAULT `1` | |

### 2.4 `product_specifications` (Model-Level Spec Rows)
Because different equipment families have different specification columns (e.g., Circular Lifting Magnet has `Dia, kW, Weight, HMS, Pig Iron, Steel Turning, Single Solid`; Liquid Line has `Inches, A..G, No. of Rods`; Vibrating Motor has `RPM, kW, Centrifugal Force, Working Moment, A..I`), storing `model_name`, `series_group`, and `spec_attributes_json` allows uniform querying, editing, and table rendering without sparse 40-column tables.

| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | `INT UNSIGNED` | PK, AUTO_INCREMENT | |
| `product_id` | `INT UNSIGNED` | FK → `products.id` (ON DELETE CASCADE) | |
| `series_group` | `VARCHAR(120)` | NULL | e.g., `900 RPM`, `1440 RPM`, `2880 RPM` |
| `model_name` | `VARCHAR(100)` | NOT NULL | e.g., `EF CLM 1`, `EF SEM 3`, `EF - 4"` |
| `spec_attributes_json` | `JSON` | NOT NULL | Ordered key-value pairs for table columns |
| `display_order` | `INT` | NOT NULL, DEFAULT `0` | |

### 2.5 `product_images`
| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | `INT UNSIGNED` | PK, AUTO_INCREMENT | |
| `product_id` | `INT UNSIGNED` | FK → `products.id` (ON DELETE CASCADE) | |
| `image_url` | `VARCHAR(500)` | NOT NULL | |
| `cloudinary_public_id` | `VARCHAR(255)` | NULL | |
| `alt_text` | `VARCHAR(255)` | NULL | |
| `is_primary` | `TINYINT(1)` | NOT NULL, DEFAULT `0` | |
| `display_order` | `INT` | NOT NULL, DEFAULT `0` | |

### 2.6 `industries` & `industry_products`
- **`industries`:** `id`, `name`, `slug` (UNIQUE), `hero_title`, `description`, `applications_json`, `why_choose_json`, `control_panels_note`, `hero_image_url`, `meta_title`, `meta_description`, `display_order`, `is_active`.
- **`industry_products`:** `id`, `industry_id` (FK → `industries.id`, CASCADE), `product_id` (FK → `products.id`, CASCADE), `display_order`. Unique composite index on `(industry_id, product_id)`.

### 2.7 `service_types`
- `id`, `name`, `slug` (UNIQUE), `category` (`ENUM('lifting_repair','separator_repair','on_site','in_works','testing_commissioning')`), `description`, `workflow_steps_json` (array of `{ step_title, image_url }`), `guarantees_json`, `display_order`, `is_active`.

### 2.8 `clients` & `testimonials`
- **`clients`:** `id`, `company_name`, `logo_url`, `cloudinary_public_id`, `industry_sector`, `show_on_home` (`TINYINT(1)`), `display_order`, `is_active`.
- **`testimonials`:** `id`, `client_name`, `designation`, `company_name`, `quote`, `rating` (`TINYINT`), `is_featured`, `is_active`.

### 2.9 `faqs`
- `id`, `scope` (`ENUM('general','product','industry','service')`), `product_id` (NULLABLE FK → `products.id`, CASCADE), `industry_id` (NULLABLE FK → `industries.id`, CASCADE), `question` (`VARCHAR(500)`), `answer` (`TEXT`), `display_order`, `is_active`.

### 2.10 `blog_categories` & `blog_posts`
- **`blog_categories`:** `id`, `name`, `slug` (UNIQUE).
- **`blog_posts`:** `id`, `blog_category_id` (FK → `blog_categories.id`, SET NULL), `author_id` (FK → `users.id`, SET NULL), `title`, `slug` (UNIQUE), `legacy_path` (`VARCHAR(255)` NULL — for 301/SPA routing of older `/blogs/<slug>` vs root `/<slug>` URLs), `excerpt`, `content_html` (`LONGTEXT`), `featured_image_url`, `cloudinary_public_id`, `meta_title`, `meta_description`, `status` (`ENUM('draft','published')`), `published_at`.

### 2.11 Lead & Intake Tables (`enquiries`, `service_requests`, `career_openings`, `career_applications`)
- **`enquiries`:** `id`, `product_id` (NULLABLE FK → `products.id`, SET NULL), `enquiry_type` (`ENUM('general','product_quote','brochure_download','industry_quote')`), `name`, `company_name`, `designation`, `email`, `phone`, `message`, `status` (`ENUM('new','contacted','quoted','closed')`, DEFAULT `'new'`), `assigned_to` (NULLABLE FK → `users.id`, SET NULL), `admin_notes`.
- **`service_requests`:** `id`, `company_name`, `contact_name`, `phone`, `email`, `address`, `magnet_make`, `magnet_ref_number`, `magnet_od_mm`, `magnet_height_mm`, `magnet_lwh_mm`, `magnet_kw`, `magnet_qty`, `image_top_url`, `image_bottom_url`, `image_side_url`, `status` (`ENUM('new','inspecting','quoted','in_progress','completed')`, DEFAULT `'new'`), `assigned_to` (NULLABLE FK → `users.id`, SET NULL), `admin_notes`.
- **`career_openings`:** `id`, `title`, `department`, `location`, `employment_type`, `description`, `is_active`.
- **`career_applications`:** `id`, `opening_id` (NULLABLE FK → `career_openings.id`, SET NULL), `name`, `email`, `phone`, `resume_url`, `resume_public_id`, `cover_letter`, `status` (`ENUM('new','shortlisted','interviewed','rejected','hired')`).

### 2.12 `site_settings`
- `id`, `setting_key` (UNIQUE — e.g., `corporate_address`, `factory_address`, `sales_email`, `marketing_email`, `staff_contacts_json`, `social_links_json`, `full_catalogue_pdf_url`, `iso_certificate_url`), `setting_value` (`TEXT`), `group_name` (`VARCHAR(80)`).

---

## 3. Sequelize Model Relationships (`backend/src/models/index.js`)

```javascript
// Categories & Products
Category.hasMany(Product, { foreignKey: 'category_id', as: 'products' });
Product.belongsTo(Category, { foreignKey: 'category_id', as: 'category' });

// Product Specifications & Images
Product.hasMany(ProductSpecification, { foreignKey: 'product_id', as: 'specifications', onDelete: 'CASCADE' });
ProductSpecification.belongsTo(Product, { foreignKey: 'product_id', as: 'product' });

Product.hasMany(ProductImage, { foreignKey: 'product_id', as: 'images', onDelete: 'CASCADE' });
ProductImage.belongsTo(Product, { foreignKey: 'product_id', as: 'product' });

// Industries <-> Products (Many-to-Many)
Industry.belongsToMany(Product, { through: IndustryProduct, foreignKey: 'industry_id', otherKey: 'product_id', as: 'recommendedProducts' });
Product.belongsToMany(Industry, { through: IndustryProduct, foreignKey: 'product_id', otherKey: 'industry_id', as: 'industries' });

// FAQs
Product.hasMany(Faq, { foreignKey: 'product_id', as: 'faqs', onDelete: 'CASCADE' });
Faq.belongsTo(Product, { foreignKey: 'product_id', as: 'product' });

Industry.hasMany(Faq, { foreignKey: 'industry_id', as: 'faqs', onDelete: 'CASCADE' });
Faq.belongsTo(Industry, { foreignKey: 'industry_id', as: 'industry' });

// Blogs
BlogCategory.hasMany(BlogPost, { foreignKey: 'blog_category_id', as: 'posts' });
BlogPost.belongsTo(BlogCategory, { foreignKey: 'blog_category_id', as: 'category' });

User.hasMany(BlogPost, { foreignKey: 'author_id', as: 'blogPosts' });
BlogPost.belongsTo(User, { foreignKey: 'author_id', as: 'author' });

// Leads & Assignments
Product.hasMany(Enquiry, { foreignKey: 'product_id', as: 'enquiries' });
Enquiry.belongsTo(Product, { foreignKey: 'product_id', as: 'product' });

User.hasMany(Enquiry, { foreignKey: 'assigned_to', as: 'assignedEnquiries' });
Enquiry.belongsTo(User, { foreignKey: 'assigned_to', as: 'assignee' });

User.hasMany(ServiceRequest, { foreignKey: 'assigned_to', as: 'assignedServiceRequests' });
ServiceRequest.belongsTo(User, { foreignKey: 'assigned_to', as: 'assignee' });

// Careers
CareerOpening.hasMany(CareerApplication, { foreignKey: 'opening_id', as: 'applications' });
CareerApplication.belongsTo(CareerOpening, { foreignKey: 'opening_id', as: 'opening' });
```
