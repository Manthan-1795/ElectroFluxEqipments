import { Sequelize } from 'sequelize';
import env from './env.js';

const useSsl = process.env.DB_SSL === 'true';

const sequelize = new Sequelize(env.db.name, env.db.user, env.db.password, {
  host: env.db.host,
  port: env.db.port,
  dialect: 'mysql',
  dialectOptions: useSsl
    ? {
        ssl: {
          rejectUnauthorized: process.env.DB_SSL_REJECT_UNAUTHORIZED !== 'false',
        },
      }
    : {
        allowPublicKeyRetrieval: true,
      },
  logging: env.nodeEnv === 'development' ? (msg) => console.debug(`[SQL] ${msg}`) : false,
  pool: {
    max: env.db.poolMax,
    min: 0,
    acquire: 30000,
    idle: 10000,
  },
  define: {
    underscored: true,
    timestamps: true,
    charset: 'utf8mb4',
    collate: 'utf8mb4_unicode_ci',
  },
});

export default sequelize;
