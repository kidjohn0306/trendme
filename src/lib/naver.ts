import { TrendItem } from '@/types';

interface NaverNewsItem {
  title: string;
  link: string;
  description: string;
  pubDate: string;
}

interface NaverNewsResponse {
  items: NaverNewsItem[];
}

// 관심사 ID → 네이버 검색 키워드 매핑
const INTEREST_KEYWORDS: Record<string, string[]> = {
  ai:          ['AI', '인공지능', 'ChatGPT'],
  job:         ['취업', '이직', '채용'],
  startup:     ['스타트업', '창업'],
  invest:      ['투자', '주식', '증시'],
  crypto:      ['비트코인', '가상화폐'],
  health:      ['건강', '운동', '헬스'],
  selfdev:     ['자기계발', '독서'],
  coding:      ['개발자', '프로그래밍'],
  realestate:  ['부동산', '아파트'],
  global:      ['해외', '글로벌'],
};

const FALLBACK_KEYWORDS = ['AI', '취업', '주식', '부동산', '자기계발'];

function stripHtml(html: string): string {
  return html
    .replace(/<[^>]*>/g, '')
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'");
}

export async function fetchNaverNewsTrends(interests: string[] = []): Promise<TrendItem[]> {
  const clientId = process.env.NAVER_CLIENT_ID;
  const clientSecret = process.env.NAVER_CLIENT_SECRET;
  if (!clientId || !clientSecret) return [];

  // 사용자 관심사 기반 키워드 추출 (최대 6개 키워드)
  const keywords = interests.length > 0
    ? [...new Set(interests.flatMap((id) => INTEREST_KEYWORDS[id] ?? []))].slice(0, 6)
    : FALLBACK_KEYWORDS;

  const results: TrendItem[] = [];

  await Promise.all(
    keywords.map(async (keyword) => {
      const url = new URL('https://openapi.naver.com/v1/search/news.json');
      url.searchParams.set('query', keyword);
      url.searchParams.set('display', '3');
      url.searchParams.set('sort', 'date');

      const res = await fetch(url.toString(), {
        headers: {
          'X-Naver-Client-Id': clientId,
          'X-Naver-Client-Secret': clientSecret,
        },
      });

      if (!res.ok) return;

      const data: NaverNewsResponse = await res.json();

      data.items.forEach((item) => {
        const urlHash = item.link.replace(/[^a-zA-Z0-9]/g, '').slice(-24);
        results.push({
          id: `naver_${urlHash}`,
          keyword,
          title: stripHtml(item.title),
          summary: stripHtml(item.description).slice(0, 150),
          reason: '',
          score: 0.6,
          classification: 'might_interest',
          source: 'naver_news',
          url: item.link,
          publishedAt: new Date(item.pubDate).toISOString(),
        });
      });
    })
  );

  const seen = new Set<string>();
  return results.filter((item) => {
    if (seen.has(item.id)) return false;
    seen.add(item.id);
    return true;
  });
}
