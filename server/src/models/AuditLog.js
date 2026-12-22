import mongoose from 'mongoose';

const auditLogSchema = new mongoose.Schema(
  {
    action: {
      type: String,
      enum: [
        'OTP_REQUESTED',
        'OTP_FAILED',
        'OTP_VERIFIED',
        'PASSWORD_RESET',
        'ADMIN_CREATED',
        'ADMIN_DISABLED',
      ],
      required: true,
      index: true,
    },
    adminId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Admin',
      default: null,
      index: true,
    },
    email: {
      type: String,
      lowercase: true,
      trim: true,
      default: '',
      index: true,
    },
    ip: { type: String, trim: true, default: '' },
    note: { type: String, trim: true, default: '', maxlength: 300 },
    createdAt: { type: Date, default: Date.now, index: true },
  },
  { collection: 'audit_logs' }
);

auditLogSchema.index({ action: 1, email: 1, createdAt: -1 });

export const AuditLog = mongoose.model('AuditLog', auditLogSchema);
