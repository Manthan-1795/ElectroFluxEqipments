import {
  EmailAuthProvider,
  reauthenticateWithCredential,
  signInWithEmailAndPassword,
  updatePassword,
} from "firebase/auth";
import {
  decryptSettingValue,
  encryptSettingValue,
} from "../utils/settingsCrypto";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  serverTimestamp,
  setDoc,
  updateDoc,
} from "firebase/firestore";
import { auth, db } from "../config/firebase";
import { seedFirestoreDatabase } from "../services/firestoreSeedService";
import { uploadToCloudinary } from "../services/cloudinaryUpload";

function slugify(str) {
  return String(str || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

async function listCollection(colName) {
  const snap = await getDocs(collection(db, colName));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

function timestampMillis(value) {
  if (!value) return 0;
  if (typeof value.toMillis === "function") return value.toMillis();
  if (typeof value.toDate === "function") return value.toDate().getTime();
  const parsed = new Date(value).getTime();
  return Number.isFinite(parsed) ? parsed : 0;
}

function enquiryTimestamp(enquiry) {
  return timestampMillis(
    enquiry.created_at ||
      enquiry.createdAt ||
      enquiry.createdAtTimestamp ||
      enquiry.updated_at,
  );
}

function enquiryProductName(enquiry) {
  return String(enquiry.product_name || enquiry.productName || "").trim();
}

// Auth
export const adminLogin = async ({ email, password }) => {
  const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
  return {
    data: {
      admin: { id: cred.user.uid, email: cred.user.email, role: "super_admin" },
    },
  };
};

export const adminGetMe = async () => {
  const user = auth.currentUser;
  if (!user) throw new Error("Not authenticated");
  return { data: { id: user.uid, email: user.email, role: "super_admin" } };
};

export const fetchAdminUsers = async () => {
  const user = auth.currentUser;
  return {
    data: user
      ? [
          {
            id: user.uid,
            name: user.displayName || user.email,
            email: user.email,
            role: "super_admin",
          },
        ]
      : [],
  };
};

export const adminChangePassword = async ({ currentPassword, newPassword }) => {
  const user = auth.currentUser;
  if (!user || !user.email) throw new Error("No active authenticated user");
  const credential = EmailAuthProvider.credential(user.email, currentPassword);
  await reauthenticateWithCredential(user, credential);
  await updatePassword(user, newPassword);
  return { data: { updated: true } };
};

// Media Upload to Cloudinary (free tier, no Firebase Storage Blaze plan needed)
export const uploadAdminMedia = async (
  file,
  folder = "electroflux/uploads",
) => {
  const url = await uploadToCloudinary(file, folder);
  return { data: { url } };
};

// Seeder trigger from Admin Dashboard
export const runFirestoreInitialSeed = () => seedFirestoreDatabase();

// Dashboard Stats & Analytics
export const fetchAdminStats = async () => {
  const [products, categories, enquiries, clients, blogs] = await Promise.all([
    listCollection("products"),
    listCollection("product_categories"),
    listCollection("enquiries"),
    listCollection("clients"),
    listCollection("blogs"),
  ]);

  const sortedEnquiries = [...enquiries].sort(
    (a, b) => enquiryTimestamp(b) - enquiryTimestamp(a),
  );

  const statusMap = {};
  enquiries.forEach((e) => {
    const st = e.status || "new";
    statusMap[st] = (statusMap[st] || 0) + 1;
  });

  const productsByCategory = categories
    .sort((a, b) => Number(a.display_order ?? 0) - Number(b.display_order ?? 0))
    .map((c) => ({
      name: c.name,
      count: products.filter(
        (p) => p.category_slug === c.slug || p.category_id === c.id,
      ).length,
    }));

  return {
    data: {
      totalProducts: products.length,
      activeProducts: products.filter((p) => p.is_active !== false).length,
      totalCategories: categories.length,
      totalEnquiries: enquiries.length,
      newEnquiries: enquiries.filter((e) => (e.status || "new") === "new")
        .length,
      inProgressEnquiries: enquiries.filter((e) => e.status === "in_progress")
        .length,
      totalClients: clients.length,
      publishedBlogs: blogs.filter((b) => b.status === "published").length,
      recentEnquiries: sortedEnquiries.slice(0, 6),
      enquiriesByStatus: Object.entries(statusMap).map(([status, count]) => ({
        status,
        count,
      })),
      productsByCategory,
    },
  };
};

export const fetchAdminAnalytics = async () => {
  const [enquiries, products] = await Promise.all([
    listCollection("enquiries"),
    listCollection("products"),
  ]);

  const monthMap = {};
  const prodEnqMap = {};
  const statusMap = {};

  enquiries.forEach((e) => {
    const millis = enquiryTimestamp(e);
    if (millis > 0) {
      const date = new Date(millis);
      if (!Number.isNaN(date.getTime())) {
        const month = date.toISOString().slice(0, 7);
        monthMap[month] = (monthMap[month] || 0) + 1;
      }
    }

    const productName = enquiryProductName(e);
    if (productName) {
      prodEnqMap[productName] = (prodEnqMap[productName] || 0) + 1;
    }

    const st = e.status || "new";
    statusMap[st] = (statusMap[st] || 0) + 1;
  });

  const now = new Date();
  const monthlyEnquiries = Array.from({ length: 6 }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth() - (5 - index), 1);
    const month = date.toISOString().slice(0, 7);
    return { month, count: monthMap[month] || 0 };
  });

  const popularProducts = Object.entries(prodEnqMap)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 6)
    .map(([productName, enquiriesCount]) => ({
      productName,
      enquiries: enquiriesCount,
    }));

  const mostViewedProducts = [...products]
    .filter((p) => p.is_active !== false)
    .sort((a, b) => Number(b.view_count || 0) - Number(a.view_count || 0))
    .slice(0, 6)
    .map((p) => ({
      id: p.id,
      name: p.name,
      slug: p.slug,
      category: p.category?.name || p.category_slug || "Equipment",
      viewCount: Number(p.view_count || 0),
    }));

  return {
    data: {
      monthlyEnquiries,
      popularProducts,
      enquiryConversionStatuses: Object.entries(statusMap).map(
        ([status, count]) => ({ status, count }),
      ),
      mostViewedProducts,
      privacyNotice:
        "Product page view counts are aggregated anonymously in Firestore without storing IP addresses, cookies, or user identifiers, and honor browser DNT signals.",
    },
  };
};

// Products & Categories
export const fetchAdminProducts = async () => {
  const [products, categories] = await Promise.all([
    listCollection("products"),
    listCollection("product_categories"),
  ]);
  const enriched = products.map((p) => {
    const cat =
      p.category ||
      categories.find(
        (c) => c.id === p.category_id || c.slug === p.category_slug,
      ) ||
      null;
    return { ...p, category: cat };
  });
  return { data: enriched };
};

export const createAdminProduct = async (data) => {
  const slug = data.slug ? slugify(data.slug) : slugify(data.name);
  const categories = await listCollection("product_categories");
  const cat =
    categories.find(
      (c) => c.id === data.category_id || c.slug === data.category_id,
    ) || null;
  const payload = {
    ...data,
    slug,
    category_slug: cat?.slug || data.category_slug || "",
    category: cat ? { id: cat.id, name: cat.name, slug: cat.slug } : null,
    view_count: 0,
    created_at: new Date().toISOString(),
  };
  const refDoc = await addDoc(collection(db, "products"), payload);
  return { data: { id: refDoc.id, ...payload } };
};

export const updateAdminProduct = async (id, data) => {
  const categories = await listCollection("product_categories");
  const cat =
    categories.find(
      (c) => c.id === data.category_id || c.slug === data.category_id,
    ) || null;
  const payload = {
    ...data,
    ...(cat
      ? {
          category_slug: cat.slug,
          category: { id: cat.id, name: cat.name, slug: cat.slug },
        }
      : {}),
    updated_at: new Date().toISOString(),
  };
  await updateDoc(doc(db, "products", id), payload);
  return { data: { id, ...payload } };
};

export const deleteAdminProduct = async (id) => {
  await deleteDoc(doc(db, "products", id));
  return { data: { deleted: true } };
};

export const fetchAdminCategories = async () => {
  const rows = await listCollection("product_categories");
  return {
    data: rows.sort(
      (a, b) => Number(a.display_order ?? 0) - Number(b.display_order ?? 0),
    ),
  };
};

export const createAdminCategory = async (data) => {
  const slug = data.slug ? slugify(data.slug) : slugify(data.name);
  const payload = { ...data, slug };
  const refDoc = await addDoc(collection(db, "product_categories"), payload);
  return { data: { id: refDoc.id, ...payload } };
};

export const updateAdminCategory = async (id, data) => {
  await updateDoc(doc(db, "product_categories", id), data);
  return { data: { id, ...data } };
};

export const deleteAdminCategory = async (id) => {
  await deleteDoc(doc(db, "product_categories", id));
  return { data: { deleted: true } };
};

// Industries & Services
export const fetchAdminIndustries = async () => {
  const rows = await listCollection("industries");
  return {
    data: rows.sort(
      (a, b) => Number(a.display_order ?? 0) - Number(b.display_order ?? 0),
    ),
  };
};
export const createAdminIndustry = async (data) => {
  const slug = data.slug ? slugify(data.slug) : slugify(data.name);
  const payload = { ...data, slug };
  const refDoc = await addDoc(collection(db, "industries"), payload);
  return { data: { id: refDoc.id, ...payload } };
};
export const updateAdminIndustry = async (id, data) => {
  await updateDoc(doc(db, "industries", id), data);
  return { data: { id, ...data } };
};
export const deleteAdminIndustry = async (id) => {
  await deleteDoc(doc(db, "industries", id));
  return { data: { deleted: true } };
};
export const assignAdminIndustryProducts = async (id, productSlugs) => {
  await updateDoc(doc(db, "industries", id), { product_slugs: productSlugs });
  return { data: { updated: true } };
};

export const fetchAdminServices = async () => {
  const rows = await listCollection("services");
  return {
    data: rows.sort(
      (a, b) => Number(a.display_order ?? 0) - Number(b.display_order ?? 0),
    ),
  };
};
export const createAdminService = async (data) => {
  const slug = data.slug ? slugify(data.slug) : slugify(data.name);
  const payload = { ...data, slug };
  const refDoc = await addDoc(collection(db, "services"), payload);
  return { data: { id: refDoc.id, ...payload } };
};
export const updateAdminService = async (id, data) => {
  await updateDoc(doc(db, "services", id), data);
  return { data: { id, ...data } };
};
export const deleteAdminService = async (id) => {
  await deleteDoc(doc(db, "services", id));
  return { data: { deleted: true } };
};

// Enquiries
export const fetchAdminEnquiries = async (params = {}) => {
  const rows = await listCollection("enquiries");
  let filtered = rows;
  if (params.status)
    filtered = filtered.filter((e) => e.status === params.status);
  if (params.search?.trim()) {
    const q = params.search.trim().toLowerCase();
    filtered = filtered.filter((e) =>
      [e.reference_code, e.name, e.email, e.company_name, e.product_name]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q)),
    );
  }
  filtered.sort((a, b) => {
    const da = enquiryTimestamp(a);
    const dbTime = enquiryTimestamp(b);
    return params.sort === "oldest" ? da - dbTime : dbTime - da;
  });
  return { data: filtered };
};

export const fetchAdminEnquiryById = async (id) => {
  const snap = await getDoc(doc(db, "enquiries", id));
  if (!snap.exists()) throw new Error("Enquiry not found");
  return { data: { id: snap.id, ...snap.data() } };
};

export const updateAdminEnquiry = async (id, data) => {
  const snap = await getDoc(doc(db, "enquiries", id));
  if (!snap.exists()) throw new Error("Enquiry not found");
  const existing = snap.data();
  const nextNotes = Array.isArray(existing.notes) ? [...existing.notes] : [];
  if (data.note && data.note.trim()) {
    nextNotes.push({
      id: Date.now(),
      note: data.note.trim(),
      author: { name: auth.currentUser?.email || "Admin" },
      created_at: new Date().toISOString(),
    });
  }
  const updates = {
    ...(data.status ? { status: data.status } : {}),
    ...(data.assigned_admin_id !== undefined
      ? { assigned_admin_id: data.assigned_admin_id }
      : {}),
    notes: nextNotes,
    updated_at: serverTimestamp(),
  };
  await updateDoc(doc(db, "enquiries", id), updates);
  return { data: { id, ...existing, ...updates } };
};

export const deleteAdminEnquiry = async (id) => {
  await deleteDoc(doc(db, "enquiries", id));
  return { data: { deleted: true } };
};

export const downloadEnquiriesCsv = async (params = {}) => {
  const { data } = await fetchAdminEnquiries(params);
  const headers = [
    "Reference",
    "Name",
    "Email",
    "Phone",
    "Company",
    "Product",
    "Type",
    "Status",
    "Created At",
  ];
  const csvRows = [
    headers.join(","),
    ...data.map((e) =>
      [
        e.reference_code,
        e.name,
        e.email,
        e.phone,
        e.company_name || "",
        e.product_name || "",
        e.enquiry_type || "",
        e.status || "new",
        e.created_at || "",
      ]
        .map((v) => `"${String(v ?? "").replace(/"/g, '""')}"`)
        .join(","),
    ),
  ];
  const blob = new Blob([csvRows.join("\n")], {
    type: "text/csv;charset=utf-8;",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `electroflux-enquiries-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
};

// Content Modules
const makeCrud = (colName, useSlugId = false) => ({
  list: async () => ({ data: await listCollection(colName) }),
  create: async (data) => {
    const payload = {
      ...data,
      created_at: new Date().toISOString(),
      createdAtTimestamp: serverTimestamp(),
    };
    if (useSlugId) {
      const id = data.slug
        ? slugify(data.slug)
        : slugify(data.title || data.company_name || Date.now());
      await setDoc(
        doc(db, colName, id),
        { ...payload, slug: id },
        { merge: true },
      );
      return { data: { id, ...payload, slug: id } };
    }
    const refDoc = await addDoc(collection(db, colName), payload);
    return { data: { id: refDoc.id, ...payload } };
  },
  update: async (id, data) => {
    await updateDoc(doc(db, colName, id), {
      ...data,
      updated_at: new Date().toISOString(),
    });
    return { data: { id, ...data } };
  },
  remove: async (id) => {
    await deleteDoc(doc(db, colName, id));
    return { data: { deleted: true } };
  },
});

const clientsCrud = makeCrud("clients");
export const fetchAdminClients = clientsCrud.list;
export const createAdminClient = clientsCrud.create;
export const updateAdminClient = clientsCrud.update;
export const deleteAdminClient = clientsCrud.remove;

const testimonialsCrud = makeCrud("testimonials");
export const fetchAdminTestimonials = testimonialsCrud.list;
export const createAdminTestimonial = testimonialsCrud.create;
export const updateAdminTestimonial = testimonialsCrud.update;
export const deleteAdminTestimonial = testimonialsCrud.remove;

const blogsCrud = makeCrud("blogs");
export const fetchAdminBlogs = blogsCrud.list;
export const createAdminBlog = blogsCrud.create;
export const updateAdminBlog = blogsCrud.update;
export const deleteAdminBlog = blogsCrud.remove;

const careersCrud = makeCrud("careers");
export const fetchAdminCareers = careersCrud.list;
export const createAdminCareer = careersCrud.create;
export const updateAdminCareer = careersCrud.update;
export const deleteAdminCareer = careersCrud.remove;

export const fetchAdminApplications = async () => ({
  data: (await listCollection("job_applications")).sort(
    (a, b) => timestampMillis(b.created_at) - timestampMillis(a.created_at),
  ),
});
export const updateAdminApplicationStatus = async (id, status) => {
  await updateDoc(doc(db, "job_applications", id), { status });
  return { data: { id, status } };
};

const brochuresCrud = makeCrud("brochures");
export const fetchAdminBrochures = brochuresCrud.list;
export const createAdminBrochure = brochuresCrud.create;
export const updateAdminBrochure = brochuresCrud.update;
export const deleteAdminBrochure = brochuresCrud.remove;

const galleryCrud = makeCrud("gallery_images");
export const fetchAdminGallery = galleryCrud.list;
export const createAdminGalleryImage = galleryCrud.create;
export const deleteAdminGalleryImage = galleryCrud.remove;

const faqsCrud = makeCrud("faqs");
export const fetchAdminFaqs = faqsCrud.list;
export const createAdminFaq = faqsCrud.create;
export const updateAdminFaq = faqsCrud.update;
export const deleteAdminFaq = faqsCrud.remove;

export const fetchAdminSettings = async () => {
  const items = await listCollection("website_settings");
  const decrypted = await Promise.all(
    items.map(async (item) => ({
      ...item,
      setting_value: await decryptSettingValue(item.setting_value),
    })),
  );
  return { data: decrypted };
};

export const updateAdminSettings = async (settingsObj) => {
  const existing = await listCollection("website_settings");
  const byKey = new Map(
    existing.filter((item) => item.setting_key).map((item) => [item.setting_key, item.id]),
  );

  for (const [key, val] of Object.entries(settingsObj || {})) {
    const encryptedVal = await encryptSettingValue(val ?? "");
    const existingId = byKey.get(key);
    if (existingId) {
      await updateDoc(doc(db, "website_settings", existingId), {
        setting_key: key,
        setting_value: encryptedVal,
      });
    } else {
      await addDoc(collection(db, "website_settings"), {
        setting_key: key,
        setting_value: encryptedVal,
      });
    }
  }
  return { data: settingsObj };
};

const AUTO_ID_REGEX = /^[A-Za-z0-9]{20}$/;

const CMS_COLLECTIONS_TO_RANDOMIZE = [
  "product_categories",
  "products",
  "brochures",
  "industries",
  "services",
  "clients",
  "faqs",
  "gallery_images",
  "website_settings",
  "blogs",
  "careers",
  "testimonials",
];

export const randomizeAllDocumentIds = async () => {
  let migratedCount = 0;
  const collectionsUpdated = [];

  for (const colName of CMS_COLLECTIONS_TO_RANDOMIZE) {
    const snap = await getDocs(collection(db, colName));
    let colMigrated = 0;

    for (const d of snap.docs) {
      if (AUTO_ID_REGEX.test(d.id)) continue;

      const data = { ...d.data() };
      if (colName === "website_settings") {
        data.setting_value = await encryptSettingValue(data.setting_value ?? "");
      }

      await addDoc(collection(db, colName), data);
      await deleteDoc(doc(db, colName, d.id));
      migratedCount += 1;
      colMigrated += 1;
    }

    if (colMigrated > 0) {
      collectionsUpdated.push(`${colName} (${colMigrated})`);
    }
  }

  return { data: { migratedCount, collectionsUpdated } };
};
