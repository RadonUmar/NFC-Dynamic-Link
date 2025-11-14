// Storage abstraction layer that works both locally and on Vercel
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DB_FILE = path.join(__dirname, 'db.json');

// In-memory storage for Vercel (serverless environment)
let memoryStore = null;

export async function readDB() {
  // Try file-based storage first (local development)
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

  // Use in-memory storage for Vercel
  // Note: This resets on each deployment. For production, use Vercel KV or a database
  if (!memoryStore) {
    memoryStore = { mappings: {} };
  }
  return memoryStore;
}

export async function writeDB(data) {
  // Write to file in local development
  if (process.env.VERCEL !== '1') {
    await fs.writeFile(DB_FILE, JSON.stringify(data, null, 2));
    return;
  }

  // Update in-memory storage for Vercel
  memoryStore = data;
}
