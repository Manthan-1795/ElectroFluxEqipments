import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const Career = sequelize.define(
  'Career',
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
    title: { type: DataTypes.STRING(180), allowNull: false },
    department: { type: DataTypes.STRING(120), allowNull: true },
    location: { type: DataTypes.STRING(150), allowNull: false, defaultValue: 'Chennai, Tamil Nadu' },
    employment_type: { type: DataTypes.STRING(80), allowNull: false, defaultValue: 'Full-Time' },
    description: { type: DataTypes.TEXT, allowNull: true },
    is_active: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
  },
  { tableName: 'careers' }
);

export default Career;
