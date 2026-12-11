import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const EnquiryNote = sequelize.define(
  'EnquiryNote',
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
    enquiry_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    admin_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },
    note: { type: DataTypes.TEXT, allowNull: false },
  },
  { tableName: 'enquiry_notes' }
);

export default EnquiryNote;
