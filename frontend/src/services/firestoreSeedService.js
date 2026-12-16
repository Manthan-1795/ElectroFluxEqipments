import { addDoc, doc, setDoc, getDocs, collection, query, where } from 'firebase/firestore';
import { db } from '../config/firebase';
import { encryptSettingValue } from '../utils/settingsCrypto';
import { ALL_PRODUCTS } from '../data/productsSeedData';
import { ALL_INDUSTRIES, ALL_SERVICES } from '../data/industriesServicesSeedData';

const CATEGORIES = [
  {
    name: 'Lifting Electromagnets',
    slug: 'lifting-electromagnets',
    short_description:
      'Circular and rectangular electric lifting magnets engineered with IS 4491-1994 steel bodies and Class H DFGC coils for steel mills, foundries, and scrap yards.',
    hero_image_url: 'https://electrofluxpvtltd.com/wp-content/uploads/2024/01/lifting-electromagnets.webp',
    display_order: 1,
    is_active: true,
  },
  {
    name: 'Excavator Electromagnets',
    slug: 'excavator-electromagnets',
    short_description:
      'Heavy-duty excavator and Hydra crane electromagnet attachments for open-yard scrap loading, demolition, and mobile ferrous handling.',
    hero_image_url: 'https://electrofluxpvtltd.com/wp-content/uploads/2024/01/excavator-magnet.webp',
    display_order: 2,
    is_active: true,
  },
  {
    name: 'Conveyor Magnets',
    slug: 'conveyor-magnets',
    short_description:
      'Overband electromagnetic separators, air/oil-cooled suspension magnets, permanent suspension magnets, and magnetic head pulleys for continuous tramp iron removal.',
    hero_image_url: 'https://electrofluxpvtltd.com/wp-content/uploads/2024/01/conveyor-magnets.webp',
    display_order: 3,
    is_active: true,
  },
  {
    name: 'Magnetic Separators',
    slug: 'magnetic-separators',
    short_description:
      'High-intensity drum, roll, grill & housing, and liquid-line magnetic separators protecting downstream crushers, extruders, and process purity.',
    hero_image_url: 'https://electrofluxpvtltd.com/wp-content/uploads/2024/01/magnetic-separators.webp',
    display_order: 4,
    is_active: true,
  },
  {
    name: 'Plate Magnets',
    slug: 'plate-magnets',
    short_description:
      'Plate magnets, double-plate hump magnets for pneumatic chutes, and magnetic floor sweepers for industrial workshops and processing lines.',
    hero_image_url: 'https://electrofluxpvtltd.com/wp-content/uploads/2024/01/plate-magnets.webp',
    display_order: 5,
    is_active: true,
  },
  {
    name: 'Vibrating Equipments',
    slug: 'vibrating-equipments',
    short_description:
      'Gyratory and horizontal screen separators, vibratory furnace chargers, feeders (1–100 TPH), bin vibrators, compaction tables, and vibrating motors.',
    hero_image_url: 'https://electrofluxpvtltd.com/wp-content/uploads/2024/01/vibrating-equipments.webp',
    display_order: 6,
    is_active: true,
  },
];

const HOME_CLIENTS = [
  { id: 'coal-india', company_name: 'Coal India', logo_url: 'https://electrofluxpvtltd.com/wp-content/uploads/2024/02/coal_india_logo-1.png', show_on_home: true, display_order: 1, is_active: true },
  { id: 'nmdc', company_name: 'NMDC', logo_url: 'https://electrofluxpvtltd.com/wp-content/uploads/2024/02/nmdc_logo-1.png', show_on_home: true, display_order: 2, is_active: true },
  { id: 'nlc-india', company_name: 'NLC India', logo_url: 'https://electrofluxpvtltd.com/wp-content/uploads/2024/02/nlc_logo_png.png', show_on_home: true, display_order: 3, is_active: true },
  { id: 'dalmia-bharat', company_name: 'Dalmia Bharat Cements', logo_url: 'https://electrofluxpvtltd.com/wp-content/uploads/2024/02/dalmia_barat_cements_logo-1.png', show_on_home: true, display_order: 4, is_active: true },
  { id: 'chettinad-cement', company_name: 'Chettinad Cement', logo_url: 'https://electrofluxpvtltd.com/wp-content/uploads/2024/02/chettinad-cement-png.png', show_on_home: true, display_order: 5, is_active: true },
  { id: 'india-cements', company_name: 'India Cements', logo_url: 'https://electrofluxpvtltd.com/wp-content/uploads/2024/02/india-cements-logo-1.png', show_on_home: true, display_order: 6, is_active: true },
  { id: 'sembcorp', company_name: 'Sembcorp', logo_url: 'https://electrofluxpvtltd.com/wp-content/uploads/2024/02/sembcorp_logo-1.png', show_on_home: true, display_order: 7, is_active: true },
];

const HOME_FAQS = [
  { id: 'faq-1', scope: 'general', question: 'How do industrial electromagnets work?', answer: 'They generate a magnetic field when electric current passes through coils wound around a metal core. The magnetism stops once the current is switched off.', display_order: 1, is_active: true },
  { id: 'faq-2', scope: 'general', question: 'What products does Electro Flux Equipments manufacture?', answer: 'They manufacture lifting magnets, magnetic separators, suspension magnets, magnetic pulleys, plate magnets, vibratory feeders, vibrating tables, bin vibrators, and gyratory screens.', display_order: 2, is_active: true },
  { id: 'faq-3', scope: 'general', question: 'Can Electro Flux provide customised solutions?', answer: 'Yes, they design and supply customised electromagnets based on specific industry requirements and applications.', display_order: 3, is_active: true },
  { id: 'faq-4', scope: 'general', question: 'What are the key features of Electro Flux equipment?', answer: 'Their equipment is durable, efficient, reliable, built with quality materials, and tailored for continuous industrial use.', display_order: 4, is_active: true },
  { id: 'faq-5', scope: 'general', question: 'Which industries use Electro Flux products?', answer: 'Steel, foundry, recycling, mining, construction, and material handling industries use their products.', display_order: 5, is_active: true },
  { id: 'faq-6', scope: 'general', question: 'What is the use of an electromagnet in industry?', answer: 'Electromagnets are used for lifting heavy ferrous materials, separating metals, sorting scrap, and handling materials safely and efficiently.', display_order: 6, is_active: true },
];

const GALLERY = [
  { id: 'gal-1', title: 'Heavy-Duty Electromagnet Manufacturing', category: 'manufacturing', image_url: 'https://electrofluxpvtltd.com/wp-content/uploads/2024/01/about-image4.webp', alt_text: 'Electro Flux manufacturing unit', display_order: 1, is_active: true },
  { id: 'gal-2', title: 'Precision Fabrication & Testing', category: 'manufacturing', image_url: 'https://electrofluxpvtltd.com/wp-content/uploads/2024/01/about-image3.webp', alt_text: 'Chennai fabrication unit', display_order: 2, is_active: true },
  { id: 'gal-3', title: 'ISO 9001:2015 Quality Assurance', category: 'quality', image_url: 'https://electrofluxpvtltd.com/wp-content/uploads/2024/03/quality-policy.webp', alt_text: 'Quality inspection', display_order: 3, is_active: true },
  { id: 'gal-4', title: 'Circular Magnet Rewinding', category: 'service', image_url: 'https://electrofluxpvtltd.com/wp-content/uploads/2024/04/circular-lifting-electromagnet-service-rewinding.jpg', alt_text: 'Circular magnet rewinding', display_order: 4, is_active: true },
];

const SETTINGS = [
  { setting_key: 'company_name', setting_value: 'Electro Flux Equipments Pvt. Ltd.', group_name: 'general' },
  { setting_key: 'primary_phone', setting_value: '+91 44 2957 0945', group_name: 'contact' },
  { setting_key: 'secondary_phone', setting_value: '+91 44 2957 0946', group_name: 'contact' },
  { setting_key: 'primary_email', setting_value: 'marketing@electrofluxpvtltd.com', group_name: 'contact' },
  { setting_key: 'sales_email', setting_value: 'sales@electrofluxpvtltd.com', group_name: 'contact' },
  { setting_key: 'address', setting_value: 'No. 76A (NP), 11th Street, SIDCO Industrial Estate, Ambattur, Chennai – 600 098, Tamil Nadu, India.', group_name: 'contact' },
];

async function upsertRandomDoc(colName, matchField, matchValue, payload) {
  const q = query(collection(db, colName), where(matchField, '==', matchValue));
  const snap = await getDocs(q);
  if (!snap.empty) {
    const existing = snap.docs[0];
    await setDoc(existing.ref, payload, { merge: true });
    return existing.id;
  }
  const refDoc = await addDoc(collection(db, colName), payload);
  return refDoc.id;
}

export async function seedFirestoreDatabase() {
  const catMap = {};
  for (const cat of CATEGORIES) {
    const catId = await upsertRandomDoc('product_categories', 'slug', cat.slug, cat);
    catMap[cat.slug] = { id: catId, name: cat.name, slug: cat.slug };
  }

  for (const item of ALL_PRODUCTS) {
    const { categorySlug, gallery = [], specs = [], ...productFields } = item;
    const category = catMap[categorySlug] || { id: categorySlug, name: categorySlug, slug: categorySlug };
    const images = (gallery.length ? gallery : [productFields.primary_image_url].filter(Boolean)).map((url, idx) => ({
      id: `${productFields.slug}-img-${idx}`,
      image_url: url,
      alt_text: productFields.name,
      is_primary: idx === 0,
      display_order: idx + 1,
    }));

    const matchedIndustries = ALL_INDUSTRIES.filter((ind) =>
      (ind.product_slugs || []).includes(productFields.slug)
    ).map((ind) => ind.slug);

    const productId = await upsertRandomDoc('products', 'slug', productFields.slug, {
      ...productFields,
      category_id: category.id,
      category_slug: category.slug,
      category,
      route_path: `/products/${category.slug}/${productFields.slug}`,
      images,
      specifications: specs.map((s, idx) => ({ ...s, id: `${productFields.slug}-spec-${idx}` })),
      industry_slugs: matchedIndustries,
      view_count: 0,
      is_active: true,
    });

    if (productFields.brochure_pdf_url) {
      await upsertRandomDoc('brochures', 'product_slug', productFields.slug, {
        product_id: productId,
        product_slug: productFields.slug,
        title: `${productFields.name} Brochure`,
        doc_type: 'brochure',
        file_url: productFields.brochure_pdf_url,
        is_active: true,
      });
    }
  }

  for (const ind of ALL_INDUSTRIES) {
    await upsertRandomDoc('industries', 'slug', ind.slug, { ...ind, is_active: true });
  }

  for (const svc of ALL_SERVICES) {
    await upsertRandomDoc('services', 'slug', svc.slug, { ...svc, is_active: true });
  }

  for (const client of HOME_CLIENTS) {
    await upsertRandomDoc('clients', 'id', client.id, client);
  }

  for (const faq of HOME_FAQS) {
    await upsertRandomDoc('faqs', 'id', faq.id, faq);
  }

  for (const img of GALLERY) {
    await upsertRandomDoc('gallery_images', 'id', img.id, img);
  }

  for (const setting of SETTINGS) {
    const encryptedValue = await encryptSettingValue(setting.setting_value);
    await upsertRandomDoc('website_settings', 'setting_key', setting.setting_key, {
      ...setting,
      setting_value: encryptedValue,
    });
  }

  const snap = await getDocs(collection(db, 'products'));
  return { seededProducts: snap.size };
}
