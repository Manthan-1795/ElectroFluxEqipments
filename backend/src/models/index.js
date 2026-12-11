import sequelize from '../config/database.js';
import Admin from './Admin.js';
import User from './User.js';
import ProductCategory from './ProductCategory.js';
import Product from './Product.js';
import ProductImage from './ProductImage.js';
import ProductSpecification from './ProductSpecification.js';
import Industry from './Industry.js';
import IndustryProduct from './IndustryProduct.js';
import Service from './Service.js';
import Enquiry from './Enquiry.js';
import EnquiryNote from './EnquiryNote.js';
import Client from './Client.js';
import Testimonial from './Testimonial.js';
import Blog from './Blog.js';
import Career from './Career.js';
import JobApplication from './JobApplication.js';
import Brochure from './Brochure.js';
import Faq from './Faq.js';
import WebsiteSetting from './WebsiteSetting.js';
import GalleryImage from './GalleryImage.js';

// ProductCategory <-> Product
ProductCategory.hasMany(Product, { foreignKey: 'category_id', as: 'products' });
Product.belongsTo(ProductCategory, { foreignKey: 'category_id', as: 'category' });

// Product <-> ProductImage, Brochure, ProductSpecification
Product.hasMany(ProductImage, { foreignKey: 'product_id', as: 'images', onDelete: 'CASCADE' });
ProductImage.belongsTo(Product, { foreignKey: 'product_id', as: 'product' });

Product.hasMany(Brochure, { foreignKey: 'product_id', as: 'brochures', onDelete: 'SET NULL' });
Brochure.belongsTo(Product, { foreignKey: 'product_id', as: 'product' });

Product.hasMany(ProductSpecification, { foreignKey: 'product_id', as: 'specifications', onDelete: 'CASCADE' });
ProductSpecification.belongsTo(Product, { foreignKey: 'product_id', as: 'product' });

// Industry <-> Product (Many-to-Many)
Industry.belongsToMany(Product, {
  through: IndustryProduct,
  foreignKey: 'industry_id',
  otherKey: 'product_id',
  as: 'recommendedProducts',
});
Product.belongsToMany(Industry, {
  through: IndustryProduct,
  foreignKey: 'product_id',
  otherKey: 'industry_id',
  as: 'industries',
});

// Enquiries & EnquiryNotes
Product.hasMany(Enquiry, { foreignKey: 'product_id', as: 'enquiries', onDelete: 'SET NULL' });
Enquiry.belongsTo(Product, { foreignKey: 'product_id', as: 'product' });

Admin.hasMany(Enquiry, { foreignKey: 'assigned_admin_id', as: 'assignedEnquiries', onDelete: 'SET NULL' });
Enquiry.belongsTo(Admin, { foreignKey: 'assigned_admin_id', as: 'assignee' });

Enquiry.hasMany(EnquiryNote, { foreignKey: 'enquiry_id', as: 'notes', onDelete: 'CASCADE' });
EnquiryNote.belongsTo(Enquiry, { foreignKey: 'enquiry_id', as: 'enquiry' });

Admin.hasMany(EnquiryNote, { foreignKey: 'admin_id', as: 'enquiryNotes', onDelete: 'SET NULL' });
EnquiryNote.belongsTo(Admin, { foreignKey: 'admin_id', as: 'author' });

// Blogs <-> Admin
Admin.hasMany(Blog, { foreignKey: 'author_id', as: 'blogs', onDelete: 'SET NULL' });
Blog.belongsTo(Admin, { foreignKey: 'author_id', as: 'author' });

// Careers <-> JobApplication
Career.hasMany(JobApplication, { foreignKey: 'career_id', as: 'applications', onDelete: 'SET NULL' });
JobApplication.belongsTo(Career, { foreignKey: 'career_id', as: 'career' });

export {
  sequelize,
  Admin,
  User,
  ProductCategory,
  ProductCategory as Category,
  Product,
  ProductImage,
  ProductSpecification,
  Industry,
  IndustryProduct,
  Service,
  Service as ServiceType,
  Enquiry,
  EnquiryNote,
  Client,
  Testimonial,
  Blog,
  Career,
  JobApplication,
  Brochure,
  Faq,
  WebsiteSetting,
  WebsiteSetting as SiteSetting,
  GalleryImage,
};
