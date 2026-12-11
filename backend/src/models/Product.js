import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const Product = sequelize.define(
  'Product',
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
    category_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    name: { type: DataTypes.STRING(180), allowNull: false },
    slug: { type: DataTypes.STRING(190), allowNull: false, unique: true },
    route_path: { type: DataTypes.STRING(255), allowNull: false },
    short_description: { type: DataTypes.TEXT, allowNull: true },
    introduction: { type: DataTypes.TEXT, allowNull: true },
    working_principle: { type: DataTypes.TEXT, allowNull: true },
    features_json: { type: DataTypes.JSON, allowNull: true },
    applications_json: { type: DataTypes.JSON, allowNull: true },
    configurations_json: { type: DataTypes.JSON, allowNull: true },
    faqs_json: { type: DataTypes.JSON, allowNull: true },
    primary_image_url: { type: DataTypes.STRING(500), allowNull: true },
    brochure_pdf_url: { type: DataTypes.STRING(500), allowNull: true },
    youtube_demo_url: { type: DataTypes.STRING(300), allowNull: true },
    view_count: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, defaultValue: 0 },
    display_order: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    is_featured: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    is_active: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
  },
  { tableName: 'products' }
);

export default Product;
