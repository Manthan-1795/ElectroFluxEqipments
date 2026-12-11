import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const Faq = sequelize.define(
  'Faq',
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
    scope: {
      type: DataTypes.ENUM('general', 'product', 'industry', 'service'),
      allowNull: false,
      defaultValue: 'general',
    },
    question: { type: DataTypes.STRING(500), allowNull: false },
    answer: { type: DataTypes.TEXT, allowNull: false },
    display_order: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    is_active: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
  },
  { tableName: 'faqs' }
);

export default Faq;
