'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { savePreferences, getPreferences } from '@/lib/storage';

const INTERESTS = [
  { id: 'ai', label: 'AI / 기술', emoji: '🤖' },
  { id: 'job', label: '취업 / 커리어', emoji: '💼' },
  { id: 'startup', label: '스타트업', emoji: '🚀' },
  { id: 'invest', label: '투자 / 주식', emoji: '📈' },
  { id: 'crypto', label: '코인 / 블록체인', emoji: '₿' },
  { id: 'health', label: '건강 / 운동', emoji: '💪' },
  { id: 'selfdev', label: '자기계발', emoji: '📚' },
  { id: 'coding', label: '코딩 / 개발', emoji: '💻' },
  { id: 'realestate', label: '부동산', emoji: '🏠' },
  { id: 'global', label: '해외 / 글로벌', emoji: '🌍' },
];

const GOALS = [
  { id: 'get_job', label: '취업 / 이직 준비', emoji: '🎯' },
  { id: 'grow_income', label: '수입 증대', emoji: '💰' },
  { id: 'learn_skill', label: '새 기술 습득', emoji: '🧠' },
  { id: 'health_manage', label: '건강 관리', emoji: '🏃' },
  { id: 'stay_updated', label: '트렌드 파악', emoji: '📡' },
  { id: 'invest_grow', label: '자산 형성', emoji: '📊' },
];

export default function OnboardingPage() {
  const router = useRouter();
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);
  const [selectedGoals, setSelectedGoals] = useState<string[]>([]);

  useEffect(() => {
    const prefs = getPreferences();
    if (prefs) {
      setSelectedInterests(prefs.interests);
      setSelectedGoals(prefs.goals);
    }
  }, []);

  function toggle<T>(arr: T[], item: T): T[] {
    return arr.includes(item) ? arr.filter((i) => i !== item) : [...arr, item];
  }

  function handleStart() {
    if (selectedInterests.length === 0 || selectedGoals.length === 0) return;
    savePreferences({ interests: selectedInterests, goals: selectedGoals });
    router.push('/trends');
  }

  const canStart = selectedInterests.length > 0 && selectedGoals.length > 0;

  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-4 py-12">
      {/* 헤더 */}
      <div className="text-center mb-10">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs mb-4"
             style={{ background: 'rgba(79,140,255,0.12)', color: 'var(--accent)', border: '1px solid rgba(79,140,255,0.25)' }}>
          🧭 Trend Compass
        </div>
        <h1 className="text-3xl font-bold mb-3" style={{ color: 'var(--text)' }}>
          나에게 맞는 트렌드만 <br />
          <span style={{ color: 'var(--accent)' }}>골라서 보여드릴게요</span>
        </h1>
        <p className="text-sm" style={{ color: 'var(--text-dim)' }}>
          관심사와 목표를 선택하면 AI가 오늘의 트렌드를 분류해드립니다
        </p>
      </div>

      <div className="w-full max-w-xl space-y-8">
        {/* 관심사 */}
        <section>
          <h2 className="text-sm font-semibold mb-3" style={{ color: 'var(--text-dim)' }}>
            관심 분야 선택 <span className="text-xs">(복수 선택)</span>
          </h2>
          <div className="flex flex-wrap gap-2">
            {INTERESTS.map((item) => {
              const selected = selectedInterests.includes(item.id);
              return (
                <button
                  key={item.id}
                  onClick={() => setSelectedInterests(toggle(selectedInterests, item.id))}
                  className="px-3 py-2 rounded-xl text-sm font-medium transition-all border"
                  style={{
                    background: selected ? 'rgba(79,140,255,0.15)' : 'var(--bg-card)',
                    borderColor: selected ? 'var(--accent)' : 'var(--border)',
                    color: selected ? 'var(--accent)' : 'var(--text-dim)',
                  }}
                >
                  {item.emoji} {item.label}
                </button>
              );
            })}
          </div>
        </section>

        {/* 목표 */}
        <section>
          <h2 className="text-sm font-semibold mb-3" style={{ color: 'var(--text-dim)' }}>
            현재 목표 선택 <span className="text-xs">(복수 선택)</span>
          </h2>
          <div className="flex flex-wrap gap-2">
            {GOALS.map((item) => {
              const selected = selectedGoals.includes(item.id);
              return (
                <button
                  key={item.id}
                  onClick={() => setSelectedGoals(toggle(selectedGoals, item.id))}
                  className="px-3 py-2 rounded-xl text-sm font-medium transition-all border"
                  style={{
                    background: selected ? 'rgba(167,139,250,0.15)' : 'var(--bg-card)',
                    borderColor: selected ? 'var(--accent3)' : 'var(--border)',
                    color: selected ? 'var(--accent3)' : 'var(--text-dim)',
                  }}
                >
                  {item.emoji} {item.label}
                </button>
              );
            })}
          </div>
        </section>

        {/* 시작 버튼 */}
        <button
          onClick={handleStart}
          disabled={!canStart}
          className="w-full py-3.5 rounded-xl font-semibold text-sm transition-all"
          style={{
            background: canStart ? 'var(--accent)' : 'rgba(255,255,255,0.06)',
            color: canStart ? '#fff' : 'var(--text-dim)',
            cursor: canStart ? 'pointer' : 'not-allowed',
          }}
        >
          {canStart
            ? `오늘의 트렌드 보기 →`
            : '관심사와 목표를 각각 1개 이상 선택해주세요'}
        </button>
      </div>
    </main>
  );
}
