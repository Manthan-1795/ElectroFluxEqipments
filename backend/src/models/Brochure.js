import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const Brochure = sequelize.define(
  'Brochure',
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
    product_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },
    title: { type: DataTypes.STRING(200), allowNull: false },
    doc_type: {
      type: DataTypes.ENUM('brochure', 'manual', 'technical_document', 'catalogue'),
      allowNull: false,
      defaultValue: 'brochure',
    },
    file_url: { type: DataTypes.STRING(500), allowNull: false },
    is_active: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
  },
  { tableName: 'brochures' }
);

export default Brochure;
