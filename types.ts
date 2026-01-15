export type Role = 'Top' | 'Jungle' | 'Mid' | 'ADC' | 'Support' | 'General';
export type Difficulty = 'High' | 'Medium' | 'Low';
export type MatchResult = 'Win' | 'Loss';

export interface Advice {
  content: string;
  role_tags: string; // Comma separated
  champion_tags: string; // Comma separated
  category: string;
  importance: Difficulty;
  timestamp?: string;
  source_url?: string;
}

export interface MatchRecord {
  timestamp: string;
  role: string;
  champion: string;
  result: MatchResult;
  achievement_rate: number;
  checked_count: number;
  total_count: number;
  note: string;
}

export interface SheetConfig {
  spreadsheetId: string;
  serviceAccountEmail: string;
  privateKey: string;
}

export interface UserProfile {
  email: string;
}

// For Recharts
export interface ChartDataPoint {
  name: string;
  value: number;
  total?: number;
  wins?: number;
}
