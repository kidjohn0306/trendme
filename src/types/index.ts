export type Classification = 'must_see' | 'might_interest' | 'ignore';
export type TrendSource = 'youtube' | 'naver_news';

export interface UserPreferences {
  interests: string[];
  goals: string[];
}

export interface TrendItem {
  id: string;
  keyword: string;
  title: string;
  summary: string;
  reason: string;
  score: number;
  classification: Classification;
  source: TrendSource;
  url: string;
  thumbnailUrl?: string;
  channelName?: string;
  viewCount?: number;
  likeCount?: number;
  publishedAt: string;
}

export interface ClassifyRequest {
  interests: string[];
  goals: string[];
  trends: Pick<TrendItem, 'id' | 'keyword' | 'title'>[];
}

export interface ClassifyResult {
  id: string;
  classification: Classification;
  reason: string;
}
