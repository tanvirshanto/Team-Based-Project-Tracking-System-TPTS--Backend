require('dotenv').config();
const bcrypt = require('bcrypt');
const db = require('./models');

async function seed() {
  try {
    await db.sequelize.authenticate();
    const existing = await db.User.findOne({ where: { username: 'admin' } });
    if (existing) {
      console.log('Admin user already exists.');
      process.exit(0);
      return;
    }
    const password_hash = await bcrypt.hash('123', 10);
    await db.User.create({
      username: 'admin',
      password_hash,
      email: 'admin@tpts.local',
      role: 'Admin',
    });
    console.log('Default admin user created: username=admin, password=123');
  } catch (err) {
    console.error('Seed failed:', err.message);
    process.exit(1);
  } finally {
    await db.sequelize.close();
  }
}

seed();
