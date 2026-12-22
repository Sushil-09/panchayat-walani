const COMMON_PASSWORDS = new Set([
  'password123',
  'password1234',
  'password@123',
  '1234567890',
  '12345678901',
  '123456789012',
  '0987654321',
  'qwerty1234',
  'qwerty12345',
  'admin12345',
  'admin@1234',
  'admin123456',
  'welcome123',
  'welcome@123',
  'letmein123',
  'changeme123',
  'changeme123!',
  'maharashtra',
  'panchayat123',
  'walani1234',
  'iloveyou123',
  'abc1234567',
]);

export function checkPasswordPolicy(password = '', email = '') {
  if (typeof password !== 'string' || password.length < 10) {
    return 'Password must be at least 10 characters long.';
  }
  if (password.length > 128) {
    return 'Password must be 128 characters or fewer.';
  }
  const normalizedPass = password.trim().toLowerCase();
  const normalizedEmail = String(email || '').trim().toLowerCase();
  if (normalizedEmail && normalizedPass === normalizedEmail) {
    return 'Password must not be the same as your email address.';
  }
  if (COMMON_PASSWORDS.has(normalizedPass)) {
    return 'This password is too common. Please choose a stronger password.';
  }
  return null;
}
