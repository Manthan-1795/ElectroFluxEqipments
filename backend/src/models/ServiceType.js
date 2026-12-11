import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const ServiceType = sequelize.define(
  'ServiceType',
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
    name: { type: DataTypes.STRING(180), allowNull: false },
    slug: { type: DataTypes.STRING(190), allowNull: false, unique: true },
    category: {
      type: DataTypes.ENUM('lifting_repair', 'separator_repair', 'on_site', 'in_works'),
      allowNull: false,
      defaultValue: 'lifting_repair',
    },
    description: { type: DataTypes.TEXT, allowNull: true },
    display_order: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    is_active: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
  },
  { tableName: 'service_types' }
);

export default ServiceType;
