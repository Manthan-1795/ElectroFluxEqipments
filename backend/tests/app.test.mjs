import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import app from '../src/app.js';
import {
  ProductCategory,
  Product,
  ProductImage,
  ProductSpecification,
  Industry,
  Service,
  Enquiry,
  EnquiryNote,
  Career,
  JobApplication,
  Blog,
  Brochure,
  Admin,
} from '../src/models/index.js';
import { hashPassword, comparePassword, signAdminToken } from '../src/services/authService.js';

describe('Electro Flux Backend Models, Relationships, Auth & API', () => {
  let server;
  let baseUrl;

  before(async () => {
    server = http.createServer(app);
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const { port } = server.address();
    baseUrl = `http://127.0.0.1:${port}/api/v1`;
  });

  after(() => {
    server?.close();
  });

  it('defines all required Sequelize models and associations', () => {
    assert.ok(ProductCategory.associations.products);
    assert.ok(Product.associations.category);
    assert.ok(Product.associations.images);
    assert.ok(Product.associations.specifications);
    assert.ok(Product.associations.brochures);
    assert.ok(Product.associations.industries);
    assert.ok(Industry.associations.recommendedProducts);
    assert.ok(Enquiry.associations.notes);
    assert.ok(Enquiry.associations.product);
    assert.ok(Career.associations.applications);
    assert.ok(JobApplication.associations.career);
    assert.ok(Blog.associations.author);
    assert.ok(Admin.associations.assignedEnquiries);
    assert.ok(Service);
    assert.ok(Brochure);
    assert.ok(EnquiryNote);
  });

  it('includes view_count on Product and doc_type on Brochure', () => {
    assert.ok(Product.rawAttributes.view_count, 'Product should have view_count attribute');
    assert.ok(Brochure.rawAttributes.doc_type, 'Brochure should have doc_type attribute');
  });

  it('hashes and verifies passwords using bcrypt and signs JWT tokens', async () => {
    const hash = await hashPassword('ElectroFlux@2026');
    assert.notEqual(hash, 'ElectroFlux@2026');
    const valid = await comparePassword('ElectroFlux@2026', hash);
    assert.equal(valid, true);
    const invalid = await comparePassword('WrongPass', hash);
    assert.equal(invalid, false);

    const token = signAdminToken({ id: 1, email: 'admin@electroflux.test', role: 'super_admin' });
    assert.equal(typeof token, 'string');
    assert.equal(token.split('.').length, 3);
  });

  it('validates public and protected endpoints properly', async () => {
    const res404 = await fetch(`${baseUrl}/non-existent-route`);
    assert.equal(res404.status, 404);

    const resAuth = await fetch(`${baseUrl}/admin/stats`);
    assert.equal(resAuth.status, 401);

    const resAnalytics = await fetch(`${baseUrl}/admin/analytics`);
    assert.equal(resAnalytics.status, 401);

    const resCompare = await fetch(`${baseUrl}/products/compare?slugs=only-one`);
    assert.equal(resCompare.status, 400);

    const resDnt = await fetch(`${baseUrl}/products/test-magnet/view`, {
      method: 'POST',
      headers: { DNT: '1', 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });
    assert.equal(resDnt.status, 200);
    const dntJson = await resDnt.json();
    assert.equal(dntJson.data.tracked, false);
  });
});
