import fs from 'fs';
import path from 'path';
import { DatabaseSync } from 'node:sqlite';

const dataDir = process.env.VERCEL
  ? '/tmp/clean_air_data'
  : path.join(process.cwd(), 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = path.join(dataDir, 'clean_air.db');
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

export function saveFamilySubmission(profile: any, plan: any): number {
  const stmt = db.prepare(`
    INSERT INTO family_submissions (created_at, city, aqi, language, profile_json, plan_json)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  const result = stmt.run(
    new Date().toISOString(),
    String(profile.city || 'Unknown'),
    Number(profile.aqi || 0),
    profile.language === 'hi' ? 'hi' : 'en',
    JSON.stringify(profile),
    JSON.stringify(plan)
  );
  return Number(result.lastInsertRowid);
}

export function saveCommunitySubmission(communityProfile: any, plan: any): number {
  const stmt = db.prepare(`
    INSERT INTO community_submissions (created_at, city, aqi, community_type, profile_json, plan_json)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  const result = stmt.run(
    new Date().toISOString(),
    String(communityProfile.city || 'Unknown'),
    Number(communityProfile.aqi || 0),
    String(communityProfile.type || 'Community'),
    JSON.stringify(communityProfile),
    JSON.stringify(plan)
  );
  return Number(result.lastInsertRowid);
}

export function saveChatMessage(profile: any, userMessage: string, assistantReply: any): number {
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

export function listRecentSubmissions(limit = 15): SavedSubmissionRecord[] {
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
