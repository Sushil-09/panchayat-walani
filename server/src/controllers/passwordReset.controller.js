import crypto from 'node:crypto';
import { env } from '../config/env.js';
import { Admin } from '../models/Admin.js';
import { PasswordResetOtp } from '../models/PasswordResetOtp.js';
import { PasswordResetToken } from '../models/PasswordResetToken.js';
import { AuditLog } from '../models/AuditLog.js';
import { sendMail } from '../services/mailer.js';
import { checkPasswordPolicy } from '../utils/passwordPolicy.js';
import { getClientIp } from '../middleware/rateLimit.js';
import { AUTH_COOKIE_NAME, getCookieOptions } from '../middleware/auth.js';
import { getVillageIdentity } from '../utils/siteMeta.js';

const OTP_EXPIRY_MS = 10 * 60 * 1000; // 10 minutes
const RESET_TOKEN_EXPIRY_MS = 10 * 60 * 1000; // 10 minutes
const OTP_COOLDOWN_MS = 60 * 1000; // 60 seconds
const MAX_OTP_REQUESTS_PER_HOUR = 5;
const MAX_OTP_ATTEMPTS = 5;

const GENERIC_FORGOT_MESSAGE =
  'If this email is registered, an OTP has been sent.';
const GENERIC_OTP_ERROR =
  'Invalid or expired OTP. Please try again or request a new one.';

function hmacSecret() {
  return env.OTP_HMAC_SECRET || env.JWT_SECRET;
}

export function hmacHash(value) {
  return crypto.createHmac('sha256', hmacSecret()).update(String(value)).digest('hex');
}

function timingSafeHexEqual(aHex, bHex) {
  const a = Buffer.from(String(aHex), 'hex');
  const b = Buffer.from(String(bHex), 'hex');
  if (a.length === 0 || a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

async function writeAudit(entry) {
  try {
    await AuditLog.create(entry);
  } catch (err) {
    console.error('[AUDIT] Failed to write audit log:', err.message);
  }
}

export async function forgotPassword(req, res, next) {
  try {
    const email = req.body.email.trim().toLowerCase();
    const ip = getClientIp(req);
    const now = Date.now();
    const oneHourAgo = new Date(now - 60 * 60 * 1000);

    // Enforce per-email cooldown (60s) and hourly cap (5/hour) identically
    // for both known and unknown emails to prevent email enumeration.
    const recentLogs = await AuditLog.find({
      action: 'OTP_REQUESTED',
      email,
      createdAt: { $gte: oneHourAgo },
    })
      .sort({ createdAt: -1 })
      .select('createdAt')
      .lean();

    if (recentLogs.length > 0) {
      const elapsedMs = now - new Date(recentLogs[0].createdAt).getTime();
      if (elapsedMs < OTP_COOLDOWN_MS) {
        const retryAfterSeconds = Math.ceil((OTP_COOLDOWN_MS - elapsedMs) / 1000);
        return res.status(429).json({
          message: `Please wait ${retryAfterSeconds} seconds before requesting another OTP.`,
          code: 'OTP_COOLDOWN',
          retryAfterSeconds,
        });
      }
    }

    if (recentLogs.length >= MAX_OTP_REQUESTS_PER_HOUR) {
      return res.status(429).json({
        message: 'Maximum OTP requests reached for this hour. Please try again later.',
        code: 'OTP_HOURLY_LIMIT',
      });
    }

    const admin = await Admin.findOne({ email }).select('_id email name isActive').lean();
    const isKnownActive = Boolean(admin && admin.isActive);

    await writeAudit({
      action: 'OTP_REQUESTED',
      adminId: isKnownActive ? admin._id : null,
      email,
      ip,
      note: isKnownActive ? 'otp_dispatched' : 'unknown_or_inactive_email',
    });

    if (isKnownActive) {
      await PasswordResetOtp.deleteMany({ adminId: admin._id, used: false });

      const otp = String(crypto.randomInt(100000, 1000000));
      const otpRecord = await PasswordResetOtp.create({
        adminId: admin._id,
        email,
        otpHash: hmacHash(`${admin._id}:${otp}`),
        expiresAt: new Date(now + OTP_EXPIRY_MS),
        attempts: 0,
        used: false,
      });

      const village = await getVillageIdentity();
      const subject = `पासवर्ड रीसेट OTP | Password Reset OTP — ${village.en}`;
      const text = [
        `${village.mr} — प्रशासन पॅनेल पासवर्ड रीसेट OTP`,
        '',
        `तुमचा ६-अंकी OTP: ${otp}`,
        'हा OTP १० मिनिटांत कालबाह्य होईल.',
        'तुम्ही ही विनंती केली नसल्यास, कृपया हा ईमेल दुर्लक्षित करा.',
        '',
        '----------------------------------------',
        `${village.en} — Admin Password Reset OTP`,
        '',
        `Your 6-digit OTP is: ${otp}`,
        'This OTP expires in 10 minutes.',
        'If you did not request this, please ignore this email.',
      ].join('\n');

      const html = `
        <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto; color: #1f2937;">
          <h2 style="color: #24146b;">${village.mr} / ${village.en}</h2>
          <p>तुमचा ६-अंकी पासवर्ड रीसेट OTP खालीलप्रमाणे आहे:</p>
          <p style="font-size: 28px; font-weight: bold; letter-spacing: 6px; color: #24146b; background: #f5f6fa; padding: 12px 16px; display: inline-block; border-radius: 6px;">${otp}</p>
          <p>हा OTP <strong>१० मिनिटांत</strong> कालबाह्य होईल. तुम्ही ही विनंती केली नसल्यास कृपया हा ईमेल दुर्लक्षित करा.</p>
          <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 20px 0;" />
          <p>Your 6-digit password reset OTP is shown above. It expires in <strong>10 minutes</strong>.</p>
          <p>If you did not request this reset, please ignore this email.</p>
        </div>
      `;

      try {
        await sendMail({ to: email, subject, text, html, fromName: village.en });
      } catch (mailErr) {
        console.error('[MAILER] OTP delivery failed:', mailErr.message);
        await PasswordResetOtp.deleteOne({ _id: otpRecord._id });
      }
    }

    return res.json({
      message: GENERIC_FORGOT_MESSAGE,
      cooldownSeconds: 60,
    });
  } catch (err) {
    next(err);
  }
}

export async function verifyOtp(req, res, next) {
  try {
    const email = req.body.email.trim().toLowerCase();
    const otp = req.body.otp.trim();
    const ip = getClientIp(req);

    const record = await PasswordResetOtp.findOne({ email, used: false }).sort({
      createdAt: -1,
    });

    if (!record || record.expiresAt <= new Date() || record.attempts >= MAX_OTP_ATTEMPTS) {
      await writeAudit({
        action: 'OTP_FAILED',
        adminId: record?.adminId || null,
        email,
        ip,
        note: !record ? 'no_active_otp' : record.expiresAt <= new Date() ? 'expired_otp' : 'locked_otp',
      });
      return res.status(400).json({ message: GENERIC_OTP_ERROR, code: 'INVALID_OTP' });
    }

    const expectedHash = hmacHash(`${record.adminId}:${otp}`);
    const matches = timingSafeHexEqual(expectedHash, record.otpHash);

    if (!matches) {
      record.attempts += 1;
      const locked = record.attempts >= MAX_OTP_ATTEMPTS;
      if (locked) {
        record.used = true;
      }
      await record.save();

      await writeAudit({
        action: 'OTP_FAILED',
        adminId: record.adminId,
        email,
        ip,
        note: locked ? 'otp_locked_max_attempts' : `wrong_otp_attempt_${record.attempts}`,
      });

      return res.status(400).json({ message: GENERIC_OTP_ERROR, code: 'INVALID_OTP' });
    }

    // Mark OTP as used and issue a single-purpose, short-lived reset token.
    record.used = true;
    await record.save();

    const resetToken = crypto.randomBytes(32).toString('hex');
    await PasswordResetToken.create({
      adminId: record.adminId,
      email: record.email,
      tokenHash: hmacHash(resetToken),
      expiresAt: new Date(Date.now() + RESET_TOKEN_EXPIRY_MS),
      used: false,
    });

    await writeAudit({
      action: 'OTP_VERIFIED',
      adminId: record.adminId,
      email,
      ip,
      note: 'otp_verified',
    });

    // Do NOT log the user in here.
    return res.json({
      message: 'OTP verified successfully.',
      resetToken,
    });
  } catch (err) {
    next(err);
  }
}

export async function resetPassword(req, res, next) {
  try {
    const { resetToken, newPassword } = req.body;
    const ip = getClientIp(req);
    const tokenHash = hmacHash(resetToken);

    const tokenDoc = await PasswordResetToken.findOne({
      tokenHash,
      used: false,
      expiresAt: { $gt: new Date() },
    });

    if (!tokenDoc) {
      return res.status(400).json({
        message: 'Invalid or expired reset token. Please request a new OTP.',
        code: 'INVALID_RESET_TOKEN',
      });
    }

    const admin = await Admin.findById(tokenDoc.adminId).select('+passwordHash');
    if (!admin || !admin.isActive) {
      return res.status(400).json({
        message: 'Invalid or expired reset token. Please request a new OTP.',
        code: 'INVALID_RESET_TOKEN',
      });
    }

    const policyError = checkPasswordPolicy(newPassword, admin.email);
    if (policyError) {
      return res.status(400).json({ message: policyError, code: 'WEAK_PASSWORD' });
    }

    // Atomically consume the token so concurrent reuse cannot succeed.
    const consumed = await PasswordResetToken.findOneAndUpdate(
      { _id: tokenDoc._id, used: false },
      { $set: { used: true } },
      { new: true }
    );
    if (!consumed) {
      return res.status(400).json({
        message: 'Invalid or expired reset token. Please request a new OTP.',
        code: 'INVALID_RESET_TOKEN',
      });
    }

    admin.passwordHash = await Admin.hashPassword(newPassword);
    admin.passwordChangedAt = new Date();
    admin.mustChangePassword = false;
    admin.tokenVersion += 1; // Revokes all existing sessions
    await admin.save();

    // Remove all remaining OTPs and reset tokens for this admin.
    await Promise.all([
      PasswordResetOtp.deleteMany({ adminId: admin._id }),
      PasswordResetToken.deleteMany({ adminId: admin._id }),
    ]);

    res.clearCookie(AUTH_COOKIE_NAME, getCookieOptions({ httpOnly: true }));

    await writeAudit({
      action: 'PASSWORD_RESET',
      adminId: admin._id,
      email: admin.email,
      ip,
      note: 'password_reset_completed',
    });

    const village = await getVillageIdentity();
    const subject = `पासवर्ड बदलला गेला | Password Changed — ${village.en}`;
    const text = [
      'तुमचा पासवर्ड बदलण्यात आला आहे. जर हे तुम्ही केले नसेल, तर कृपया तात्काळ ग्रामपंचायत कार्यालयाशी संपर्क साधा.',
      '',
      'Your password was changed. If this wasn\'t you, contact the panchayat office immediately.',
    ].join('\n');

    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto; color: #1f2937;">
        <h2 style="color: #24146b;">${village.mr} / ${village.en}</h2>
        <p>तुमचा प्रशासन पॅनेल पासवर्ड बदलण्यात आला आहे. जर हे तुम्ही केले नसेल, तर कृपया तात्काळ ग्रामपंचायत कार्यालयाशी संपर्क साधा.</p>
        <p>Your password was changed. If this wasn't you, contact the panchayat office immediately.</p>
      </div>
    `;

    sendMail({ to: admin.email, subject, text, html, fromName: village.en }).catch((err) => {
      console.error('[MAILER] Password change confirmation failed:', err.message);
    });

    return res.json({
      message: 'Password reset successful. Please sign in with your new password.',
    });
  } catch (err) {
    next(err);
  }
}
