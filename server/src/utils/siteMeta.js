import { SiteContent } from '../models/SiteContent.js';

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
