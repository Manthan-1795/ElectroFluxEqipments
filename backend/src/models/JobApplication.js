import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const JobApplication = sequelize.define(
  'JobApplication',
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
    career_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },
    name: { type: DataTypes.STRING(120), allowNull: false },
    email: { type: DataTypes.STRING(180), allowNull: false },
    phone: { type: DataTypes.STRING(40), allowNull: false },
    resume_url: { type: DataTypes.STRING(500), allowNull: true },
    cover_letter: { type: DataTypes.TEXT, allowNull: true },
    status: {
      type: DataTypes.ENUM('new', 'shortlisted', 'interviewed', 'rejected', 'hired'),
      allowNull: false,
      defaultValue: 'new',
    },
  },
  { tableName: 'job_applications' }
);

export default JobApplication;
