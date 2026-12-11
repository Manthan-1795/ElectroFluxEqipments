import readline from 'readline/promises';
import { stdin as input, stdout as output } from 'process';
import { sequelize, Admin } from '../src/models/index.js';
import { hashPassword } from '../src/services/authService.js';

async function run() {
  try {
    await sequelize.authenticate();
    await sequelize.sync();

    let name = process.env.ADMIN_INIT_NAME || 'Super Administrator';
    let email = process.env.ADMIN_INIT_EMAIL;
    let password = process.env.ADMIN_INIT_PASSWORD;

    if (!email || !password) {
      const rl = readline.createInterface({ input, output });
      name = (await rl.question('Admin Name (default: Super Administrator): ')) || name;
      email = await rl.question('Admin Email: ');
      password = await rl.question('Admin Password (min 8 chars): ');
      rl.close();
    }

    if (!email || !password || password.length < 8) {
      console.error('Valid email and password (min 8 characters) are required.');
      process.exit(1);
    }

    const existing = await Admin.findOne({ where: { email: email.trim().toLowerCase() } });
    if (existing) {
      console.log(`Admin already exists: ${existing.email}`);
      process.exit(0);
    }

    const password_hash = await hashPassword(password);
    const admin = await Admin.create({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password_hash,
      role: 'super_admin',
    });

    console.log(`Initial super_admin created: ${admin.email} (id=${admin.id})`);
    process.exit(0);
  } catch (err) {
    console.error('Failed to create initial admin:', err.message);
    process.exit(1);
  }
}

run();
