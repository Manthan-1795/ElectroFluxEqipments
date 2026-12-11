import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const Testimonial = sequelize.define(
  'Testimonial',
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
    client_name: { type: DataTypes.STRING(120), allowNull: false },
    designation: { type: DataTypes.STRING(120), allowNull: true },
    company_name: { type: DataTypes.STRING(160), allowNull: true },
    quote: { type: DataTypes.TEXT, allowNull: false },
    is_featured: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
    is_active: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
  },
  { tableName: 'testimonials' }
);

export default Testimonial;
