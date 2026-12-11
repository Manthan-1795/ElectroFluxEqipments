import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const Service = sequelize.define(
  'Service',
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
    name: { type: DataTypes.STRING(180), allowNull: false },
    slug: { type: DataTypes.STRING(190), allowNull: false, unique: true },
    category: {
      type: DataTypes.ENUM('lifting_repair', 'separator_repair', 'on_site', 'in_works', 'inspection'),
      allowNull: false,
      defaultValue: 'lifting_repair',
    },
    description: { type: DataTypes.TEXT, allowNull: true },
    overview: { type: DataTypes.TEXT, allowNull: true },
    problem_identification: { type: DataTypes.TEXT, allowNull: true },
    workflow_steps_json: { type: DataTypes.JSON, allowNull: true },
    benefits_json: { type: DataTypes.JSON, allowNull: true },
    images_json: { type: DataTypes.JSON, allowNull: true },
    display_order: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    is_active: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
  },
  { tableName: 'services' }
);

export default Service;
