import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const Client = sequelize.define(
  'Client',
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
    company_name: { type: DataTypes.STRING(160), allowNull: false },
    logo_url: { type: DataTypes.STRING(500), allowNull: false },
    show_on_home: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    display_order: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    is_active: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
  },
  { tableName: 'clients' }
);

export default Client;
