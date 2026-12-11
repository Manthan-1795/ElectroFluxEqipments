import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const Industry = sequelize.define(
  'Industry',
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
    name: { type: DataTypes.STRING(150), allowNull: false },
    slug: { type: DataTypes.STRING(160), allowNull: false, unique: true },
    hero_title: { type: DataTypes.STRING(255), allowNull: true },
    description: { type: DataTypes.TEXT, allowNull: true },
    overview: { type: DataTypes.TEXT, allowNull: true },
    requirements_json: { type: DataTypes.JSON, allowNull: true },
    applications_json: { type: DataTypes.JSON, allowNull: true },
    why_choose_json: { type: DataTypes.JSON, allowNull: true },
    images_json: { type: DataTypes.JSON, allowNull: true },
    faqs_json: { type: DataTypes.JSON, allowNull: true },
    icon_name: { type: DataTypes.STRING(60), allowNull: true },
    equipment_count: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    meta_title: { type: DataTypes.STRING(180), allowNull: true },
    meta_description: { type: DataTypes.STRING(320), allowNull: true },
    display_order: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    is_active: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
  },
  { tableName: 'industries' }
);

export default Industry;
