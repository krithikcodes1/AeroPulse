import fs from 'fs';
import path from 'path';

export interface SavedSubmissionRecord {
  id: number;
  kind: 'family' | 'community';
  created_at: string;
  city: string;
  aqi: number;
  language?: string;
  community_type?: string;
  profile: any;
  plan: any;
}

const dbPath = process.env.VERCEL
  ? '/tmp/aeropulse.db'
  : path.join(process.cwd(), 'data', 'aeropulse.db');

let dbInstance: any = null;
let dbInitAttempted = false;
const memorySubmissions: SavedSubmissionRecord[] = [];

async function getDb(): Promise<any | null> {
  if (dbInstance) return dbInstance;
  if (dbInitAttempted) return null;
  dbInitAttempted = true;

  try {
    const dir = path.dirname(dbPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    const sqliteMod: any = await import('node:sqlite');
    const DatabaseSync = sqliteMod?.DatabaseSync;
    if (!DatabaseSync) return null;

    const db = new DatabaseSync(dbPath);
    db.exec(`
      CREATE TABLE IF NOT EXISTS family_submissions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        created_at TEXT NOT NULL,
        city TEXT NOT NULL,
        aqi INTEGER NOT NULL,
        language TEXT NOT NULL,
        profile_json TEXT NOT NULL,
        plan_json TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS community_submissions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        created_at TEXT NOT NULL,
        city TEXT NOT NULL,
        aqi INTEGER NOT NULL,
        community_type TEXT NOT NULL,
        profile_json TEXT NOT NULL,
        plan_json TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS chat_messages (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        created_at TEXT NOT NULL,
        city TEXT NOT NULL,
        aqi INTEGER NOT NULL,
        user_message TEXT NOT NULL,
        assistant_reply_json TEXT NOT NULL
      );
    `);
    dbInstance = db;
    return dbInstance;
  } catch (err) {
    console.warn('SQLite unavailable, using in-memory fallback:', err);
    return null;
  }
}

export async function saveFamilySubmission(profile: any, plan: any): Promise<number> {
  const createdAt = new Date().toISOString();
  const city = String(profile?.city || 'Unknown');
  const aqi = Number(profile?.aqi || 0);
  const language = profile?.language === 'hi' ? 'hi' : 'en';

  try {
    const db = await getDb();
    if (db) {
      const stmt = db.prepare(`
        INSERT INTO family_submissions (created_at, city, aqi, language, profile_json, plan_json)
        VALUES (?, ?, ?, ?, ?, ?)
      `);
      const result = stmt.run(
        createdAt,
        city,
        aqi,
        language,
        JSON.stringify(profile),
        JSON.stringify(plan)
      );
      return Number(result.lastInsertRowid);
    }
  } catch (err) {
    console.warn('Failed to save family submission to SQLite:', err);
  }

  const memId = memorySubmissions.length + 1;
  memorySubmissions.unshift({
    id: memId,
    kind: 'family',
    created_at: createdAt,
    city,
    aqi,
    language,
    profile,
    plan,
  });
  return memId;
}

export async function saveCommunitySubmission(communityProfile: any, plan: any): Promise<number> {
  const createdAt = new Date().toISOString();
  const city = String(communityProfile?.city || 'Unknown');
  const aqi = Number(communityProfile?.aqi || 0);
  const communityType = String(communityProfile?.communityType || communityProfile?.type || 'Community');

  try {
    const db = await getDb();
    if (db) {
      const stmt = db.prepare(`
        INSERT INTO community_submissions (created_at, city, aqi, community_type, profile_json, plan_json)
        VALUES (?, ?, ?, ?, ?, ?)
      `);
      const result = stmt.run(
        createdAt,
        city,
        aqi,
        communityType,
        JSON.stringify(communityProfile),
        JSON.stringify(plan)
      );
      return Number(result.lastInsertRowid);
    }
  } catch (err) {
    console.warn('Failed to save community submission to SQLite:', err);
  }

  const memId = memorySubmissions.length + 1;
  memorySubmissions.unshift({
    id: memId,
    kind: 'community',
    created_at: createdAt,
    city,
    aqi,
    community_type: communityType,
    profile: communityProfile,
    plan,
  });
  return memId;
}

export async function saveChatMessage(
  profile: any,
  userMessage: string,
  assistantReply: any
): Promise<number> {
  try {
    const db = await getDb();
    if (db) {
      const stmt = db.prepare(`
        INSERT INTO chat_messages (created_at, city, aqi, user_message, assistant_reply_json)
        VALUES (?, ?, ?, ?, ?)
      `);
      const result = stmt.run(
        new Date().toISOString(),
        String(profile?.city || 'Unknown'),
        Number(profile?.aqi || 0),
        String(userMessage || ''),
        JSON.stringify(assistantReply)
      );
      return Number(result.lastInsertRowid);
    }
  } catch (err) {
    console.warn('Failed to save chat message to SQLite:', err);
  }
  return 0;
}

export async function listRecentSubmissions(limit = 15): Promise<SavedSubmissionRecord[]> {
  try {
    const db = await getDb();
    if (db) {
      const familyRows = db
        .prepare(
          `SELECT id, created_at, city, aqi, language, profile_json, plan_json
           FROM family_submissions
           ORDER BY id DESC
           LIMIT ?`
        )
        .all(limit) as any[];

      const communityRows = db
        .prepare(
          `SELECT id, created_at, city, aqi, community_type, profile_json, plan_json
           FROM community_submissions
           ORDER BY id DESC
           LIMIT ?`
        )
        .all(limit) as any[];

      const combined: SavedSubmissionRecord[] = [
        ...familyRows.map((row) => ({
          id: row.id,
          kind: 'family' as const,
          created_at: row.created_at,
          city: row.city,
          aqi: row.aqi,
          language: row.language,
          profile: JSON.parse(row.profile_json),
          plan: JSON.parse(row.plan_json),
        })),
        ...communityRows.map((row) => ({
          id: row.id,
          kind: 'community' as const,
          created_at: row.created_at,
          city: row.city,
          aqi: row.aqi,
          community_type: row.community_type,
          profile: JSON.parse(row.profile_json),
          plan: JSON.parse(row.plan_json),
        })),
      ];

      combined.sort((a, b) => (a.created_at < b.created_at ? 1 : -1));
      return combined.slice(0, limit);
    }
  } catch (err) {
    console.warn('Failed to read submissions from SQLite:', err);
  }

  return memorySubmissions.slice(0, limit);
}
