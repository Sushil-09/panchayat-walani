import mongoose from 'mongoose';
import { Admin } from '../src/models/Admin.js';
import { PasswordResetOtp } from '../src/models/PasswordResetOtp.js';
import { PasswordResetToken } from '../src/models/PasswordResetToken.js';
import { AuditLog } from '../src/models/AuditLog.js';
import {
  confirmAction,
  extractDbName,
  loadCliEnv,
  parseCliArgs,
} from './cliHelper.js';

async function run() {
  const args = parseCliArgs(process.argv.slice(2));
  const email = String(args.email || '').trim().toLowerCase();

  let mongoUri;
  try {
    mongoUri = loadCliEnv(args);
  } catch (err) {
    console.error(`❌ ${err.message}`);
    process.exit(1);
  }

  if (!email) {
    console.error(
      '❌ Usage: npm run disable-admin -- --env-file=.env.village --email=name@example.com'
    );
    process.exit(1);
  }

  const dbName = extractDbName(mongoUri);
  console.log(`Target database: ${dbName}`);
  const confirmed = await confirmAction(
    `Disable admin "${email}" and revoke all sessions in database "${dbName}"?`
  );
  if (!confirmed) {
    console.log('Aborted.');
    return;
  }

  try {
    mongoose.set('strictQuery', true);
    await mongoose.connect(mongoUri);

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

    console.log(`✅ Admin account disabled and all sessions revoked in "${dbName}": ${admin.email}`);
  } catch (err) {
    console.error('❌ Failed to disable admin:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

run();
