import {
  sequelize,
  Admin,
  ProductCategory,
  Product,
  ProductImage,
  Brochure,
  ProductSpecification,
  Industry,
  IndustryProduct,
  Service,
  Client,
  Faq,
  GalleryImage,
  WebsiteSetting,
} from '../models/index.js';
import { hashPassword } from '../services/authService.js';
import { ALL_PRODUCTS } from './productsSeedData.js';
import { ALL_INDUSTRIES, ALL_SERVICES } from './industriesServicesSeedData.js';

const CATEGORIES = [
  {
    name: 'Lifting Electromagnets',
    slug: 'lifting-electromagnets',
    short_description:
      'Circular and rectangular electric lifting magnets engineered with IS 4491-1994 steel bodies and Class H DFGC coils for steel mills, foundries, and scrap yards.',
    hero_image_url: 'https://electrofluxpvtltd.com/wp-content/uploads/2024/01/lifting-electromagnets.webp',
    display_order: 1,
  },
  {
    name: 'Excavator Electromagnets',
    slug: 'excavator-electromagnets',
    short_description:
      'Heavy-duty excavator and Hydra crane electromagnet attachments for open-yard scrap loading, demolition, and mobile ferrous handling.',
    hero_image_url: 'https://electrofluxpvtltd.com/wp-content/uploads/2024/01/excavator-magnet.webp',
    display_order: 2,
  },
  {
    name: 'Conveyor Magnets',
    slug: 'conveyor-magnets',
    short_description:
      'Overband electromagnetic separators, air/oil-cooled suspension magnets, permanent suspension magnets, and magnetic head pulleys for continuous tramp iron removal.',
    hero_image_url: 'https://electrofluxpvtltd.com/wp-content/uploads/2024/01/conveyor-magnets.webp',
    display_order: 3,
  },
  {
    name: 'Magnetic Separators',
    slug: 'magnetic-separators',
    short_description:
      'High-intensity drum, roll, grill & housing, and liquid-line magnetic separators protecting downstream crushers, extruders, and process purity.',
    hero_image_url: 'https://electrofluxpvtltd.com/wp-content/uploads/2024/01/magnetic-separators.webp',
    display_order: 4,
  },
  {
    name: 'Plate Magnets',
    slug: 'plate-magnets',
    short_description:
      'Plate magnets, double-plate hump magnets for pneumatic chutes, and magnetic floor sweepers for industrial workshops and processing lines.',
    hero_image_url: 'https://electrofluxpvtltd.com/wp-content/uploads/2024/01/plate-magnets.webp',
    display_order: 5,
  },
  {
    name: 'Vibrating Equipments',
    slug: 'vibrating-equipments',
    short_description:
      'Gyratory and horizontal screen separators, vibratory furnace chargers, feeders (1–100 TPH), bin vibrators, compaction tables, and vibrating motors.',
    hero_image_url: 'https://electrofluxpvtltd.com/wp-content/uploads/2024/01/vibrating-equipments.webp',
    display_order: 6,
  },
];

const INDUSTRIES = [
  { name: 'Steel Industries', slug: 'steel', description: 'Scrap yard loading, billet and bloom handling, and furnace charging support for continuous steel plant duty.', icon_name: 'Hammer', equipment_count: 4, display_order: 1 },
  { name: 'Foundries', slug: 'foundry', description: 'High-temperature scrap handling, sand tramp iron removal, slag recovery, and furnace charging systems.', icon_name: 'Flame', equipment_count: 6, display_order: 2 },
  { name: 'Scrap Industries', slug: 'scrap', description: 'Rugged circular, rectangular, excavator, and Hydra magnets for rapid bulk scrap sorting and loading.', icon_name: 'Recycle', equipment_count: 5, display_order: 3 },
  { name: 'Captive Power Plants', slug: 'captive-power-plants', description: '24x7 tramp iron removal on coal and biomass conveyors to protect crushers, pulverizers, and boilers.', icon_name: 'Zap', equipment_count: 3, display_order: 4 },
  { name: 'Coal Industry', slug: 'coal', description: 'Heavy-duty suspension and overband separators for coal mines, CHPs, and thermal power stations.', icon_name: 'Mountain', equipment_count: 3, display_order: 5 },
  { name: 'Mineral Beneficiation Plant', slug: 'mineral-beneficiation', description: 'Ore tramp iron extraction and magnetic mineral recovery in dusty, abrasive processing lines.', icon_name: 'Gem', equipment_count: 4, display_order: 6 },
  { name: 'Sugar Plants', slug: 'sugar', description: 'Cane and bagasse conveyor magnetic protection safeguarding shredders, mills, and co-gen boilers.', icon_name: 'Factory', equipment_count: 6, display_order: 7 },
  { name: 'Cement Industries', slug: 'cement', description: 'Limestone, clinker, and coal tramp iron separation protecting raw mills and clinker grinders.', icon_name: 'Building2', equipment_count: 4, display_order: 8 },
  { name: 'Recycling Industry', slug: 'recycling', description: 'Ferrous recovery and shredder protection for MSW, C&D waste, and Waste-to-Energy facilities.', icon_name: 'RefreshCw', equipment_count: 6, display_order: 9 },
  { name: 'Plastic Industry', slug: 'plastic', description: 'Precision ferrous contamination removal from granules and flakes to protect extruders and molds.', icon_name: 'Layers', equipment_count: 5, display_order: 10 },
  { name: 'Food Processing Industry', slug: 'food-processing', description: 'Hygienic SS 304/316 magnetic separation and screening for grain, flour, and spice processing.', icon_name: 'Wheat', equipment_count: 5, display_order: 11 },
];

const SERVICES = [
  { name: 'Circular & Rectangular Lifting Magnet Rewinding', slug: 'lifting-magnet-rewinding', category: 'lifting_repair', description: 'Complete magnet opening, burned coil removal, body cleaning, Class H DFGC coil replacement, vacuum insulation formulation, painting, and testing.', display_order: 1 },
  { name: 'Overband & Suspension Magnet Repair (Air / Oil Cooled)', slug: 'separator-magnet-repair', category: 'separator_repair', description: 'Coil rewinding, oil/air cooling restoration, and mechanical refurbishment for both Electro Flux and third-party conveyor magnets.', display_order: 2 },
  { name: 'On-Site Electromagnet Service & Repair', slug: 'on-site-service', category: 'on_site', description: 'Coils, spares, and accessories shipped directly to your plant—eliminating dual transportation costs with a 2-week turnaround.', display_order: 3 },
  { name: 'In-Works Factory Overhaul (Chennai)', slug: 'in-works-overhaul', category: 'in_works', description: 'Full factory refurbishment at our Ambattur works backed by a 1-year service warranty and site commissioning.', display_order: 4 },
];

const HOME_CLIENTS = [
  { company_name: 'Coal India', logo_url: 'https://electrofluxpvtltd.com/wp-content/uploads/2024/02/coal_india_logo-1.png', show_on_home: true, display_order: 1 },
  { company_name: 'NMDC', logo_url: 'https://electrofluxpvtltd.com/wp-content/uploads/2024/02/nmdc_logo-1.png', show_on_home: true, display_order: 2 },
  { company_name: 'NLC India', logo_url: 'https://electrofluxpvtltd.com/wp-content/uploads/2024/02/nlc_logo_png.png', show_on_home: true, display_order: 3 },
  { company_name: 'Dalmia Bharat Cements', logo_url: 'https://electrofluxpvtltd.com/wp-content/uploads/2024/02/dalmia_barat_cements_logo-1.png', show_on_home: true, display_order: 4 },
  { company_name: 'Chettinad Cement', logo_url: 'https://electrofluxpvtltd.com/wp-content/uploads/2024/02/chettinad-cement-png.png', show_on_home: true, display_order: 5 },
  { company_name: 'India Cements', logo_url: 'https://electrofluxpvtltd.com/wp-content/uploads/2024/02/india-cements-logo-1.png', show_on_home: true, display_order: 6 },
  { company_name: 'Sembcorp', logo_url: 'https://electrofluxpvtltd.com/wp-content/uploads/2024/02/sembcorp_logo-1.png', show_on_home: true, display_order: 7 },
];

const HOME_FAQS = [
  { scope: 'general', question: 'How do industrial electromagnets work?', answer: 'They generate a magnetic field when electric current passes through coils wound around a metal core. The magnetism stops once the current is switched off.', display_order: 1 },
  { scope: 'general', question: 'What products does Electro Flux Equipments manufacture?', answer: 'They manufacture lifting magnets, magnetic separators, suspension magnets, magnetic pulleys, plate magnets, vibratory feeders, vibrating tables, bin vibrators, and gyratory screens.', display_order: 2 },
  { scope: 'general', question: 'Can Electro Flux provide customised solutions?', answer: 'Yes, they design and supply customised electromagnets based on specific industry requirements and applications.', display_order: 3 },
  { scope: 'general', question: 'What are the key features of Electro Flux equipment?', answer: 'Their equipment is durable, efficient, reliable, built with quality materials, and tailored for continuous industrial use.', display_order: 4 },
  { scope: 'general', question: 'Which industries use Electro Flux products?', answer: 'Steel, foundry, recycling, mining, construction, and material handling industries use their products.', display_order: 5 },
  { scope: 'general', question: 'What is the use of an electromagnet in industry?', answer: 'Electromagnets are used for lifting heavy ferrous materials, separating metals, sorting scrap, and handling materials safely and efficiently.', display_order: 6 },
];

const SETTINGS = [
  { setting_key: 'corporate_address', setting_value: 'No. 76A (NP), 11th Street, SIDCO Industrial Estate, Ambattur, Chennai – 600 098, Tamil Nadu, India.', group_name: 'contact' },
  { setting_key: 'factory_address', setting_value: 'No. 31A/22, 4th Cross Main Road, North Sector, SIDCO Industrial Estate, Ambattur, Chennai – 600 098, Tamil Nadu, India.', group_name: 'contact' },
  { setting_key: 'phones', setting_value: JSON.stringify(['+91 44 2957 0945', '+91 44 2957 0946', '044 4218 9128 / 29']), group_name: 'contact' },
  { setting_key: 'emails', setting_value: JSON.stringify(['sales@electrofluxpvtltd.com', 'marketing@electrofluxpvtltd.com']), group_name: 'contact' },
];

async function seed() {
  try {
    await sequelize.authenticate();
    await sequelize.sync({ alter: true });

    for (const cat of CATEGORIES) {
      await ProductCategory.upsert(cat);
    }

    const catMap = {};
    const allCats = await ProductCategory.findAll();
    allCats.forEach((c) => {
      catMap[c.slug] = c.id;
    });

    for (const item of ALL_PRODUCTS) {
      const { categorySlug, gallery = [], specs = [], ...productFields } = item;
      const categoryId = catMap[categorySlug];
      const routePath = `/products/${categorySlug}/${productFields.slug}`;

      await Product.upsert({
        ...productFields,
        category_id: categoryId,
        route_path: routePath,
      });

      const savedProduct = await Product.findOne({ where: { slug: productFields.slug } });

      if (gallery.length > 0) {
        await ProductImage.destroy({ where: { product_id: savedProduct.id } });
        await ProductImage.bulkCreate(
          gallery.map((url, idx) => ({
            product_id: savedProduct.id,
            image_url: url,
            alt_text: `${savedProduct.name} view ${idx + 1}`,
            is_primary: idx === 0,
            display_order: idx + 1,
          }))
        );
      }

      if (productFields.brochure_pdf_url) {
        await Brochure.destroy({ where: { product_id: savedProduct.id } });
        await Brochure.create({
          product_id: savedProduct.id,
          title: `${savedProduct.name} Technical Brochure`,
          file_url: productFields.brochure_pdf_url,
          is_active: true,
        });
      }

      await ProductSpecification.destroy({ where: { product_id: savedProduct.id } });
      if (specs.length > 0) {
        await ProductSpecification.bulkCreate(
          specs.map((s, idx) => ({
            ...s,
            product_id: savedProduct.id,
            display_order: idx + 1,
          }))
        );
      }
    }

    const prodMap = {};
    const allProds = await Product.findAll();
    allProds.forEach((p) => {
      prodMap[p.slug] = p.id;
    });

    for (const ind of ALL_INDUSTRIES) {
      const { recommendedProductSlugs = [], ...indFields } = ind;
      await Industry.upsert({
        ...indFields,
        equipment_count: recommendedProductSlugs.length,
      });
      const savedInd = await Industry.findOne({ where: { slug: indFields.slug } });
      await IndustryProduct.destroy({ where: { industry_id: savedInd.id } });
      const links = recommendedProductSlugs
        .filter((s) => prodMap[s])
        .map((s, idx) => ({
          industry_id: savedInd.id,
          product_id: prodMap[s],
          display_order: idx + 1,
        }));
      if (links.length > 0) {
        await IndustryProduct.bulkCreate(links);
      }
    }

    for (const svc of ALL_SERVICES) {
      await Service.upsert(svc);
    }

    if ((await Client.count()) === 0) await Client.bulkCreate(HOME_CLIENTS);
    if ((await Faq.count()) === 0) await Faq.bulkCreate(HOME_FAQS);
    if ((await GalleryImage.count()) === 0) {
      await GalleryImage.bulkCreate([
        { title: 'Heavy-Duty Electromagnet Manufacturing', category: 'manufacturing', image_url: 'https://electrofluxpvtltd.com/wp-content/uploads/2024/01/about-image4.webp', alt_text: 'Electro Flux manufacturing unit', display_order: 1 },
        { title: 'Precision Fabrication & Testing', category: 'manufacturing', image_url: 'https://electrofluxpvtltd.com/wp-content/uploads/2024/01/about-image3.webp', alt_text: 'Chennai fabrication unit', display_order: 2 },
        { title: 'ISO 9001:2015 Quality Assurance', category: 'quality', image_url: 'https://electrofluxpvtltd.com/wp-content/uploads/2024/03/quality-policy.webp', alt_text: 'Quality inspection', display_order: 3 },
        { title: 'Circular Magnet Rewinding', category: 'service', image_url: 'https://electrofluxpvtltd.com/wp-content/uploads/2024/04/circular-lifting-electromagnet-service-rewinding.jpg', alt_text: 'Circular magnet rewinding', display_order: 4 },
      ]);
    }
    for (const s of SETTINGS) await WebsiteSetting.upsert(s);

    if (process.env.ADMIN_INIT_EMAIL && process.env.ADMIN_INIT_PASSWORD) {
      const existingAdmin = await Admin.findOne({ where: { email: process.env.ADMIN_INIT_EMAIL } });
      if (!existingAdmin) {
        await Admin.create({
          name: 'Electro Flux Super Admin',
          email: process.env.ADMIN_INIT_EMAIL,
          password_hash: await hashPassword(process.env.ADMIN_INIT_PASSWORD),
          role: 'super_admin',
        });
      }
    }

    console.log(`Seeded ${CATEGORIES.length} categories and ${ALL_PRODUCTS.length} products into MySQL.`);
    process.exit(0);
  } catch (err) {
    console.error('Seed failed:', err.message);
    process.exit(1);
  }
}

seed();
