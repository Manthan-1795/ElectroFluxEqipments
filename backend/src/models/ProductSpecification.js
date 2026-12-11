import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const ProductSpecification = sequelize.define(
  'ProductSpecification',
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
    product_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    series_group: { type: DataTypes.STRING(120), allowNull: true },
    model_name: { type: DataTypes.STRING(100), allowNull: false },
    spec_attributes_json: { type: DataTypes.JSON, allowNull: false },
    display_order: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
  },
  { tableName: 'product_specifications' }
);

export default ProductSpecification;
