import dotenv from 'dotenv';
import { connectDB, disconnectDB } from '../config/db.js';
import { Admin } from '../models/Admin.js';
import { SiteContent } from '../models/SiteContent.js';

dotenv.config();

async function seedAdmin() {
  const email = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.SEED_ADMIN_PASSWORD;
  const name = process.env.SEED_ADMIN_NAME?.trim() || 'Gram Panchayat Admin';

  if (!email || !password) {
    console.warn('⚠️  SEED_ADMIN_EMAIL or SEED_ADMIN_PASSWORD not set. Skipping admin seed.');
    return;
  }

  if (password.length < 8) {
    throw new Error('SEED_ADMIN_PASSWORD must be at least 8 characters long.');
  }

  const existing = await Admin.findOne({ email });
  if (existing) {
    console.log(`ℹ️  Admin already exists (${email}). Skipping.`);
    return;
  }

  const passwordHash = await Admin.hashPassword(password);
  await Admin.create({ name, email, passwordHash, role: 'admin' });
  console.log(`✅ Created initial admin account: ${email}`);
}

async function seedSiteContent() {
  const existing = await SiteContent.findOne({ key: 'main' });
  if (existing) {
    console.log('ℹ️  SiteContent (main) already exists. Skipping.');
    return;
  }

  await SiteContent.create({
    key: 'main',
    villageName: {
      mr: 'ग्रामपंचायत वलनी',
      en: 'Gram Panchayat Walani',
    },
    tagline: {
      mr: '[ता. ..., जि. ..., महाराष्ट्र]',
      en: '[Taluka ..., Dist. ..., Maharashtra]',
    },
    logo: null,
    about: {
      shortSummary: {
        mr: '[ग्रामपंचायत वलनी विषयी संक्षिप्त माहिती प्रशासन पॅनेलमधून अद्ययावत करा.]',
        en: '[Add a short introduction about Gram Panchayat Walani from the admin dashboard.]',
      },
      fullBody: {
        mr: '<p>[गावाची सविस्तर माहिती, इतिहास आणि भौगोलिक तपशील प्रशासन पॅनेलमधून येथे प्रविष्ट करा.]</p>',
        en: '<p>[Enter detailed village information, history, and geography from the admin dashboard.]</p>',
      },
    },
    figures: [
      {
        key: 'population',
        label: { mr: 'लोकसंख्या', en: 'Population' },
        value: '[संख्या]',
        unit: { mr: '', en: '' },
        order: 1,
      },
      {
        key: 'wards',
        label: { mr: 'प्रभाग', en: 'Wards' },
        value: '[संख्या]',
        unit: { mr: '', en: '' },
        order: 2,
      },
      {
        key: 'households',
        label: { mr: 'कुटुंबे', en: 'Households' },
        value: '[संख्या]',
        unit: { mr: '', en: '' },
        order: 3,
      },
    ],
    helplines: [
      {
        label: { mr: '[मदत क्रमांक नाव]', en: '[Helpline label]' },
        number: '[फोन क्रमांक]',
        order: 1,
      },
    ],
    importantLinks: [
      {
        label: { mr: 'महाराष्ट्र शासन', en: 'Government of Maharashtra' },
        url: 'https://www.maharashtra.gov.in',
        group: 'important',
        order: 1,
      },
      {
        label: { mr: 'आपले सरकार', en: 'Aaple Sarkar' },
        url: 'https://aaplesarkar.mahaonline.gov.in',
        group: 'important',
        order: 2,
      },
      {
        label: { mr: 'ग्रामविकास विभाग', en: 'Rural Development Department' },
        url: 'https://rdd.maharashtra.gov.in',
        group: 'important',
        order: 3,
      },
    ],
    contact: {
      address: {
        mr: '[ग्रामपंचायत कार्यालय पत्ता, वलनी, ता. ..., जि. ..., पिन - ...]',
        en: '[Gram Panchayat Office Address, Walani, Tal. ..., Dist. ..., PIN - ...]',
      },
      phone: '[फोन क्रमांक]',
      email: '[ईमेल पत्ता]',
      officeHours: {
        mr: '[कार्यालयीन वेळ येथे प्रविष्ट करा]',
        en: '[Enter office hours here]',
      },
      mapEmbedUrl: '',
    },
    lastUpdatedAt: new Date(),
  });

  console.log('✅ Seeded placeholder SiteContent (main)');
}

async function run() {
  try {
    await connectDB();
    await seedAdmin();
    await seedSiteContent();
    console.log('✅ Seed complete.');
  } catch (err) {
    console.error('❌ Seed failed:', err.message);
    process.exitCode = 1;
  } finally {
    await disconnectDB();
  }
}

run();
