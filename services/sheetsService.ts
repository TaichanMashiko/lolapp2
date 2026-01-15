import { SHEET_ID, SERVICE_ACCOUNT_EMAIL, PRIVATE_KEY } from '../constants';
import { Advice, MatchRecord } from '../types';

// Declare jsrsasign global type as we loaded it via script tag
declare const KJUR: any;

let accessToken: string | null = null;
let tokenExpiry: number = 0;

/**
 * Generates a signed JWT for Google Service Account Authentication.
 * Note: Doing this client-side exposes the private key. This is per request requirements.
 */
const getAccessToken = async (): Promise<string> => {
  const now = Math.floor(Date.now() / 1000);
  
  if (accessToken && now < tokenExpiry) {
    return accessToken;
  }

  const header = { alg: 'RS256', typ: 'JWT' };
  const claimSet = {
    iss: SERVICE_ACCOUNT_EMAIL,
    scope: 'https://www.googleapis.com/auth/spreadsheets',
    aud: 'https://oauth2.googleapis.com/token',
    exp: now + 3600,
    iat: now,
  };

  const sHeader = JSON.stringify(header);
  const sClaimSet = JSON.stringify(claimSet);
  
  // Sign the JWT
  const sJWS = KJUR.jws.JWS.sign(null, sHeader, sClaimSet, PRIVATE_KEY);

  // Exchange JWT for Access Token
  const response = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: `grant_type=urn:ietf:params:oauth:grant-type:jwt-bearer&assertion=${sJWS}`,
  });

  const data = await response.json();
  if (data.error) {
    throw new Error(`Auth Error: ${data.error_description}`);
  }

  accessToken = data.access_token;
  tokenExpiry = now + 3500; // Refresh a bit before expiry
  return accessToken!;
};

/**
 * Appends advice to the 'Knowledge_Base' sheet.
 */
export const saveAdviceToSheet = async (adviceList: Advice[]): Promise<void> => {
  const token = await getAccessToken();
  const range = 'Knowledge_Base!A:G'; // Appending to A:G
  
  const values = adviceList.map(item => [
    item.timestamp || new Date().toISOString(),
    item.source_url || '',
    item.content,
    item.role_tags,
    item.champion_tags,
    item.category,
    item.importance
  ]);

  await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${SHEET_ID}/values/${range}:append?valueInputOption=USER_ENTERED`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ values })
  });
};

/**
 * Appends match result to the 'Match_History' sheet.
 */
export const saveMatchToSheet = async (match: MatchRecord): Promise<void> => {
  const token = await getAccessToken();
  const range = 'Match_History!A:H';

  const values = [[
    match.timestamp,
    match.role,
    match.champion,
    match.result,
    match.achievement_rate,
    match.checked_count,
    match.total_count,
    match.note
  ]];

  await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${SHEET_ID}/values/${range}:append?valueInputOption=USER_ENTERED`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ values })
  });
};

/**
 * Fetches all advice from 'Knowledge_Base'.
 */
export const fetchKnowledgeBase = async (): Promise<Advice[]> => {
  const token = await getAccessToken();
  const range = 'Knowledge_Base!A:G';

  const response = await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${SHEET_ID}/values/${range}`, {
    headers: { 'Authorization': `Bearer ${token}` }
  });

  const data = await response.json();
  const rows = data.values || [];

  // Skip header if it exists (assuming first row is header)
  // Simple check: if first col of first row is 'timestamp' or similar
  const startIndex = rows.length > 0 && (rows[0][0] === 'timestamp' || rows[0][0] === 'Timestamp') ? 1 : 0;

  return rows.slice(startIndex).map((row: any[]) => ({
    timestamp: row[0],
    source_url: row[1],
    content: row[2],
    role_tags: row[3],
    champion_tags: row[4],
    category: row[5],
    importance: row[6]
  }));
};

/**
 * Fetches all matches from 'Match_History'.
 */
export const fetchMatchHistory = async (): Promise<MatchRecord[]> => {
  const token = await getAccessToken();
  const range = 'Match_History!A:H';

  const response = await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${SHEET_ID}/values/${range}`, {
    headers: { 'Authorization': `Bearer ${token}` }
  });

  const data = await response.json();
  const rows = data.values || [];

  const startIndex = rows.length > 0 && (rows[0][0] === 'timestamp' || rows[0][0] === 'Timestamp') ? 1 : 0;

  return rows.slice(startIndex).map((row: any[]) => ({
    timestamp: row[0],
    role: row[1],
    champion: row[2],
    result: row[3],
    achievement_rate: parseFloat(row[4]),
    checked_count: parseInt(row[5]),
    total_count: parseInt(row[6]),
    note: row[7]
  }));
};
