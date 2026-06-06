'use client';
import { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import { getTrendById } from '@/lib/storage';
import { TrendItem } from '@/types';
import ClassificationBadge from '@/components/ClassificationBadge';

function getVideoId(url: string): string | null {
  const match = url.match(/[?&]v=([^&]+)/);
  return match ? match[1] : null;
}

function formatCount(n: number): string {
  if (n >= 10000) return `${Math.floor(n / 10000)}만`;
  if (n >= 1000) return `${Math.floor(n / 1000)}천`;
  return String(n);
}

export default function TrendDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [trend, setTrend] = useState<TrendItem | null>(null);

  useEffect(() => {
    const found = getTrendById(decodeURIComponent(id));
    setTrend(found);
  }, [id]);

  if (!trend) {
    return (
      <main className="min-h-screen max-w-2xl mx-auto px-4 py-8 flex flex-col items-center justify-center">
        <p className="text-sm mb-4" style={{ color: 'var(--text-dim)' }}>트렌드를 찾을 수 없습니다.</p>
        <button onClick={() => router.push('/trends')}
                className="px-4 py-2 rounded-lg text-sm"
                style={{ background: 'var(--bg-card)', color: 'var(--text)', border: '1px solid var(--border)' }}>
          목록으로 돌아가기
        </button>
      </main>
    );
  }

  const videoId = trend.source === 'youtube' ? getVideoId(trend.url) : null;

  return (
    <main className="min-h-screen max-w-2xl mx-auto px-4 py-8">
      {/* 뒤로가기 */}
      <button
        onClick={() => router.push('/trends')}
        className="flex items-center gap-1.5 text-sm mb-6 transition-colors"
        style={{ color: 'var(--text-dim)' }}
      >
        ← 트렌드 목록
      </button>

      {/* 분류 배지 + 소스 */}
      <div className="flex items-center gap-2 mb-3">
        <ClassificationBadge value={trend.classification} />
        <span className="text-xs" style={{ color: 'var(--text-dim)' }}>
          {trend.source === 'youtube' ? '📺 YouTube' : '📰 네이버 뉴스'}
        </span>
        <span className="text-xs px-2 py-0.5 rounded-full"
              style={{ background: 'rgba(255,255,255,0.06)', color: 'var(--text-dim)' }}>
          #{trend.keyword}
        </span>
      </div>

      {/* 제목 */}
      <h1 className="text-xl font-bold leading-snug mb-4" style={{ color: 'var(--text)' }}>
        {trend.title}
      </h1>

      {/* 유튜브 embed */}
      {videoId && (
        <div className="mb-5 rounded-xl overflow-hidden aspect-video">
          <iframe
            src={`https://www.youtube.com/embed/${videoId}`}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="w-full h-full"
          />
        </div>
      )}

      {/* 썸네일 (유튜브 embed 없는 경우) */}
      {!videoId && trend.thumbnailUrl && (
        <img src={trend.thumbnailUrl} alt={trend.title}
             className="w-full rounded-xl mb-5 object-cover max-h-48" />
      )}

      {/* 메타 정보 */}
      <div className="flex gap-4 mb-5 text-xs" style={{ color: 'var(--text-dim)' }}>
        {trend.channelName && <span>📺 {trend.channelName}</span>}
        {trend.viewCount && <span>👁 조회 {formatCount(trend.viewCount)}</span>}
        {trend.likeCount && <span>👍 {formatCount(trend.likeCount)}</span>}
        <span>🕐 {new Date(trend.publishedAt).toLocaleDateString('ko-KR')}</span>
      </div>

      {/* AI 요약 */}
      <div className="p-4 rounded-xl mb-4"
           style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
        <h2 className="text-xs font-semibold mb-2" style={{ color: 'var(--accent)' }}>
          🤖 AI 핵심 요약
        </h2>
        <p className="text-sm leading-relaxed line-clamp-3" style={{ color: 'var(--text)' }}>
          {trend.summary}
        </p>
      </div>

      {/* 분류 이유 */}
      {trend.reason && (
        <div className="p-4 rounded-xl mb-5"
             style={{ background: 'rgba(79,140,255,0.06)', border: '1px solid rgba(79,140,255,0.2)' }}>
          <h2 className="text-xs font-semibold mb-2" style={{ color: 'var(--accent)' }}>
            💡 이 분류를 선택한 이유
          </h2>
          <p className="text-sm" style={{ color: 'var(--text-dim)' }}>
            {trend.reason}
          </p>
        </div>
      )}

      {/* 원문 보기 */}
      <a
        href={trend.url}
        target="_blank"
        rel="noopener noreferrer"
        className="block w-full py-3 text-center rounded-xl text-sm font-semibold transition-all"
        style={{ background: 'var(--accent)', color: '#fff' }}
      >
        원문 보기 →
      </a>
    </main>
  );
}
