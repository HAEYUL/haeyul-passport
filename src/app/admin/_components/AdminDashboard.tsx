'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import {
  getDashboardStats,
  getTodayVipVisitors,
  getSignupTrend,
  type DashboardStats,
  type TodayVipVisitor,
} from '@/app/admin/actions';
import { getTodayKST, getMonthRange } from '@/lib/utils';
import Icon, { type IconName } from '@/components/Icon';
import AdminShell from './AdminShell';
import StoreFilterBar from './StoreFilterBar';

interface AdminDashboardProps {
  username: string;
}

/** 상세 현황 카드 공통 모양 */
const CARD_CLASS = 'bg-white rounded-[14px] p-4 sm:p-5 shadow-card border border-[#E8E4DA]';

function CardIcon({ name }: { name: IconName }) {
  return (
    <span className="mb-3 grid h-9 w-9 place-items-center rounded-[10px] bg-[#F5F1E8] text-[#8A6A2E]">
      <Icon name={name} />
    </span>
  );
}

function StatCard({
  label,
  value,
  unit,
  href,
  icon,
  accent,
}: {
  label: string;
  value: number;
  unit: string;
  href: string;
  icon: IconName;
  accent?: string;
}) {
  return (
    <Link href={href} className={`block transition-colors hover:border-[#D2B578] ${CARD_CLASS}`}>
      <CardIcon name={icon} />
      <p className="text-sm font-medium text-[#6B6B5E]">{label}</p>
      <p className={`mt-0.5 whitespace-nowrap font-serif text-[26px] font-bold leading-tight ${accent || 'text-[#1C3A27]'}`}>
        {value.toLocaleString()}
        <span className="ml-1 font-sans text-sm font-medium text-[#6B6B5E]">{unit}</span>
      </p>
    </Link>
  );
}

/** 맨 위 초록 띠 안의 핵심 숫자 한 칸 */
function KpiCell({ label, value, unit, href }: { label: string; value: number; unit: string; href: string }) {
  return (
    <Link href={href} className="relative z-10 block bg-[#1C3A27]/35 px-4 py-4 transition-colors hover:bg-[#1C3A27]/0 sm:px-6 sm:py-5">
      <p className="text-[13.5px] text-[#D5E0D7]">{label}</p>
      <p className="mt-1 whitespace-nowrap font-serif text-[28px] font-bold leading-tight text-[#F6F2E4] sm:text-[32px]">
        {value.toLocaleString()}
        <span className="ml-1 font-sans text-sm font-medium text-[#ECD9AE]">{unit}</span>
      </p>
    </Link>
  );
}

/** 선택한 연월의 신규가입 인원만 조회하는 카드 (다른 StatCard와 같은 크기) */
function MonthlySignupCard({ storeId }: { storeId: string | null }) {
  const [month, setMonth] = useState(getTodayKST().slice(0, 7));
  const [count, setCount] = useState<number | null>(null);
  const [error, setError] = useState('');

  const fetchCount = useCallback(async () => {
    setCount(null);
    const { start, end } = getMonthRange(month);
    const result = await getSignupTrend('month', start, end, storeId);
    if (result.success && result.data) {
      setCount(result.data.total);
      setError('');
    } else if (!result.success) {
      setError(result.error || '조회할 수 없습니다.');
    }
  }, [month, storeId]);

  useEffect(() => {
    fetchCount();
  }, [fetchCount]);

  const thisMonth = getTodayKST().slice(0, 7);
  const [year, mon] = month.split('-').map(Number);
  // 월을 앞뒤로 옮깁니다 (이번 달 이후로는 넘어가지 않음)
  function shiftMonth(delta: number) {
    const d = new Date(Date.UTC(year, mon - 1 + delta, 1));
    const next = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
    if (next <= thisMonth) setMonth(next);
  }

  return (
    <div className={CARD_CLASS}>
      <CardIcon name="calendar" />
      <p className="text-sm font-medium text-[#6B6B5E]">월별 신규가입</p>
      <p className="mt-0.5 whitespace-nowrap font-serif text-[26px] font-bold leading-tight text-[#1C3A27]">
        {count === null ? '···' : count.toLocaleString()}
        <span className="ml-1 font-sans text-sm font-medium text-[#6B6B5E]">명</span>
      </p>
      {/* 좁은 카드에서도 잘리지 않도록 달력 입력 대신 "2026년 9월" + ◀ ▶ 버튼으로 월을 고릅니다 */}
      <p className="mt-2 whitespace-nowrap text-sm font-bold text-[#333]">
        {year}년 {mon}월
      </p>
      <div className="mt-1 flex gap-2">
        <button
          type="button"
          onClick={() => shiftMonth(-1)}
          aria-label="이전 달"
          className="flex-1 !min-h-[36px] rounded-lg border border-[#D4D0C8] text-sm text-[#2D5A3D] hover:bg-[#F5F5EC]"
        >
          ◀
        </button>
        <button
          type="button"
          onClick={() => shiftMonth(1)}
          disabled={month >= thisMonth}
          aria-label="다음 달"
          className="flex-1 !min-h-[36px] rounded-lg border border-[#D4D0C8] text-sm text-[#2D5A3D] hover:bg-[#F5F5EC]
                     disabled:opacity-30 disabled:cursor-not-allowed"
        >
          ▶
        </button>
      </div>
      {error && <p className="mt-1 text-xs text-[#D4442A]">{error}</p>}
    </div>
  );
}

export default function AdminDashboard({ username }: AdminDashboardProps) {
  const [storeId, setStoreId] = useState<string | null>(null);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [vipVisitors, setVipVisitors] = useState<TodayVipVisitor[]>([]);
  const [error, setError] = useState('');

  const fetchStats = useCallback(async () => {
    const result = await getDashboardStats(storeId);
    if (result.success && result.data) {
      setStats(result.data);
    } else if (!result.success) {
      setError(result.error || '통계를 불러올 수 없습니다.');
    }
  }, [storeId]);

  const fetchVipVisitors = useCallback(async () => {
    const result = await getTodayVipVisitors();
    if (result.success && result.data) {
      setVipVisitors(result.data);
    }
  }, []);

  useEffect(() => {
    setStats(null);
    fetchStats();
  }, [fetchStats]);

  useEffect(() => {
    fetchVipVisitors();
  }, [fetchVipVisitors]);

  const now = new Date();
  const dateStr = now.toLocaleDateString('ko-KR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  return (
    <AdminShell
      active="dashboard"
      eyebrow="DASHBOARD"
      title="대시보드"
      description={`${dateStr} · ${username}님 로그인 중`}
    >

        <StoreFilterBar value={storeId} onChange={setStoreId} />

        {vipVisitors.length > 0 && (
          <div className="bg-[#FBF6E9] border border-[#E3D3AC] rounded-[14px] px-5 py-4">
            <p className="text-[15px] font-semibold text-[#8A5800] mb-1">
              <Icon name="star" className="inline-block mr-1.5 -mt-1" />
              오늘 방문한 VIP 고객: <span className="font-bold">{vipVisitors.map((v) => v.name).join(', ')}님</span>
            </p>
            <Link href="/admin/customers?filter=vip" className="inline-flex text-sm font-semibold text-[#8A5800] hover:text-[#6B4200] underline underline-offset-2">
              VIP 관리에서 상세 보기 →
            </Link>
          </div>
        )}

        {error && (
          <div className="bg-[#FFF8F0] border-2 border-[#F0D4B8] text-[#996633] px-5 py-4 rounded-xl text-[15px] font-medium shadow-sm">
            {error}
          </div>
        )}

        {!stats ? (
          <div className="space-y-5">
            <div className="h-32 rounded-[18px] bg-[#DDE5DC] animate-pulse" />
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
              {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                <div key={i} className="h-32 rounded-[14px] bg-[#E8E8E0] animate-pulse" />
              ))}
            </div>
          </div>
        ) : (
          <>
            {/* 핵심 지표 */}
            <div className="green-band grid grid-cols-2 gap-px rounded-[18px] md:grid-cols-4">
              <KpiCell label="전체 회원수" value={stats.totalCustomers} unit="명" href="/admin/customers" />
              <KpiCell label="오늘 방문" value={stats.todayVisits} unit="명" href="/admin/customers?filter=todayVisits" />
              <KpiCell label="이번달 발급 할인권" value={stats.monthlyIssuedRewards} unit="개" href="/admin/rewards" />
              <KpiCell label="이번달 사용 할인권" value={stats.monthlyUsedRewards} unit="개" href="/admin/rewards" />
            </div>

            <h2 className="pt-1 font-serif text-lg font-bold text-[#1C3A27]">상세 현황</h2>
            {/* 상세 지표 */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
              <StatCard
                label="이번달 신규가입"
                icon="user"
                value={stats.newCustomersThisMonth}
                unit="명"
                href="/admin/customers?filter=newThisMonth"
              />
              <MonthlySignupCard storeId={storeId} />
              <StatCard
                label="미사용 할인권"
                icon="ticket"
                value={stats.unclaimedRewards}
                unit="개"
                href="/admin/customers?filter=unclaimedRewards"
                accent="text-[#8A5800]"
              />
              <StatCard
                label="오늘 할인권 사용"
                icon="check"
                value={stats.todayRewardsUsed}
                unit="개"
                href="/admin/customers?filter=todayRewardsUsed"
              />
              <StatCard
                label="해율푸드 VIP"
                icon="star"
                value={stats.vipCount}
                unit="명"
                href="/admin/customers?filter=vip"
                accent="text-[#8A5800]"
              />
              <StatCard
                label="장기 미방문"
                icon="clock"
                value={stats.longAbsentCount}
                unit="명"
                href="/admin/customers?filter=longAbsent&days=30"
                accent="text-[#D4442A]"
              />
              <StatCard
                label="세 매장 완주"
                icon="medal"
                value={stats.allStoresCompletedCount}
                unit="명"
                href="/admin/customers?filter=allStoresCompleted"
                accent="text-[#204A6E]"
              />
              <StatCard
                label="한 곳만 남은 고객"
                icon="pin"
                value={stats.oneStoreLeftCount}
                unit="명"
                href="/admin/customers?filter=oneStoreLeft"
              />
            </div>
          </>
        )}
    </AdminShell>
  );
}
