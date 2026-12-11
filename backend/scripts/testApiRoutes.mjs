import http from 'http';
import assert from 'assert';
import jwt from 'jsonwebtoken';
import app from '../src/app.js';
import env from '../src/config/env.js';
import { generateEnquiryRef } from '../src/utils/referenceCode.js';

const server = http.createServer(app);

await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const { port } = server.address();
const base = `http://127.0.0.1:${port}/api/v1`;

async function request(path, options = {}) {
  const res = await fetch(`${base}${path}`, options);
  const body = await res.json().catch(() => null);
  return { status: res.status, headers: res.headers, body };
}

try {
  // 1. Helmet security header check + 404 centralized error handler
  const r404 = await request('/does-not-exist');
  assert.strictEqual(r404.status, 404, 'Unknown route should return 404');
  assert.strictEqual(r404.body.success, false);
  assert.ok(r404.headers.get('x-content-type-options') === 'nosniff', 'Helmet headers missing');

  // 2. Request validation check on /auth/login and /enquiries
  const rLoginVal = await request('/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'not-an-email', password: '' }),
  });
  assert.strictEqual(rLoginVal.status, 400, 'Invalid login payload should return 400');
  assert.strictEqual(rLoginVal.body.message, 'Validation failed');

  const rEnqVal = await request('/enquiries', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: '', email: 'bad', phone: '' }),
  });
  assert.strictEqual(rEnqVal.status, 400, 'Invalid enquiry payload should return 400');

  // 3. Auth protection check on /admin/stats & /enquiries (GET)
  const rUnauth = await request('/admin/stats');
  assert.strictEqual(rUnauth.status, 401, 'Unauthenticated admin route should return 401');

  const rUnauthEnq = await request('/enquiries');
  assert.strictEqual(rUnauthEnq.status, 401, 'Unauthenticated GET /enquiries should return 401');

  // 4. Invalid JWT token check
  const rBadJwt = await request('/admin/users', {
    headers: { Authorization: 'Bearer invalid.jwt.token' },
  });
  assert.strictEqual(rBadJwt.status, 401, 'Invalid JWT should return 401');

  // 5. Token structure check (validly signed token without DB row returns 401 or 503 depending on MySQL)
  const fakeToken = jwt.sign({ id: 99999, email: 'test@test.com', role: 'sales_engineer' }, env.jwt.secret);
  const rDbCheck = await request('/admin/users', {
    headers: { Authorization: `Bearer ${fakeToken}` },
  });
  assert.ok([401, 403, 503].includes(rDbCheck.status), `Unexpected status ${rDbCheck.status}`);

  // 6. Brochure download validation & CSV export auth protection
  const rBrcVal = await request('/brochures/download', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: '', email: 'invalid', phone: '' }),
  });
  assert.strictEqual(rBrcVal.status, 400, 'Invalid brochure download payload should return 400');

  const rCsvUnauth = await request('/enquiries/export/csv');
  assert.strictEqual(rCsvUnauth.status, 401, 'Unauthenticated CSV export must return 401');

  // 7. Advanced Features checks (Compare validation, Privacy-controlled view DNT, Analytics auth, Career route ordering)
  const rCmpVal = await request('/products/compare?slugs=single-product');
  assert.strictEqual(rCmpVal.status, 400, 'Compare with fewer than 2 products should return 400');

  const rDntView = await request('/products/test-product/view', {
    method: 'POST',
    headers: { DNT: '1', 'Content-Type': 'application/json' },
    body: JSON.stringify({}),
  });
  assert.strictEqual(rDntView.status, 200, 'DNT product view should return 200');
  assert.strictEqual(rDntView.body?.data?.tracked, false, 'DNT=1 must skip tracking');

  const rAnalyticsUnauth = await request('/admin/analytics');
  assert.strictEqual(rAnalyticsUnauth.status, 401, 'Unauthenticated analytics must return 401');

  const rAppsUnauth = await request('/careers/applications');
  assert.strictEqual(rAppsUnauth.status, 401, 'Unauthenticated /careers/applications must return 401 (not 404)');

  const ref = generateEnquiryRef('EF-ENQ');
  assert.ok(/^EF-ENQ-\d{8}-[A-F0-9]{4}$/.test(ref), `Invalid reference code format: ${ref}`);

  console.log('All Express middleware, validation, Helmet, 404, CSV/brochure, advanced features, and JWT/RBAC security tests passed!');
} finally {
  server.close();
}
