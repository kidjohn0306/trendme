'use client';
import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { getPreferences, saveTrends } from '@/lib/storage';
import { TrendItem, Classification } from '@/types';
import TrendCard from '@/components/TrendCard';

const FILTER_TABS: { key: Classification | 'all'; label: string }[] = [
  { key: 'all', label: '전체' },
  { key: 'must_see', label: '꼭 봐야 함' },
  { key: 'might_interest', label: '관심 있을 수 있음' },
  { key: 'ignore', label: '무시해도 됨' },
];

export default function TrendsPage() {
  const router = useRouter();
  const [trends, setTrends] = useState<TrendItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [usingMock, setUsingMock] = useState(false);
  const [activeFilter, setActiveFilter] = useState<Classification | 'all'>('all');

  const fetchTrends = useCallback(async () => {
    setLoading(true);
    setError('');
    const prefs = getPreferences();
    if (!prefs) {
      router.push('/');
      return;
    }

    try {
      const res = await fetch('/api/trends', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(prefs),
      });
      if (!res.ok) throw new Error('서버 오류');
      const data = await res.json();
      setTrends(data.trends);
      saveTrends(data.trends);
      setUsingMock(data.usingMock);
    } catch {
      setError('트렌드를 불러오는 중 오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    fetchTrends();
  }, [fetchTrends]);

  const filtered =
    activeFilter === 'all'
      ? trends
      : trends.filter((t) => t.classification === activeFilter);

  const counts = {
    all: trends.length,
    must_see: trends.filter((t) => t.classification === 'must_see').length,
    might_interest: trends.filter((t) => t.classification === 'might_interest').length,
    ignore: trends.filter((t) => t.classification === 'ignore').length,
  };

  return (
    <main className="min-h-screen max-w-2xl mx-auto px-4 py-8">
      {/* 헤더 */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold" style={{ color: 'var(--text)' }}>
            🧭 오늘의 트렌드
          </h1>
          <p className="text-xs mt-0.5" style={{ color: 'var(--text-dim)' }}>
            {new Date().toLocaleDateString('ko-KR', { month: 'long', day: 'numeric', weekday: 'short' })}
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={fetchTrends}
            className="px-3 py-1.5 rounded-lg text-xs font-medium border transition-all"
            style={{ borderColor: 'var(--border)', color: 'var(--text-dim)', background: 'var(--bg-card)' }}
          >
            새로고침
          </button>
          <button
            onClick={() => router.push('/')}
            className="px-3 py-1.5 rounded-lg text-xs font-medium border transition-all"
            style={{ borderColor: 'var(--border)', color: 'var(--text-dim)', background: 'var(--bg-card)' }}
          >
            관심사 변경
          </button>
        </div>
      </div>

      {/* 목 데이터 알림 */}
      {usingMock && !loading && (
        <div className="mb-4 px-4 py-3 rounded-xl text-xs"
             style={{ background: 'rgba(245,158,66,0.1)', border: '1px solid rgba(245,158,66,0.3)', color: 'var(--warn)' }}>
          ⚠️ API 키가 설정되지 않아 샘플 데이터를 표시합니다. <code className="font-mono">.env.local</code>에 키를 추가하면 실제 트렌드를 불러올 수 있습니다.
        </div>
      )}

      {/* 필터 탭 */}
      {!loading && trends.length > 0 && (
        <div className="flex gap-2 mb-5 overflow-x-auto pb-1">
          {FILTER_TABS.map((tab) => {
            const count = counts[tab.key];
            const active = activeFilter === tab.key;
            return (
              <button
                key={tab.key}
                onClick={() => setActiveFilter(tab.key)}
                className="flex-shrink-0 px-3 py-1.5 rounded-lg text-xs font-medium transition-all border"
                style={{
                  background: active ? 'rgba(79,140,255,0.15)' : 'var(--bg-card)',
                  borderColor: active ? 'var(--accent)' : 'var(--border)',
                  color: active ? 'var(--accent)' : 'var(--text-dim)',
                }}
              >
                {tab.label}
                <span className="ml-1.5 px-1.5 py-0.5 rounded-full text-[10px]"
                      style={{ background: active ? 'rgba(79,140,255,0.2)' : 'rgba(255,255,255,0.06)' }}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* 로딩 */}
      {loading && (
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-24 rounded-xl animate-pulse"
                 style={{ background: 'var(--bg-card)' }} />
          ))}
          <p className="text-center text-xs mt-4" style={{ color: 'var(--text-dim)' }}>
            AI가 트렌드를 분석하고 있습니다...
          </p>
        </div>
      )}

      {/* 에러 */}
      {error && (
        <div className="text-center py-12">
          <p className="text-sm mb-3" style={{ color: 'var(--danger)' }}>{error}</p>
          <button onClick={fetchTrends}
                  className="px-4 py-2 rounded-lg text-sm"
                  style={{ background: 'var(--bg-card)', color: 'var(--text)', border: '1px solid var(--border)' }}>
            다시 시도
          </button>
        </div>
      )}

      {/* 트렌드 목록 */}
      {!loading && !error && (
        <div className="space-y-3">
          {filtered.length === 0 ? (
            <p className="text-center py-12 text-sm" style={{ color: 'var(--text-dim)' }}>
              해당 분류의 트렌드가 없습니다.
            </p>
          ) : (
            filtered.map((trend, idx) => (
              <TrendCard key={trend.id} trend={trend} rank={idx + 1} />
            ))
          )}
        </div>
      )}
    </main>
  );
}
