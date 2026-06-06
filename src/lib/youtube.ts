import { TrendItem } from '@/types';

interface YouTubeSnippet {
  title: string;
  description: string;
  publishedAt: string;
  channelTitle: string;
  thumbnails: { medium?: { url: string }; default?: { url: string } };
  tags?: string[];
}

interface YouTubeStatistics {
  viewCount?: string;
  likeCount?: string;
}

interface YouTubeItem {
  id: string;
  snippet: YouTubeSnippet;
  statistics: YouTubeStatistics;
}

interface YouTubeResponse {
  items: YouTubeItem[];
}

function hasKorean(text: string): boolean {
  return /[가-힣]/.test(text);
}

function toTrendItem(item: YouTubeItem): TrendItem {
  const views = parseInt(item.statistics.viewCount ?? '0');
  const likes = parseInt(item.statistics.likeCount ?? '0');
  const engagement = views > 0 ? likes / views : 0;
  const hoursAgo = (Date.now() - new Date(item.snippet.publishedAt).getTime()) / 3600000;
  const freshness = Math.exp(-0.02 * hoursAgo);

  return {
    id: `yt_${item.id}`,
    keyword: item.snippet.tags?.[0] ?? item.snippet.title.split(' ')[0],
    title: item.snippet.title,
    summary: item.snippet.description.slice(0, 150),
    reason: '',
    score: engagement * 0.3 + freshness * 0.3,
    classification: 'might_interest',
    source: 'youtube',
    url: `https://www.youtube.com/watch?v=${item.id}`,
    thumbnailUrl: item.snippet.thumbnails.medium?.url ?? item.snippet.thumbnails.default?.url,
    channelName: item.snippet.channelTitle,
    viewCount: views,
    likeCount: likes,
    publishedAt: item.snippet.publishedAt,
  };
}

export async function fetchYouTubeTrends(): Promise<TrendItem[]> {
  const apiKey = process.env.YOUTUBE_API_KEY;
  if (!apiKey) return [];

  const url = new URL('https://www.googleapis.com/youtube/v3/videos');
  url.searchParams.set('part', 'snippet,statistics');
  url.searchParams.set('chart', 'mostPopular');
  url.searchParams.set('regionCode', 'KR');
  url.searchParams.set('hl', 'ko');
  url.searchParams.set('maxResults', '50'); // 더 많이 가져와서 한국어 필터링
  url.searchParams.set('key', apiKey);

  const res = await fetch(url.toString());
  if (!res.ok) return [];

  const data: YouTubeResponse = await res.json();

  const korean = data.items.filter((i) => hasKorean(i.snippet.title));
  const others = data.items.filter((i) => !hasKorean(i.snippet.title));

  // 한국어 영상 우선, 부족하면 외국 영상으로 보충 (최대 20개)
  const selected = [...korean, ...others].slice(0, 20);

  return selected.map(toTrendItem);
}
