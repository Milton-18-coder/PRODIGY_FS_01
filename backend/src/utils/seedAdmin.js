import { connectDB, disconnectDB } from '../config/db.js';
import { User } from '../models/User.js';

/**
 * Creates or promotes an admin user using environment variables (never hardcoded credentials).
 * Usage: ADMIN_NAME="..." ADMIN_EMAIL="..." ADMIN_PASSWORD="..." npm run seed:admin
 */
const seedAdmin = async () => {
  const name = process.env.ADMIN_NAME?.trim();
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;

  if (!name || !email || !password) {
    console.error(
      'Missing required environment variables: ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD'
    );
    process.exit(1);
  }

  try {
    await connectDB();
    const existing = await User.findOne({ email });

    if (existing) {
      existing.role = 'admin';
      await existing.save();
      console.log(`Promoted existing user ${email} to admin.`);
    } else {
      await User.create({
        name,
        email,
        password,
        role: 'admin',
      });
      console.log(`Created admin user ${email}.`);
    }
  } catch (error) {
    console.error('Admin seed failed:', error.message);
    process.exitCode = 1;
  } finally {
    await disconnectDB();
  }
};

seedAdmin();
