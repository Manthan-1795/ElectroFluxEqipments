import app from './src/app.js';
import env from './src/config/env.js';
import sequelize from './src/config/database.js';

const startServer = async () => {
  try {
    await sequelize.authenticate();
    console.log(`MySQL connected successfully (${env.db.name}@${env.db.host}:${env.db.port})`);

    app.listen(env.port, () => {
      console.log(`Electro Flux backend running on http://localhost:${env.port} [${env.nodeEnv}]`);
    });
  } catch (error) {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
};

startServer();
