'use client';
import Link from 'next/link';
import { TrendItem } from '@/types';
import ClassificationBadge from './ClassificationBadge';

function formatCount(n: number): string {
  if (n >= 10000) return `${Math.floor(n / 10000)}만`;
  if (n >= 1000) return `${Math.floor(n / 1000)}천`;
  return String(n);
}

function timeAgo(iso: string): string {
  const diff = (Date.now() - new Date(iso).getTime()) / 1000;
  if (diff < 3600) return `${Math.floor(diff / 60)}분 전`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}시간 전`;
  return `${Math.floor(diff / 86400)}일 전`;
}

export default function TrendCard({ trend, rank }: { trend: TrendItem; rank: number }) {
  return (
    <Link href={`/trends/${trend.id}`}>
      <div
        className="flex gap-4 p-4 rounded-xl border border-[var(--border)] hover:border-[var(--accent)]/50
                   transition-all cursor-pointer group shadow-sm hover:shadow-md"
        style={{ backgroundColor: 'var(--bg-card)' }}
      >
        {/* 순위 */}
        <div className="flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold"
             style={{ background: rank <= 3 ? 'rgba(59,123,252,0.12)' : 'rgba(0,0,0,0.05)',
                      color: rank <= 3 ? 'var(--accent)' : 'var(--text-dim)' }}>
          {rank}
        </div>

        {/* 썸네일 (유튜브) */}
        {trend.thumbnailUrl && (
          <img
            src={trend.thumbnailUrl}
            alt={trend.title}
            className="flex-shrink-0 w-24 h-16 object-cover rounded-lg"
          />
        )}

        {/* 내용 */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <ClassificationBadge value={trend.classification} />
            <span className="text-xs" style={{ color: 'var(--text-dim)' }}>
              {trend.source === 'youtube' ? '📺 YouTube' : '📰 네이버'}
            </span>
          </div>
          <p className="font-semibold text-sm leading-snug line-clamp-2 group-hover:text-[var(--accent)] transition-colors"
             style={{ color: 'var(--text)' }}>
            {trend.title}
          </p>
          <div className="flex items-center gap-3 mt-1.5 text-xs" style={{ color: 'var(--text-dim)' }}>
            {trend.channelName && <span>{trend.channelName}</span>}
            {trend.viewCount && <span>조회 {formatCount(trend.viewCount)}</span>}
            <span>{timeAgo(trend.publishedAt)}</span>
          </div>
        </div>
      </div>
    </Link>
  );
}
