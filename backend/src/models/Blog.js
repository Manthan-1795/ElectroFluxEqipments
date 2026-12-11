import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const Blog = sequelize.define(
  'Blog',
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
    author_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },
    title: { type: DataTypes.STRING(255), allowNull: false },
    slug: { type: DataTypes.STRING(260), allowNull: false, unique: true },
    category: { type: DataTypes.STRING(120), allowNull: false, defaultValue: 'Technical Guides' },
    excerpt: { type: DataTypes.TEXT, allowNull: true },
    content_html: { type: DataTypes.TEXT('long'), allowNull: false },
    featured_image_url: { type: DataTypes.STRING(500), allowNull: true },
    meta_title: { type: DataTypes.STRING(180), allowNull: true },
    meta_description: { type: DataTypes.STRING(320), allowNull: true },
    status: { type: DataTypes.ENUM('draft', 'published'), allowNull: false, defaultValue: 'published' },
    published_at: { type: DataTypes.DATE, allowNull: true },
  },
  {
    tableName: 'blogs',
    indexes: [{ fields: ['status', 'published_at'] }, { fields: ['category'] }],
  }
);

export default Blog;
