import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  increment,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from "firebase/firestore";
import { db } from "../config/firebase";
import { decryptSettingValue } from "../utils/settingsCrypto";
import axiosClient from "./axiosClient";

const byOrderAsc = (a, b) =>
  Number(a.display_order ?? 0) - Number(b.display_order ?? 0);

async function fetchCollection(colName) {
  const snap = await getDocs(collection(db, colName));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function fetchHomeData() {
  const [
    categoriesRaw,
    productsRaw,
    industriesRaw,
    servicesRaw,
    clientsRaw,
    testimonialsRaw,
    faqsRaw,
    settingsRaw,
  ] = await Promise.all([
    fetchCollection("product_categories"),
    fetchCollection("products"),
    fetchCollection("industries"),
    fetchCollection("services"),
    fetchCollection("clients"),
    fetchCollection("testimonials"),
    fetchCollection("faqs"),
    fetchCollection("website_settings"),
  ]);

  const activeProducts = productsRaw
    .filter((p) => p.is_active !== false)
    .sort(byOrderAsc);
  const activeCategories = categoriesRaw
    .filter((c) => c.is_active !== false)
    .sort(byOrderAsc)
    .map((cat) => ({
      ...cat,
      productCount: activeProducts.filter(
        (p) =>
          p.category_slug === cat.slug ||
          p.category_id === cat.id ||
          p.category?.slug === cat.slug,
      ).length,
    }));

  const featuredProducts = activeProducts
    .filter((p) => p.is_featured)
    .slice(0, 6);
  const settingsMap = {};
  await Promise.all(
    settingsRaw.map(async (s) => {
      if (s.setting_key) {
        settingsMap[s.setting_key] = await decryptSettingValue(s.setting_value);
      }
    }),
  );

  return {
    data: {
      categories: activeCategories,
      featuredProducts,
      industries: industriesRaw
        .filter((i) => i.is_active !== false)
        .sort(byOrderAsc),
      services: servicesRaw
        .filter((s) => s.is_active !== false)
        .sort(byOrderAsc),
      clients: clientsRaw
        .filter((c) => c.is_active !== false && c.show_on_home !== false)
        .sort(byOrderAsc),
      testimonials: testimonialsRaw.filter(
        (t) => t.is_active !== false && t.is_featured !== false,
      ),
      faqs: faqsRaw
        .filter(
          (f) => f.is_active !== false && (!f.scope || f.scope === "general"),
        )
        .sort(byOrderAsc),
      settings: settingsMap,
    },
  };
}

export async function fetchCategories() {
  const [categoriesRaw, productsRaw] = await Promise.all([
    fetchCollection("product_categories"),
    fetchCollection("products"),
  ]);
  const activeProducts = productsRaw.filter((p) => p.is_active !== false);
  const categories = categoriesRaw
    .filter((c) => c.is_active !== false)
    .sort(byOrderAsc)
    .map((cat) => ({
      ...cat,
      productCount: activeProducts.filter(
        (p) =>
          p.category_slug === cat.slug ||
          p.category_id === cat.id ||
          p.category?.slug === cat.slug,
      ).length,
    }));
  return { data: categories };
}

export async function fetchProducts(params = {}) {
  const { search = "", category = "", page = 1, limit = 9 } = params;
  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(50, Math.max(1, Number(limit) || 9));

  const [productsRaw, categoriesRaw] = await Promise.all([
    fetchCollection("products"),
    fetchCollection("product_categories"),
  ]);

  let filtered = productsRaw
    .filter((p) => p.is_active !== false)
    .map((p) => {
      const cat =
        p.category ||
        categoriesRaw.find(
          (c) => c.slug === p.category_slug || c.id === p.category_id,
        ) ||
        null;
      return {
        ...p,
        category: cat ? { id: cat.id, name: cat.name, slug: cat.slug } : null,
      };
    });

  if (category && category !== "all") {
    filtered = filtered.filter(
      (p) => p.category?.slug === category || p.category_slug === category,
    );
  }

  if (search.trim()) {
    const term = search.trim().toLowerCase();
    filtered = filtered.filter((p) =>
      [p.name, p.short_description, p.introduction]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(term)),
    );
  }

  filtered.sort(byOrderAsc);
  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / limitNum));
  const paged = filtered.slice((pageNum - 1) * limitNum, pageNum * limitNum);

  return {
    data: paged,
    meta: { page: pageNum, limit: limitNum, total, totalPages },
  };
}

export async function fetchProductBySlug(slug) {
  const [productsRaw, categoriesRaw, brochuresRaw] = await Promise.all([
    fetchCollection("products"),
    fetchCollection("product_categories"),
    fetchCollection("brochures"),
  ]);

  const found = productsRaw.find(
    (p) => p.slug === slug && p.is_active !== false,
  );
  if (!found) {
    throw new Error(`Product not found: ${slug}`);
  }

  const cat =
    found.category ||
    categoriesRaw.find(
      (c) => c.slug === found.category_slug || c.id === found.category_id,
    ) ||
    null;

  const productBrochures = brochuresRaw.filter(
    (b) =>
      b.is_active !== false &&
      (b.product_slug === slug || b.product_id === found.id),
  );

  const product = {
    ...found,
    category: cat ? { id: cat.id, name: cat.name, slug: cat.slug } : null,
    brochures:
      productBrochures.length > 0 ? productBrochures : found.brochures || [],
  };

  const relatedProducts = productsRaw
    .filter(
      (p) =>
        p.is_active !== false &&
        p.slug !== slug &&
        (p.category_slug === product.category?.slug ||
          p.category_id === product.category_id),
    )
    .sort(byOrderAsc)
    .slice(0, 4)
    .map((p) => ({ ...p, category: product.category }));

  return { data: { product, relatedProducts } };
}

export async function fetchRelatedProducts(slug) {
  const res = await fetchProductBySlug(slug);
  return { data: res.data.relatedProducts };
}

export async function fetchProductsCompare(slugs) {
  const uniqueSlugs = [
    ...new Set(slugs.map((s) => s.trim()).filter(Boolean)),
  ].slice(0, 3);
  if (uniqueSlugs.length < 2) {
    throw new Error("Please select at least 2 products (up to 3) to compare.");
  }

  const { data: allProducts } = await fetchProducts({ limit: 50 });
  const ordered = uniqueSlugs
    .map((s) => allProducts.find((p) => p.slug === s))
    .filter(Boolean);

  if (ordered.length < 2) {
    throw new Error("At least 2 active products are required for comparison.");
  }

  const keyCounts = new Map();
  const keyLabels = new Map();
  ordered.forEach((prod) => {
    const seen = new Set();
    (prod.specifications || []).forEach((spec) => {
      const k = String(spec.spec_key || "")
        .trim()
        .toLowerCase();
      if (!k || seen.has(k)) return;
      seen.add(k);
      keyCounts.set(k, (keyCounts.get(k) || 0) + 1);
      if (!keyLabels.has(k)) keyLabels.set(k, spec.spec_key.trim());
    });
  });

  const compatibleSpecKeys = [...keyCounts.entries()]
    .filter(([, count]) => count >= 2)
    .map(([normKey]) => ({ key: normKey, label: keyLabels.get(normKey) }));

  return { data: { products: ordered, compatibleSpecKeys } };
}

const FUNCTION_CATEGORY_MAP = {
  lifting: ["lifting-electromagnets", "excavator-electromagnets"],
  separation: ["conveyor-magnets", "magnetic-separators", "plate-magnets"],
  feeding: ["vibrating-equipments"],
};

const MATERIAL_KEYWORDS = {
  ferrous_scrap: ["scrap", "steel", "iron", "shredded", "ingot", "billet"],
  steel_plates_billets: ["plate", "billet", "slab", "coil", "sheet", "steel"],
  coal_ash: ["coal", "ash", "boiler", "power", "thermal", "clinker"],
  bulk_minerals: [
    "mineral",
    "ore",
    "mining",
    "crusher",
    "quarry",
    "aggregate",
    "cement",
  ],
  foundry_sand: ["foundry", "sand", "casting", "mould"],
  plastic_food_grains: [
    "plastic",
    "grain",
    "food",
    "sugar",
    "granule",
    "powder",
    "polymer",
  ],
  other: [],
};

const OPERATING_KEYWORDS = {
  excavator_mounted: ["excavator", "mobile", "hydraulic", "generator"],
  conveyor_line: ["conveyor", "overband", "pulley", "belt", "suspended"],
  hopper_chute_pipeline: [
    "hopper",
    "chute",
    "pipeline",
    "plate",
    "grill",
    "drawer",
    "drum",
  ],
  heavy_duty_continuous: [
    "heavy",
    "continuous",
    "duty",
    "mill",
    "scrap",
    "high",
  ],
  high_temperature: ["hot", "temperature", "slag", "foundry", "furnace"],
  standard: [],
};

export async function runProductFinder(criteria = {}) {
  const {
    industry = "",
    material = "",
    functionType = "",
    application = "",
    operatingRequirement = "",
  } = criteria;

  const { data: products } = await fetchProducts({ limit: 50 });
  const targetCategorySlugs = FUNCTION_CATEGORY_MAP[functionType] || [];
  const matKeywords = MATERIAL_KEYWORDS[material] || [];
  const opKeywords = OPERATING_KEYWORDS[operatingRequirement] || [];
  const appTokens = String(application)
    .toLowerCase()
    .split(/[\s,;]+/)
    .filter((t) => t.length >= 3);

  const scored = products.map((product) => {
    let score = 0;
    const matchReasons = [];
    const catSlug = product.category?.slug || product.category_slug || "";
    const searchable = [
      product.name,
      product.short_description,
      product.introduction,
      ...(Array.isArray(product.applications_json)
        ? product.applications_json
        : []),
      ...(Array.isArray(product.features_json) ? product.features_json : []),
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    if (
      targetCategorySlugs.length > 0 &&
      targetCategorySlugs.includes(catSlug)
    ) {
      score += 40;
      matchReasons.push(
        `Matches primary function (${functionType}) in category ${product.category?.name}`,
      );
    }

    if (industry) {
      const indLower = industry.toLowerCase();
      const linked = Array.isArray(product.industry_slugs)
        ? product.industry_slugs
        : [];
      if (
        linked.some((s) => s.toLowerCase() === indLower) ||
        searchable.includes(indLower)
      ) {
        score += 25;
        matchReasons.push(`Configured for ${industry} industry applications`);
      }
    }

    const matchedMat = matKeywords.filter((kw) => searchable.includes(kw));
    if (matchedMat.length > 0) {
      score += Math.min(20, matchedMat.length * 8);
      matchReasons.push(
        `Suitable for handling material keywords: ${matchedMat.slice(0, 3).join(", ")}`,
      );
    }

    const matchedOp = opKeywords.filter((kw) => searchable.includes(kw));
    if (matchedOp.length > 0) {
      score += Math.min(15, matchedOp.length * 7);
      matchReasons.push(
        `Aligns with operating setup (${operatingRequirement.replace(/_/g, " ")})`,
      );
    }

    const matchedApp = appTokens.filter((tok) => searchable.includes(tok));
    if (matchedApp.length > 0) {
      score += Math.min(15, matchedApp.length * 5);
      matchReasons.push(
        `Matches application keywords: ${matchedApp.slice(0, 3).join(", ")}`,
      );
    }

    return { product, score, matchReasons };
  });

  return {
    data: {
      recommendations: scored
        .filter((i) => i.score > 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, 6),
      disclaimer:
        "Recommendations are generated using transparent category, industry, and application rules. Final equipment sizing and magnetic specifications require engineering review by Electro Flux.",
    },
  };
}

export async function trackProductPageView(slug) {
  const dnt = typeof navigator !== "undefined" && navigator.doNotTrack === "1";
  if (dnt || !slug) return { data: { tracked: false } };

  const q = query(collection(db, "products"), where("slug", "==", slug));
  const snap = await getDocs(q);
  if (snap.empty) return { data: { tracked: false } };

  const productDoc = snap.docs[0];
  await updateDoc(doc(db, "products", productDoc.id), {
    view_count: increment(1),
  });
  return { data: { tracked: true } };
}

export async function fetchProductBrochures(productSlug) {
  const rows = await fetchCollection("brochures");
  const active = rows.filter((b) => b.is_active !== false);
  return {
    data: productSlug
      ? active.filter((b) => b.product_slug === productSlug)
      : active,
  };
}

export async function fetchIndustries() {
  const rows = await fetchCollection("industries");
  return { data: rows.filter((i) => i.is_active !== false).sort(byOrderAsc) };
}

export async function fetchIndustryBySlug(slug) {
  const [industriesRaw, { data: allProducts }] = await Promise.all([
    fetchCollection("industries"),
    fetchProducts({ limit: 50 }),
  ]);
  const industry = industriesRaw.find(
    (i) => i.slug === slug && i.is_active !== false,
  );
  if (!industry) throw new Error("Industry not found");

  const recommendedProducts = allProducts.filter(
    (p) =>
      (Array.isArray(p.industry_slugs) && p.industry_slugs.includes(slug)) ||
      (Array.isArray(industry.product_slugs) &&
        industry.product_slugs.includes(p.slug)),
  );

  return { data: { industry, recommendedProducts } };
}

export async function fetchServices() {
  const rows = await fetchCollection("services");
  return { data: rows.filter((s) => s.is_active !== false).sort(byOrderAsc) };
}

export async function fetchServiceBySlug(slug) {
  const rows = await fetchCollection("services");
  const service = rows.find((s) => s.slug === slug && s.is_active !== false);
  if (!service) throw new Error("Service not found");
  return { data: service };
}

export async function fetchPublicBrochures(params = {}) {
  const rows = await fetchCollection("brochures");
  let filtered = rows.filter((b) => b.is_active !== false);
  if (params.doc_type)
    filtered = filtered.filter(
      (b) => (b.doc_type || "brochure") === params.doc_type,
    );
  return { data: filtered };
}

export async function fetchPublicFaqs() {
  const rows = await fetchCollection("faqs");
  return { data: rows.filter((f) => f.is_active !== false).sort(byOrderAsc) };
}

export async function fetchPublicClients() {
  const rows = await fetchCollection("clients");
  return { data: rows.filter((c) => c.is_active !== false).sort(byOrderAsc) };
}

export async function fetchPublicTestimonials() {
  const rows = await fetchCollection("testimonials");
  return { data: rows.filter((t) => t.is_active !== false) };
}

export async function fetchPublicGallery(category) {
  const rows = await fetchCollection("gallery_images");
  let filtered = rows.filter((g) => g.is_active !== false);
  if (category) filtered = filtered.filter((g) => g.category === category);
  return { data: filtered.sort(byOrderAsc) };
}

export async function fetchPublicBlogs(params = {}) {
  const { category, search, page = 1, limit = 12 } = params;
  const rows = await fetchCollection("blogs");
  let filtered = rows.filter((b) => b.status === "published");
  if (category) filtered = filtered.filter((b) => b.category === category);
  if (search?.trim()) {
    const q = search.trim().toLowerCase();
    filtered = filtered.filter((b) =>
      [b.title, b.excerpt]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q)),
    );
  }
  const total = filtered.length;
  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(50, Math.max(1, Number(limit) || 12));
  return {
    data: filtered.slice((pageNum - 1) * limitNum, pageNum * limitNum),
    meta: {
      page: pageNum,
      limit: limitNum,
      total,
      totalPages: Math.max(1, Math.ceil(total / limitNum)),
    },
  };
}

export async function fetchPublicBlogBySlug(slug) {
  const rows = await fetchCollection("blogs");
  const blog = rows.find((b) => b.slug === slug && b.status === "published");
  if (!blog) throw new Error("Blog post not found");
  return { data: blog };
}

export async function fetchPublicCareers() {
  const rows = await fetchCollection("careers");
  return { data: rows.filter((c) => c.is_active !== false) };
}

export async function fetchPublicCareerById(id) {
  const snap = await getDoc(doc(db, "careers", id));
  if (!snap.exists() || snap.data().is_active === false) {
    throw new Error("Career opening not found");
  }
  return { data: { id: snap.id, ...snap.data() } };
}

export async function submitEnquiry(payload) {
  const values =
    payload instanceof FormData
      ? Object.fromEntries(payload.entries())
      : payload;
  const referenceCode = `EF-ENQ-${Date.now().toString(36).toUpperCase()}`;
  const firestorePayload = {
    reference_code: referenceCode,
    enquiry_type:
      values.enquiryType || (values.productName ? "product_quote" : "general"),
    name: String(values.name || "").trim(),
    company_name: String(values.companyName || "").trim() || null,
    designation: String(values.designation || "").trim() || null,
    email: String(values.email || "").trim(),
    phone: String(values.phone || "").trim(),
    product_category: String(values.productCategory || "").trim() || null,
    product_name: String(values.productName || "").trim() || null,
    industry_name: String(values.industry || "").trim() || null,
    quantity_required: String(values.quantityRequired || "").trim() || null,
    application_details: String(values.applicationDetails || "").trim() || null,
    message: String(values.message || "").trim() || null,
    status: "new",
    created_at: serverTimestamp(),
  };

  let firestoreSaved = false;
  try {
    await addDoc(collection(db, "enquiries"), firestorePayload);
    firestoreSaved = true;
  } catch (error) {
    console.error("Unable to save enquiry to Firestore:", error);
  }

  try {
    const response = await axiosClient.post("/enquiries", payload);
    return {
      ...response,
      data: {
        ...response.data,
        referenceCode: response.data?.referenceCode || referenceCode,
      },
    };
  } catch (error) {
    if (firestoreSaved) {
      return {
        statusCode: 201,
        message:
          "Your enquiry has been received. Our engineering team will contact you shortly.",
        data: { referenceCode },
      };
    }
    throw error;
  }
}

export async function submitBrochureLead(payload) {
  const values =
    payload && typeof payload === "object" && !(payload instanceof FormData)
      ? payload
      : Object.fromEntries(payload.entries());
  const referenceCode = `EF-BRC-${Date.now().toString(36).toUpperCase()}`;
  const firestorePayload = {
    reference_code: referenceCode,
    enquiry_type: "brochure_download",
    name: String(values.name || "").trim(),
    company_name: String(values.companyName || "").trim() || null,
    designation: String(values.designation || "").trim() || null,
    email: String(values.email || "").trim(),
    phone: String(values.phone || "").trim(),
    product_name:
      String(values.productName || "").trim() || "Full Product Catalogue",
    status: "new",
    created_at: serverTimestamp(),
  };

  let firestoreSaved = false;
  try {
    await addDoc(collection(db, "enquiries"), firestorePayload);
    firestoreSaved = true;
  } catch (error) {
    console.error("Unable to save brochure lead to Firestore:", error);
  }

  try {
    const response = await axiosClient.post("/brochures/download", payload);
    return {
      ...response,
      data: {
        ...response.data,
        referenceCode: response.data?.referenceCode || referenceCode,
      },
    };
  } catch (error) {
    if (firestoreSaved) {
      return {
        statusCode: 201,
        message: "Thank you. Your brochure download is ready.",
        data: {
          referenceCode,
          brochureUrl:
            "https://electrofluxpvtltd.com/wp-content/uploads/2024/06/Electro-Flux-Product-Catalogue.pdf",
        },
      };
    }
    throw error;
  }
}

export async function submitJobApplication(formData) {
  return axiosClient.post("/careers/apply", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
}
