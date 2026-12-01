import { promises as fs } from 'fs';
import os from 'os';
import path from 'path';
import { INITIAL_DB } from './seed-data';
import type { UllaasamDatabase } from './types';

const DATA_DIR = process.env.VERCEL
  ? os.tmpdir()
  : path.join(process.cwd(), 'data');
const DB_PATH = path.join(DATA_DIR, 'ullaasam-db.json');

let writeLock: Promise<void> = Promise.resolve();

async function ensureDbFile(): Promise<UllaasamDatabase> {
  try {
    const raw = await fs.readFile(DB_PATH, 'utf-8');
    return JSON.parse(raw) as UllaasamDatabase;
  } catch {
    await fs.mkdir(DATA_DIR, { recursive: true });
    const seedCopy = structuredClone(INITIAL_DB);
    await fs.writeFile(DB_PATH, JSON.stringify(seedCopy, null, 2), 'utf-8');
    return seedCopy;
  }
}

export async function readDatabase(): Promise<UllaasamDatabase> {
  return ensureDbFile();
}

export async function updateDatabase(
  mutator: (db: UllaasamDatabase) => UllaasamDatabase | Promise<UllaasamDatabase>,
): Promise<UllaasamDatabase> {
  let result!: UllaasamDatabase;
  const operation = writeLock.then(async () => {
    const current = await ensureDbFile();
    const updated = await mutator(structuredClone(current));
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(DB_PATH, JSON.stringify(updated, null, 2), 'utf-8');
    result = updated;
  });
  writeLock = operation.catch(() => undefined);
  await operation;
  return result;
}
