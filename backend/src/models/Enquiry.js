import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const Enquiry = sequelize.define(
  'Enquiry',
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
    reference_code: { type: DataTypes.STRING(40), allowNull: false, unique: true },
    product_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },
    assigned_admin_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },
    product_category: { type: DataTypes.STRING(150), allowNull: true },
    product_name: { type: DataTypes.STRING(180), allowNull: true },
    industry_name: { type: DataTypes.STRING(150), allowNull: true },
    quantity_required: { type: DataTypes.STRING(80), allowNull: true },
    application_details: { type: DataTypes.TEXT, allowNull: true },
    enquiry_type: {
      type: DataTypes.ENUM('general', 'product_quote', 'brochure_download', 'industry_quote', 'service_repair'),
      allowNull: false,
      defaultValue: 'general',
    },
    name: { type: DataTypes.STRING(120), allowNull: false },
    company_name: { type: DataTypes.STRING(160), allowNull: true },
    designation: { type: DataTypes.STRING(120), allowNull: true },
    email: { type: DataTypes.STRING(180), allowNull: false },
    phone: { type: DataTypes.STRING(40), allowNull: false },
    message: { type: DataTypes.TEXT, allowNull: true },
    service_details_json: { type: DataTypes.JSON, allowNull: true },
    attachment_urls_json: { type: DataTypes.JSON, allowNull: true },
    status: {
      type: DataTypes.ENUM('new', 'contacted', 'in_progress', 'quoted', 'closed'),
      allowNull: false,
      defaultValue: 'new',
    },
  },
  {
    tableName: 'enquiries',
    indexes: [{ fields: ['status'] }, { fields: ['enquiry_type'] }, { fields: ['reference_code'] }],
  }
);

export default Enquiry;
