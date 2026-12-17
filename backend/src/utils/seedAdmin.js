import { connectDB, disconnectDB } from '../config/db.js';
import { User } from '../models/User.js';

const seedAdmin = async () => {
  const name = process.env.ADMIN_NAME?.trim();
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;

  if (!name || !email || !password) {
    process.exit(1);
  }

  try {
    await connectDB();
    const existing = await User.findOne({ email });

    if (existing) {
      existing.role = 'admin';
      await existing.save();
    } else {
      await User.create({
        name,
        email,
        password,
        role: 'admin',
      });
    }
  } catch {
    process.exitCode = 1;
  } finally {
    await disconnectDB();
  }
};

seedAdmin();
