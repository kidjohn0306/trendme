'use client';
import { Classification } from '@/types';

const CONFIG: Record<Classification, { label: string; color: string }> = {
  must_see: { label: '꼭 봐야 함', color: 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40' },
  might_interest: { label: '관심 있을 수 있음', color: 'bg-blue-500/20 text-blue-400 border border-blue-500/40' },
  ignore: { label: '무시해도 됨', color: 'bg-zinc-700/40 text-zinc-500 border border-zinc-600/40' },
};

export default function ClassificationBadge({ value }: { value: Classification }) {
  const { label, color } = CONFIG[value];
  return (
    <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${color}`}>
      {label}
    </span>
  );
}
