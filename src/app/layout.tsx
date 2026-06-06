import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Trend Compass — 나만의 트렌드 나침반',
  description: 'AI가 선별한 오늘의 트렌드를 관심사 기반으로 큐레이션합니다.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko" className="h-full">
      <body className="min-h-full">{children}</body>
    </html>
  );
}
