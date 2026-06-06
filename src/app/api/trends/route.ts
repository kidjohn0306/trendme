import { NextResponse } from 'next/server';
import { fetchYouTubeTrends } from '@/lib/youtube';
import { fetchNaverNewsTrends } from '@/lib/naver';
import { classifyTrends } from '@/lib/claude';
import { TrendItem } from '@/types';

// 목 데이터 — API 키 없을 때 사용
function getMockTrends(): TrendItem[] {
  return [
    {
      id: 'mock_1',
      keyword: 'AI 에이전트',
      title: 'Claude 4 출시 — AI 에이전트 시대 본격 개막',
      summary: 'Anthropic이 Claude 4를 출시하며 AI 에이전트 기능을 대폭 강화했다. 자율적으로 코드를 작성하고 작업을 수행하는 능력이 크게 향상됐다.',
      reason: 'AI 분야 핵심 이슈',
      score: 0.92,
      classification: 'must_see',
      source: 'naver_news',
      url: 'https://www.naver.com',
      publishedAt: new Date().toISOString(),
    },
    {
      id: 'mock_2',
      keyword: '개발자 취업',
      title: '2026 개발자 취업 시장 전망 — AI 역량이 핵심',
      summary: 'AI 도구 활용 능력이 개발자 채용의 필수 요건이 됐다. 특히 Claude Code, GitHub Copilot 경험자를 우대하는 공고가 급증하고 있다.',
      reason: '취업 목표와 직결',
      score: 0.88,
      classification: 'must_see',
      source: 'youtube',
      url: 'https://www.youtube.com',
      thumbnailUrl: 'https://picsum.photos/seed/job/320/180',
      channelName: '개발자 김프로',
      viewCount: 128000,
      publishedAt: new Date(Date.now() - 3600000).toISOString(),
    },
    {
      id: 'mock_3',
      keyword: '비트코인',
      title: '비트코인 10만 달러 돌파 — 기관 매수세 확대',
      summary: '비트코인이 다시 10만 달러를 넘어섰다. 블랙록 ETF를 통한 기관 자금 유입이 지속되고 있으며 반감기 효과가 맞물렸다는 분석이다.',
      reason: '투자 관심사 해당',
      score: 0.75,
      classification: 'might_interest',
      source: 'naver_news',
      url: 'https://www.naver.com',
      publishedAt: new Date(Date.now() - 7200000).toISOString(),
    },
    {
      id: 'mock_4',
      keyword: '헬스',
      title: '근력 운동 vs 유산소 — 다이어트에 뭐가 더 효과적?',
      summary: '최신 연구에 따르면 근력 운동이 장기적인 체중 감량에 더 효과적인 것으로 나타났다. 기초 대사량 증가가 핵심 이유다.',
      reason: '건강 관리 관심사 해당',
      score: 0.61,
      classification: 'might_interest',
      source: 'youtube',
      url: 'https://www.youtube.com',
      thumbnailUrl: 'https://picsum.photos/seed/health/320/180',
      channelName: '헬스TV',
      viewCount: 54000,
      publishedAt: new Date(Date.now() - 86400000).toISOString(),
    },
    {
      id: 'mock_5',
      keyword: '연예',
      title: '○○아이돌 컴백 — 신보 초동 100만 장 달성',
      summary: '인기 아이돌 그룹이 새 앨범으로 컴백해 발매 첫 주 100만 장을 달성했다.',
      reason: '관심사와 무관',
      score: 0.15,
      classification: 'ignore',
      source: 'naver_news',
      url: 'https://www.naver.com',
      publishedAt: new Date(Date.now() - 43200000).toISOString(),
    },
  ];
}

export async function POST(request: Request) {
  const { interests, goals } = await request.json();

  const hasYouTubeKey = !!process.env.YOUTUBE_API_KEY;
  const hasNaverKey = !!process.env.NAVER_CLIENT_ID;

  let rawTrends: TrendItem[] = [];

  if (hasYouTubeKey || hasNaverKey) {
    const [ytTrends, naverTrends] = await Promise.all([
      hasYouTubeKey ? fetchYouTubeTrends() : Promise.resolve([]),
      hasNaverKey ? fetchNaverNewsTrends(interests) : Promise.resolve([]),
    ]);
    rawTrends = [...ytTrends, ...naverTrends]
      .sort((a, b) => b.score - a.score)
      .slice(0, 20);
  }

  // API 키 없으면 목 데이터 사용
  if (rawTrends.length === 0) {
    const mockData = getMockTrends();
    return NextResponse.json({ trends: mockData, usingMock: true });
  }

  // 키워드 매칭으로 관심사 분류 (API 불필요)
  const classifyResults = await classifyTrends({
    interests,
    goals,
    trends: rawTrends.map((t) => ({ id: t.id, keyword: t.keyword, title: t.title })),
  });

  const classifiedMap = new Map(classifyResults.map((r) => [r.id, r]));

  const classified = rawTrends.map((trend) => {
    const result = classifiedMap.get(trend.id);
    return result
      ? { ...trend, classification: result.classification, reason: result.reason }
      : trend;
  });

  return NextResponse.json({ trends: classified, usingMock: false });
}
