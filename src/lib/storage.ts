import { UserPreferences, TrendItem } from '@/types';

const PREFS_KEY = 'trend_compass_prefs';
const TRENDS_KEY = 'trend_compass_trends';

export function getPreferences(): UserPreferences | null {
  if (typeof window === 'undefined') return null;
  const raw = localStorage.getItem(PREFS_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as UserPreferences;
  } catch {
    return null;
  }
}

export function savePreferences(prefs: UserPreferences): void {
  localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
}

export function saveTrends(trends: TrendItem[]): void {
  localStorage.setItem(TRENDS_KEY, JSON.stringify(trends));
}

export function getTrendById(id: string): TrendItem | null {
  if (typeof window === 'undefined') return null;
  const raw = localStorage.getItem(TRENDS_KEY);
  if (!raw) return null;
  try {
    const trends = JSON.parse(raw) as TrendItem[];
    return trends.find((t) => t.id === id) ?? null;
  } catch {
    return null;
  }
}
