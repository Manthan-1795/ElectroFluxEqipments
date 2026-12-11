import assert from 'node:assert/strict';
import http from 'node:http';
import app from '../src/app.js';
import { sequelize, Admin, Product, Enquiry } from '../src/models/index.js';
import { hashPassword } from '../src/services/authService.js';

const server = http.createServer(app);
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const { port } = server.address();
const base = `http://127.0.0.1:${port}/api/v1`;

let tempAdminId = null;
let tempEnquiryId = null;

try {
  await sequelize.authenticate();

  // 1. Health & Public APIs
  const health = await fetch(`${base}/health`).then((r) => r.json());
  assert.equal(health.success, true);

  const home = await fetch(`${base}/public/home`).then((r) => r.json());
  assert.equal(home.success, true);
  assert.equal(home.data.categories.length, 6);
  assert.equal(home.data.industries.length, 11);
  assert.equal(home.data.services.length, 7);

  const productsRes = await fetch(`${base}/products?limit=50`).then((r) => r.json());
  assert.equal(productsRes.success, true);
  assert.equal(productsRes.meta.total, 22);

  const slug1 = productsRes.data[0].slug;
  const slug2 = productsRes.data[1].slug;

  // 2. Compare & Product Finder
  const cmpRes = await fetch(`${base}/products/compare?slugs=${slug1},${slug2}`).then((r) => r.json());
  assert.equal(cmpRes.success, true);
  assert.equal(cmpRes.data.products.length, 2);

  const finderRes = await fetch(`${base}/product-finder`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      industry: 'steel',
      material: 'ferrous_scrap',
      functionType: 'lifting',
      application: 'scrap yard',
      operatingRequirement: 'heavy_duty_continuous',
    }),
  }).then((r) => r.json());
  assert.equal(finderRes.success, true);
  assert.ok(finderRes.data.recommendations.length > 0);

  // 3. Privacy-safe view tracking
  const beforeProd = await Product.findOne({ where: { slug: slug1 } });
  const prevViews = Number(beforeProd.view_count || 0);
  const viewRes = await fetch(`${base}/products/${slug1}/view`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({}),
  }).then((r) => r.json());
  assert.equal(viewRes.data.tracked, true);
  const afterProd = await Product.findOne({ where: { slug: slug1 } });
  assert.equal(Number(afterProd.view_count), prevViews + 1);
  await afterProd.update({ view_count: prevViews });

  // 4. Other Public Endpoints
  for (const ep of ['/industries', '/services', '/blogs', '/careers', '/brochures', '/gallery', '/faqs', '/settings']) {
    const res = await fetch(`${base}${ep}`);
    assert.equal(res.status, 200, `Expected 200 on ${ep}`);
  }

  // 5. Enquiry Submission -> Admin Login -> Admin Stats/Analytics/Enquiry Update/CSV Export
  const enqRes = await fetch(`${base}/enquiries`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'E2E Test Engineer',
      email: 'e2e@example.com',
      phone: '+91 9876543210',
      companyName: 'Test Steel Works',
      productName: productsRes.data[0].name,
      message: 'Automated E2E verification enquiry',
    }),
  }).then((r) => r.json());
  assert.equal(enqRes.success, true);
  tempEnquiryId = enqRes.data.id;

  const tempEmail = `e2e_admin_${Date.now()}@electroflux.test`;
  const tempPass = 'E2eVerifyPass!2026';
  const tempAdmin = await Admin.create({
    name: 'E2E Temp Admin',
    email: tempEmail,
    password_hash: await hashPassword(tempPass),
    role: 'super_admin',
    is_active: true,
  });
  tempAdminId = tempAdmin.id;

  const loginRes = await fetch(`${base}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: tempEmail, password: tempPass }),
  }).then((r) => r.json());
  assert.equal(loginRes.success, true);
  const token = loginRes.data.token;

  const statsRes = await fetch(`${base}/admin/stats`, {
    headers: { Authorization: `Bearer ${token}` },
  }).then((r) => r.json());
  assert.equal(statsRes.success, true);
  assert.equal(statsRes.data.totalProducts, 22);
  assert.equal(statsRes.data.totalCategories, 6);

  const analyticsRes = await fetch(`${base}/admin/analytics`, {
    headers: { Authorization: `Bearer ${token}` },
  }).then((r) => r.json());
  assert.equal(analyticsRes.success, true);
  assert.ok(Array.isArray(analyticsRes.data.mostViewedProducts));

  const patchEnq = await fetch(`${base}/enquiries/${tempEnquiryId}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ status: 'in_progress', note: 'Verified via E2E' }),
  }).then((r) => r.json());
  assert.equal(patchEnq.success, true);

  const csvRes = await fetch(`${base}/enquiries/export/csv`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  assert.equal(csvRes.status, 200);

  console.log('LIVE MySQL + Express E2E verification passed for all public, advanced, enquiry, and admin endpoints!');
} finally {
  if (tempEnquiryId) await Enquiry.destroy({ where: { id: tempEnquiryId } }).catch(() => null);
  if (tempAdminId) await Admin.destroy({ where: { id: tempAdminId } }).catch(() => null);
  server.close();
  await sequelize.close();
}
