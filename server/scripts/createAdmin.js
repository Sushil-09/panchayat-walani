import crypto from 'node:crypto';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { Admin } from '../src/models/Admin.js';
import { AuditLog } from '../src/models/AuditLog.js';

dotenv.config();

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (!token.startsWith('--')) continue;
    const withoutPrefix = token.slice(2);
    const eqIndex = withoutPrefix.indexOf('=');
    if (eqIndex !== -1) {
      const key = withoutPrefix.slice(0, eqIndex);
      const value = withoutPrefix.slice(eqIndex + 1);
      args[key] = value;
    } else {
      const next = argv[i + 1];
      if (next && !next.startsWith('--')) {
        args[withoutPrefix] = next;
        i += 1;
      } else {
        args[withoutPrefix] = 'true';
      }
    }
  }
  return args;
}

function generateTempPassword() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%&*';
  const bytes = crypto.randomBytes(16);
  let pwd = '';
  for (let i = 0; i < bytes.length; i += 1) {
    pwd += chars[bytes[i] % chars.length];
  }
  return pwd;
}

async function run() {
  const args = parseArgs(process.argv.slice(2));
  const email = String(args.email || '').trim().toLowerCase();
  const name = String(args.name || '').trim();
  const role = String(args.role || 'admin').trim().toLowerCase();

  if (!process.env.MONGODB_URI) {
    console.error('❌ MONGODB_URI is not set in environment / .env.');
    process.exit(1);
  }
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    console.error('❌ Usage: npm run create-admin -- --email=name@example.com --name="Full Name" --role=admin');
    process.exit(1);
  }
  if (!name) {
    console.error('❌ Please provide --name="Full Name".');
    process.exit(1);
  }
  if (role !== 'admin') {
    console.error('❌ Invalid role. Supported role: admin');
    process.exit(1);
  }

  try {
    mongoose.set('strictQuery', true);
    await mongoose.connect(process.env.MONGODB_URI);

    const existing = await Admin.findOne({ email }).lean();
    if (existing) {
      console.error(`❌ An admin account with email "${email}" already exists.`);
      process.exitCode = 1;
      return;
    }

    const tempPassword = generateTempPassword();
    const passwordHash = await Admin.hashPassword(tempPassword);

    const admin = await Admin.create({
      name,
      email,
      passwordHash,
      role,
      isActive: true,
      mustChangePassword: true,
      tokenVersion: 0,
      passwordChangedAt: new Date(),
    });

    await AuditLog.create({
      action: 'ADMIN_CREATED',
      adminId: admin._id,
      email,
      note: 'created_via_cli_script',
    });

    console.log('');
    console.log('✅ Admin account created successfully.');
    console.log(`   Name:               ${admin.name}`);
    console.log(`   Email:              ${admin.email}`);
    console.log(`   Role:               ${admin.role}`);
    console.log(`   Temporary password: ${tempPassword}`);
    console.log('');
    console.log('⚠️  Save this temporary password now — it will NOT be shown again.');
    console.log('   The admin will be required to change it immediately after first login.');
  } catch (err) {
    console.error('❌ Failed to create admin:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

run();
