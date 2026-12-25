import mongoose from 'mongoose';
import { sanitizePlainText } from '../src/utils/sanitize.js';
import {
  confirmAction,
  extractDbName,
  loadCliEnv,
  parseCliArgs,
} from './cliHelper.js';

/**
 * One-time idempotent migration for carousel_slides:
 * Moves legacy nested `caption: { mr, en }` / string `caption` and
 * `altText: { mr, en }` to flat `captionMr`, `captionEn`, `altTextMr`, `altTextEn`,
 * stripping HTML and clamping to 200 characters without losing existing data.
 *
 * Usage:
 *   cd server && node scripts/migrateCarouselCaptions.js --env-file=.env
 */
async function run() {
  const args = parseCliArgs(process.argv.slice(2));
  let mongoUri;
  try {
    mongoUri = loadCliEnv(args);
  } catch (err) {
    console.error(`❌ ${err.message}`);
    process.exit(1);
  }

  const dbName = extractDbName(mongoUri);
  console.log(`Target database: ${dbName}`);
  const confirmed = await confirmAction(
    `Migrate legacy carousel_slides caption/altText fields in "${dbName}"?`
  );
  if (!confirmed) {
    console.log('Aborted.');
    return;
  }

  try {
    mongoose.set('strictQuery', true);
    await mongoose.connect(mongoUri);

    const col = mongoose.connection.db.collection('carousel_slides');
    const docs = await col
      .find({
        $or: [
          { caption: { $exists: true } },
          { altText: { $exists: true } },
          { captionMr: { $exists: false } },
          { altTextMr: { $exists: false } },
        ],
      })
      .toArray();

    let updated = 0;
    for (const doc of docs) {
      const legacyCaption = doc.caption;
      const legacyAlt = doc.altText;

      const captionMrSource =
        doc.captionMr !== undefined
          ? doc.captionMr
          : typeof legacyCaption === 'string'
          ? legacyCaption
          : legacyCaption?.mr || '';
      const captionEnSource =
        doc.captionEn !== undefined
          ? doc.captionEn
          : typeof legacyCaption === 'object' && legacyCaption
          ? legacyCaption.en || ''
          : '';
      const altTextMrSource =
        doc.altTextMr !== undefined
          ? doc.altTextMr
          : typeof legacyAlt === 'string'
          ? legacyAlt
          : legacyAlt?.mr || 'स्लाईड छायाचित्र';
      const altTextEnSource =
        doc.altTextEn !== undefined
          ? doc.altTextEn
          : typeof legacyAlt === 'object' && legacyAlt
          ? legacyAlt.en || ''
          : '';

      const setFields = {
        captionMr: sanitizePlainText(String(captionMrSource)).slice(0, 200),
        captionEn: sanitizePlainText(String(captionEnSource)).slice(0, 200),
        altTextMr: sanitizePlainText(String(altTextMrSource)).slice(0, 200) || 'स्लाईड छायाचित्र',
        altTextEn: sanitizePlainText(String(altTextEnSource)).slice(0, 200),
      };

      const unsetFields = {};
      if (Object.prototype.hasOwnProperty.call(doc, 'caption')) unsetFields.caption = '';
      if (Object.prototype.hasOwnProperty.call(doc, 'altText')) unsetFields.altText = '';

      const updateOp = { $set: setFields };
      if (Object.keys(unsetFields).length > 0) {
        updateOp.$unset = unsetFields;
      }

      await col.updateOne({ _id: doc._id }, updateOp);
      updated += 1;
    }

    console.log(`✅ Migration complete. Updated ${updated} carousel slide(s) in "${dbName}".`);
  } catch (err) {
    console.error('❌ Migration failed:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

run();
