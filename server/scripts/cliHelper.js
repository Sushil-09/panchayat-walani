import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import dotenv from 'dotenv';

export function parseCliArgs(argv) {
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

export function loadCliEnv(args) {
  const envFileArg = args['env-file'];
  const envPath = envFileArg
    ? path.resolve(process.cwd(), envFileArg)
    : path.resolve(process.cwd(), '.env');

  if (envFileArg && !fs.existsSync(envPath)) {
    throw new Error(`Env file not found: ${envFileArg}`);
  }

  if (fs.existsSync(envPath)) {
    dotenv.config({ path: envPath, override: true });
    console.log(`Loaded env file: ${path.basename(envPath)}`);
  } else {
    console.log('No .env file found; using process environment variables.');
  }

  const mongoUri = process.env.MONGODB_URI;
  if (!mongoUri) {
    throw new Error('MONGODB_URI is not set.');
  }
  return mongoUri;
}

export function extractDbName(mongoUri) {
  try {
    const parsed = new URL(mongoUri);
    const dbName = parsed.pathname.replace(/^\/+/, '').split('/')[0];
    return dbName || '(default database)';
  } catch {
    const match = /\/([^/?]+)(?:\?|$)/.exec(String(mongoUri));
    return match ? match[1] : '(unknown database)';
  }
}

export async function confirmAction(promptText) {
  const rl = readline.createInterface({ input, output });
  try {
    const answer = await rl.question(`${promptText} (type "yes" to confirm): `);
    return answer.trim().toLowerCase() === 'yes';
  } finally {
    rl.close();
  }
}
