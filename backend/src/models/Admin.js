import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const Admin = sequelize.define(
  'Admin',
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
    name: { type: DataTypes.STRING(120), allowNull: false },
    email: { type: DataTypes.STRING(180), allowNull: false, unique: true },
    password_hash: { type: DataTypes.STRING(255), allowNull: false },
    role: {
      type: DataTypes.ENUM('super_admin', 'content_editor', 'sales_engineer'),
      allowNull: false,
      defaultValue: 'content_editor',
    },
    is_active: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
    last_login_at: { type: DataTypes.DATE, allowNull: true },
  },
  {
    tableName: 'admins',
    defaultScope: { attributes: { exclude: ['password_hash'] } },
    scopes: { withPassword: { attributes: { include: ['password_hash'] } } },
  }
);

export default Admin;
