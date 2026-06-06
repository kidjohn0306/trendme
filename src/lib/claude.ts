import { ClassifyRequest, ClassifyResult, Classification } from '@/types';

// 관심사/목표 ID → 매칭 키워드
const INTEREST_KEYWORDS: Record<string, string[]> = {
  ai:          ['AI', '인공지능', 'GPT', 'LLM', '딥러닝', '머신러닝', '챗봇', '자동화', '로봇'],
  job:         ['취업', '이직', '채용', '면접', '커리어', '연봉', '취준', '스펙', '인턴'],
  startup:     ['스타트업', '창업', '투자', 'VC', '유니콘', '펀딩', '시리즈'],
  invest:      ['주식', '투자', '코스피', '코스닥', 'ETF', '배당', '금리', '증시', '펀드'],
  crypto:      ['비트코인', '코인', '이더리움', '블록체인', '가상화폐', '암호화폐', 'NFT'],
  health:      ['건강', '운동', '헬스', '다이어트', '영양', '의료', '피트니스', '병원'],
  selfdev:     ['자기계발', '독서', '공부', '학습', '성장', '습관', '생산성', '강의'],
  coding:      ['개발', '코딩', '프로그래밍', '개발자', 'GitHub', 'API', '소프트웨어'],
  realestate:  ['부동산', '아파트', '집값', '전세', '월세', '청약', '분양'],
  global:      ['해외', '글로벌', '미국', '중국', '일본', '유럽', '달러', '환율'],
};

const GOAL_KEYWORDS: Record<string, string[]> = {
  get_job:      ['취업', '이직', '채용', '면접', '연봉'],
  grow_income:  ['수입', '부업', '수익', '돈', '월급'],
  learn_skill:  ['공부', '학습', '기술', '스킬', '자격증', '강의'],
  health_manage:['건강', '운동', '다이어트', '헬스'],
  stay_updated: ['트렌드', '최신', '뉴스', '이슈'],
  invest_grow:  ['투자', '주식', '자산', '부동산', '코인'],
};

function countMatches(text: string, keywords: string[]): number {
  const lower = text.toLowerCase();
  return keywords.filter((kw) => lower.includes(kw.toLowerCase())).length;
}

export async function classifyTrends(req: ClassifyRequest): Promise<ClassifyResult[]> {
  const interestKws = req.interests.flatMap((id) => INTEREST_KEYWORDS[id] ?? []);
  const goalKws = req.goals.flatMap((id) => GOAL_KEYWORDS[id] ?? []);
  const allKws = [...new Set([...interestKws, ...goalKws])];

  return req.trends.map((trend) => {
    const searchText = `${trend.keyword} ${trend.title}`;
    const matches = countMatches(searchText, allKws);

    let classification: Classification;
    let reason: string;

    if (matches >= 2) {
      classification = 'must_see';
      reason = '관심사와 직접 관련된 트렌드입니다.';
    } else if (matches === 1) {
      classification = 'might_interest';
      reason = '관심사와 간접적으로 연관될 수 있습니다.';
    } else {
      classification = 'ignore';
      reason = '현재 관심사와 관련이 적습니다.';
    }

    return { id: trend.id, classification, reason };
  });
}
