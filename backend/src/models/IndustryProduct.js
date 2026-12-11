import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const IndustryProduct = sequelize.define(
  'IndustryProduct',
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
    industry_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    product_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    display_order: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
  },
  {
    tableName: 'industry_products',
    indexes: [{ unique: true, fields: ['industry_id', 'product_id'] }],
  }
);

export default IndustryProduct;
