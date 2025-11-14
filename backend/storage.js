// Storage abstraction layer that works both locally and on Vercel
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DB_FILE = path.join(__dirname, 'db.json');

// Vercel KV storage (lazy loaded)
let kv = null;

async function getKV() {
  if (!kv) {
    const { kv: vercelKV } = await import('@vercel/kv');
    kv = vercelKV;
  }
  return kv;
}

export async function readDB() {
  // Use file-based storage for local development
  if (process.env.VERCEL !== '1') {
    try {
      const data = await fs.readFile(DB_FILE, 'utf8');
      return JSON.parse(data);
    } catch (error) {
      // If file doesn't exist, create it with default structure
      const defaultData = { mappings: {} };
      await fs.writeFile(DB_FILE, JSON.stringify(defaultData, null, 2));
      return defaultData;
    }
  }

  // Use Vercel KV for production (persistent storage)
  try {
    const kvStore = await getKV();
    const data = await kvStore.get('nfc-mappings');
    return data || { mappings: {} };
  } catch (error) {
    console.error('Error reading from Vercel KV:', error);
    // Fallback to empty data if KV fails
    return { mappings: {} };
  }
}

export async function writeDB(data) {
  // Write to file in local development
  if (process.env.VERCEL !== '1') {
    await fs.writeFile(DB_FILE, JSON.stringify(data, null, 2));
    return;
  }

  // Write to Vercel KV for production
  try {
    const kvStore = await getKV();
    await kvStore.set('nfc-mappings', data);
  } catch (error) {
    console.error('Error writing to Vercel KV:', error);
    throw error;
  }
}
