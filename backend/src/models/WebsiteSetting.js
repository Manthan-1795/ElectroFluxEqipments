import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const WebsiteSetting = sequelize.define(
  'WebsiteSetting',
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
    setting_key: { type: DataTypes.STRING(120), allowNull: false, unique: true },
    setting_value: { type: DataTypes.TEXT, allowNull: false },
    group_name: { type: DataTypes.STRING(80), allowNull: false, defaultValue: 'general' },
  },
  { tableName: 'website_settings' }
);

export default WebsiteSetting;
