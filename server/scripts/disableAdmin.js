import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { Admin } from '../src/models/Admin.js';
import { PasswordResetOtp } from '../src/models/PasswordResetOtp.js';
import { PasswordResetToken } from '../src/models/PasswordResetToken.js';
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
      args[withoutPrefix.slice(0, eqIndex)] = withoutPrefix.slice(eqIndex + 1);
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

async function run() {
  const args = parseArgs(process.argv.slice(2));
  const email = String(args.email || '').trim().toLowerCase();

  if (!process.env.MONGODB_URI) {
    console.error('❌ MONGODB_URI is not set in environment / .env.');
    process.exit(1);
  }
  if (!email) {
    console.error('❌ Usage: npm run disable-admin -- --email=name@example.com');
    process.exit(1);
  }

  try {
    mongoose.set('strictQuery', true);
    await mongoose.connect(process.env.MONGODB_URI);

    const admin = await Admin.findOne({ email });
    if (!admin) {
      console.error(`❌ No admin account found for email "${email}".`);
      process.exitCode = 1;
      return;
    }

    admin.isActive = false;
    admin.tokenVersion += 1; // Revokes all active sessions immediately
    await admin.save();

    await Promise.all([
      PasswordResetOtp.deleteMany({ adminId: admin._id }),
      PasswordResetToken.deleteMany({ adminId: admin._id }),
    ]);

    await AuditLog.create({
      action: 'ADMIN_DISABLED',
      adminId: admin._id,
      email: admin.email,
      note: 'disabled_via_cli_script',
    });

    console.log(`✅ Admin account disabled and all sessions revoked: ${admin.email}`);
  } catch (err) {
    console.error('❌ Failed to disable admin:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

run();
