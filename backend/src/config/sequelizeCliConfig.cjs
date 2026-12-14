require('dotenv').config();

const useSsl = process.env.DB_SSL === 'true';

const common = {
  username: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || null,
  database: process.env.DB_NAME || 'electro_flux_db',
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 3306,
  dialect: 'mysql',
  dialectOptions: {
    charset: 'utf8mb4',
    ...(useSsl
      ? {
          ssl: {
            rejectUnauthorized: process.env.DB_SSL_REJECT_UNAUTHORIZED !== 'false',
          },
        }
      : {
          allowPublicKeyRetrieval: true,
        }),
  },
};

module.exports = {
  development: common,
  test: common,
  production: common,
};
