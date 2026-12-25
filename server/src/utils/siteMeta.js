import { SiteContent } from '../models/SiteContent.js';

export const GENERIC_VILLAGE_NAME = {
  mr: 'ग्रामपंचायत',
  en: 'Gram Panchayat',
};

export async function touchLastUpdated() {
  try {
    await SiteContent.updateOne(
      { key: 'main' },
      { $set: { lastUpdatedAt: new Date() } }
    );
  } catch (err) {
    console.error('Failed to update lastUpdatedAt:', err.message);
  }
}

export async function getVillageIdentity() {
  try {
    const doc = await SiteContent.findOne({ key: 'main' }).select('villageName').lean();
    const mr = doc?.villageName?.mr?.trim() || GENERIC_VILLAGE_NAME.mr;
    const en = doc?.villageName?.en?.trim() || mr || GENERIC_VILLAGE_NAME.en;
    return { mr, en };
  } catch {
    return { ...GENERIC_VILLAGE_NAME };
  }
}
