'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  getCustomerListPage,
  exportCustomerList,
  getTierBreakdown,
  updateCustomerAdminNote,
  type CustomerListItem,
  type CustomerListFilter,
  type TierBreakdownItem,
} from '@/app/admin/actions';
import { formatDateKR, getTodayKST, maskPhone } from '@/lib/utils';
import { getAllTiers, getVisitTierInfo, type VisitTierKey } from '@/lib/tiers';
import { getStoreAdminColor } from '@/lib/storeColors';
import AdminShell from '../../_components/AdminShell';
import TabPill, { tabPillClass, TabIcon } from '../../_components/TabPill';
import Icon, { type IconName } from '@/components/Icon';
import StoreFilterBar from '../../_components/StoreFilterBar';
import ManualRegisterModal from './ManualRegisterModal';

function AdminNoteCell({
  customerId,
  note,
  onSaved,
}: {
  customerId: string;
  note: string | null;
  onSaved: () => void;
}) {
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(note || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!editing) {
    return (
      <div className="flex items-start justify-between gap-2">
        <p className="text-[#555] whitespace-pre-line">{note || '메모 없음'}</p>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setValue(note || '');
            setEditing(true);
          }}
          className="flex-shrink-0 text-xs text-[#2D5A3D] underline"
        >
          수정
        </button>
      </div>
    );
  }

  async function handleSave() {
    setLoading(true);
    setError('');
    const result = await updateCustomerAdminNote(customerId, value);
    setLoading(false);
    if (result.success) {
      setEditing(false);
      onSaved();
    } else {
      setError(result.error || '저장 중 오류가 발생했습니다.');
    }
  }

  return (
    <div className="space-y-1 min-w-[200px]" onClick={(e) => e.stopPropagation()}>
      <textarea
        value={value}
        onChange={(e) => setValue(e.target.value)}
        rows={2}
        placeholder="메모를 입력하세요"
        className="w-full px-2 py-1.5 text-sm border-2 border-[#D4D0C8] rounded-lg focus:border-[#2D5A3D] focus:outline-none resize-none"
      />
      {error && <p className="text-[10px] text-[#D4442A]">{error}</p>}
      <div className="flex justify-end gap-2">
        <button type="button" onClick={() => setEditing(false)} disabled={loading} className="text-xs text-[#6B6B5E] underline">
          취소
        </button>
        <button
          type="button"
          onClick={handleSave}
          disabled={loading}
          className="text-xs font-semibold text-[#2D5A3D] underline disabled:opacity-50"
        >
          {loading ? '저장 중...' : '저장'}
        </button>
      </div>
    </div>
  );
}

const FILTER_INFO: Record<CustomerListFilter, { title: string; description: string }> = {
  all: {
    title: '고객관리',
    description: '이름, 전화번호로 검색할 수 있습니다.',
  },
  todayVisits: {
    title: '오늘 방문 고객',
    description: '오늘 매장을 방문한 고객 목록입니다.',
  },
  newThisMonth: {
    title: '이번달 신규가입 고객',
    description: '이번 달에 새로 가입한 고객 목록입니다.',
  },
  unclaimedRewards: {
    title: '미사용 할인권 보유 고객',
    description: '아직 사용하지 않은 할인권을 가지고 있는 고객 목록입니다.',
  },
  todayRewardsUsed: {
    title: '오늘 할인권 사용 고객',
    description: '오늘 할인권을 사용한 고객 목록입니다.',
  },
  vip: {
    title: '해율푸드 VIP 고객',
    description: '해율푸드 VIP 등급(최고 등급)에 도달한 고객 목록입니다.',
  },
  longAbsent: {
    title: '장기 미방문 고객',
    description: '기준 일수 이상 매장을 방문하지 않은 고객 목록입니다.',
  },
  tier: {
    title: '등급별 고객',
    description: '등급을 선택하면 해당 등급 고객 목록을 볼 수 있습니다.',
  },
  birthdayThisMonth: {
    title: '이번달 생일 고객',
    description: '이번 달이 생일인 고객 목록입니다.',
  },
  visitedStore: {
    title: '매장별 방문 고객',
    description: '위에서 매장을 선택하면, 가입 매장과 무관하게 그 매장을 한 번이라도 방문한 고객 전체를 볼 수 있습니다. (신메뉴 안내 등 매장별 문자 발송에 사용)',
  },
  missingBirthDate: {
    title: '생년월일 미입력 고객',
    description: '생년월일을 등록하지 않은 고객 목록입니다. 생년월일은 본인 확인에 쓰이므로 등록을 유도하는 안내 문자에 활용하세요.',
  },
  tierUpThisMonth: {
    title: '이번달 등급 승급 고객',
    description: '이번 달에 등급이 올라(5·10·20·30회) 등급 업그레이드 축하 선물을 받은 고객 목록입니다.',
  },
  allStoresCompleted: {
    title: '세 매장 완주 고객',
    description: '해율만두전골 · 곤드레밥집 · 정담명가 남원추어탕을 모두 방문해 세 매장 완주 선물을 받은 고객 목록입니다. 완주일과 선물 사용 여부를 확인할 수 있습니다.',
  },
  oneStoreLeft: {
    title: '한 곳만 남은 고객',
    description: '세 매장 중 두 곳을 방문해, 한 곳만 더 가면 완주 선물을 받는 고객 목록입니다. 위에서 매장을 고르면 그 매장만 남은 고객으로 좁혀집니다. ("○○만 방문하시면 완주 선물" 문자 발송에 활용)',
  },
};

const LONG_ABSENT_DAY_OPTIONS = [30, 60, 90] as const;
const TIER_KEYS: VisitTierKey[] = ['sprout', 'leaf', 'tree', 'forest', 'vip'];

function isCustomerListFilter(value: string | null): value is CustomerListFilter {
  return (
    value === 'todayVisits' ||
    value === 'newThisMonth' ||
    value === 'unclaimedRewards' ||
    value === 'todayRewardsUsed' ||
    value === 'vip' ||
    value === 'longAbsent' ||
    value === 'tier' ||
    value === 'birthdayThisMonth' ||
    value === 'visitedStore' ||
    value === 'missingBirthDate' ||
    value === 'tierUpThisMonth' ||
    value === 'allStoresCompleted' ||
    value === 'oneStoreLeft'
  );
}

function isVisitTierKey(value: string | null): value is VisitTierKey {
  return !!value && TIER_KEYS.includes(value as VisitTierKey);
}

function csvCell(value: string): string {
  return `"${value.replace(/"/g, '""')}"`;
}

// CSV를 엑셀에서 열 때 한글이 깨지지 않도록 붙이는 UTF-8 BOM
const BOM = String.fromCharCode(0xfeff);

function exportCustomersCsv(customers: CustomerListItem[], filter: CustomerListFilter) {
  const isVip = filter === 'vip';
  const headers = ['성함', '여권번호', '연락처', '방문 횟수', '등급', '가입일', '최근 방문일', '혜택·소식 수신동의'];
  if (isVip) {
    headers.push('VIP 달성일', '감사 할인권', '관리자 메모');
  } else if (filter === 'allStoresCompleted') {
    headers.push('완주일', '완주 선물');
  } else if (filter === 'oneStoreLeft') {
    headers.push('남은 매장');
  }
  const rows = customers.map((c) => {
    const row = [
      c.name,
      c.customerNumber,
      c.phone,
      `${c.visitCount}회`,
      getVisitTierInfo(c.visitCount).label,
      formatDateKR(c.createdAt),
      c.recentVisitDate ? formatDateKR(c.recentVisitDate) : '-',
      c.marketingConsent ? '동의' : '미동의',
    ];
    if (isVip) {
      row.push(
        c.vipAchievedAt ? formatDateKR(c.vipAchievedAt) : '-',
        c.giftUsed ? '사용 완료' : '미사용',
        c.adminNote || ''
      );
    } else if (filter === 'allStoresCompleted') {
      row.push(
        c.allStoresCompletedAt ? formatDateKR(c.allStoresCompletedAt) : '-',
        c.allStoresGiftUsed ? '사용 완료' : '미사용'
      );
    } else if (filter === 'oneStoreLeft') {
      row.push(c.missingStoreName || '-');
    }
    return row;
  });

  const csv = [headers, ...rows].map((row) => row.map(csvCell).join(',')).join('\r\n');
  const blob = new Blob([BOM + csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `고객명단_${getTodayKST()}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

const FILTER_LINKS: { filter: CustomerListFilter; label: string; icon: IconName }[] = [
  { filter: 'tier', label: '등급', icon: 'chart' },
  { filter: 'birthdayThisMonth', label: '이번달 생일', icon: 'cake' },
  { filter: 'visitedStore', label: '매장별 방문자', icon: 'store' },
  { filter: 'missingBirthDate', label: '생일 미입력', icon: 'pen' },
  { filter: 'allStoresCompleted', label: '세 매장 완주', icon: 'medal' },
  { filter: 'oneStoreLeft', label: '한 곳만 남은 고객', icon: 'pin' },
  { filter: 'tierUpThisMonth', label: '이번달 등급승급', icon: 'trend' },
];

export default function CustomerList() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const filter: CustomerListFilter = isCustomerListFilter(searchParams.get('filter'))
    ? (searchParams.get('filter') as CustomerListFilter)
    : 'all';

  const tierKey = isVisitTierKey(searchParams.get('tierKey')) ? (searchParams.get('tierKey') as VisitTierKey) : undefined;
  const isTierMenu = filter === 'tier' && !tierKey;

  const parsedDays = Number(searchParams.get('days'));
  const longAbsentDays = LONG_ABSENT_DAY_OPTIONS.includes(parsedDays as 30 | 60 | 90)
    ? parsedDays
    : LONG_ABSENT_DAY_OPTIONS[0];

  const [query, setQuery] = useState('');
  const [storeId, setStoreId] = useState<string | null>(null);
  const [marketingConsent, setMarketingConsent] = useState<boolean | null>(null);
  const [customers, setCustomers] = useState<CustomerListItem[] | null>(null);
  const [totalCount, setTotalCount] = useState<number | null>(null);
  const [exporting, setExporting] = useState(false);
  const [exportMessage, setExportMessage] = useState('');
  const [tierBreakdown, setTierBreakdown] = useState<TierBreakdownItem[] | null>(null);
  const [error, setError] = useState('');
  const [showManualRegisterModal, setShowManualRegisterModal] = useState(false);

  const fetchCustomers = useCallback(async (q: string) => {
    setCustomers(null);
    setTotalCount(null);
    setExportMessage('');
    const result = await getCustomerListPage(q, filter, longAbsentDays, tierKey, storeId, marketingConsent);
    if (result.success && result.data) {
      setCustomers(result.data.items);
      setTotalCount(result.data.totalCount);
      setError('');
    } else if (!result.success) {
      setError(result.error || '고객 목록을 불러올 수 없습니다.');
    }
  }, [filter, longAbsentDays, tierKey, storeId, marketingConsent]);

  // 엑셀 저장은 화면에 보이는 목록이 아니라, 지금 조건에 맞는 고객 전체를 받아 저장합니다.
  async function handleExport() {
    setExporting(true);
    setExportMessage('');
    const result = await exportCustomerList(query, filter, longAbsentDays, tierKey, storeId, marketingConsent);
    setExporting(false);
    if (result.success && result.data) {
      if (result.data.length === 0) {
        setExportMessage('저장할 고객이 없습니다.');
        return;
      }
      exportCustomersCsv(result.data, filter);
      setExportMessage(`총 ${result.data.length.toLocaleString()}명을 엑셀로 저장했습니다.`);
    } else {
      setExportMessage(result.error || '엑셀 저장 중 오류가 발생했습니다.');
    }
  }

  const fetchTierBreakdown = useCallback(async () => {
    setTierBreakdown(null);
    const result = await getTierBreakdown(storeId);
    if (result.success && result.data) {
      setTierBreakdown(result.data);
      setError('');
    } else if (!result.success) {
      setError(result.error || '등급 정보를 불러올 수 없습니다.');
    }
  }, [storeId]);

  useEffect(() => {
    if (isTierMenu) {
      fetchTierBreakdown();
    } else {
      fetchCustomers('');
    }
  }, [isTierMenu, fetchTierBreakdown, fetchCustomers]);

  useEffect(() => {
    if (isTierMenu) return;
    const timer = setTimeout(() => {
      fetchCustomers(query);
    }, 300);
    return () => clearTimeout(timer);
  }, [query, fetchCustomers, isTierMenu]);

  let title = FILTER_INFO[filter].title;
  let description = FILTER_INFO[filter].description;
  if (filter === 'tier' && tierKey) {
    const tierDef = getAllTiers().find((t) => t.key === tierKey);
    if (tierDef) {
      title = `${tierDef.label} 등급 고객`;
      description = `현재 ${tierDef.label} 등급인 고객 목록입니다.`;
    }
  }

  return (
    <>
    <AdminShell
      active={filter === 'vip' ? 'vip' : 'customers'}
      eyebrow="CUSTOMERS"
      title={title}
      description={
        <>
          {description}
          {filter !== 'all' && (
            <Link href="/admin/customers" className="mt-1 block w-fit font-semibold text-[#2D5A3D] underline underline-offset-2">
              ← 전체 고객으로 돌아가기
            </Link>
          )}
        </>
      }
    >

        <StoreFilterBar value={storeId} onChange={setStoreId} />

        {!isTierMenu && (
          <div className="flex flex-wrap gap-2">
            {([
              { label: '수신동의 전체', value: null },
              { label: '수신동의', value: true },
              { label: '수신미동의', value: false },
            ] as const).map((opt) => (
              <TabPill
                key={String(opt.value)}
                label={opt.label}
                active={marketingConsent === opt.value}
                onClick={() => setMarketingConsent(opt.value)}
              />
            ))}
          </div>
        )}

        {!isTierMenu && (
          <div className="flex flex-wrap gap-2">
            {FILTER_LINKS.map((f) => (
              <Link key={f.filter} href={`/admin/customers?filter=${f.filter}`} className={tabPillClass(filter === f.filter)}>
                <TabIcon name={f.icon} active={filter === f.filter} />
                {f.label}
              </Link>
            ))}
          </div>
        )}

        {filter === 'longAbsent' && (
          <div className="flex flex-wrap gap-2.5">
            {LONG_ABSENT_DAY_OPTIONS.map((days) => (
              <Link
                key={days}
                href={`/admin/customers?filter=longAbsent&days=${days}`}
                className={tabPillClass(longAbsentDays === days)}
              >
                {days}일 이상
              </Link>
            ))}
          </div>
        )}

        {!isTierMenu && (
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="이름 · 전화번호로 검색..."
            className="w-full px-5 py-3.5 text-[16px] border-2 border-[#E8E4DA] rounded-xl
                       bg-white placeholder-[#A8A89C]
                       focus:border-[#2D5A3D] focus:ring-2 focus:ring-[#2D5A3D] focus:ring-opacity-20 focus:outline-none transition-all duration-200 shadow-sm"
          />
        )}

        {error && (
          <div className="bg-[#FFF8F0] border-2 border-[#F0D4B8] text-[#996633] px-5 py-4 rounded-xl text-[15px] font-medium shadow-sm">
            {error}
          </div>
        )}

        {isTierMenu ? (
          !tierBreakdown ? (
            <div className="space-y-2">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="h-16 rounded-xl bg-[#E8E8E0] animate-pulse" />
              ))}
            </div>
          ) : (
            <ul className="space-y-2">
              {tierBreakdown.map((t) => (
                <li key={t.key}>
                  <Link
                    href={`/admin/customers?filter=tier&tierKey=${t.key}`}
                    className="flex items-center justify-between bg-white rounded-xl px-5 py-4
                               border border-[#E8E4DA] hover:bg-[#F5F5EC] transition-colors duration-200"
                  >
                    <span className="text-base font-semibold text-[#2D5A3D]">{t.label}</span>
                    <span className="font-serif text-lg font-bold text-[#1C3A27]">{t.count}명</span>
                  </Link>
                </li>
              ))}
            </ul>
          )
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-end gap-2.5">
              {totalCount != null && (
                <p className="mr-auto text-sm text-[#6B6B5E]">
                  총 <b className="text-[#2D5A3D]">{totalCount.toLocaleString()}명</b>
                  {customers && totalCount > customers.length && (
                    <> · 화면에는 {customers.length.toLocaleString()}명만 표시 (엑셀 저장 시 전체 포함)</>
                  )}
                </p>
              )}
              <button
                type="button"
                onClick={() => setShowManualRegisterModal(true)}
                className="inline-flex items-center gap-1.5 px-4 rounded-xl text-sm font-semibold bg-white text-[#2D5A3D] border border-[#E8E4DA]
                           hover:bg-[#F5F5EC] transition-all duration-200 hover:shadow-sm"
              >
                <Icon name="user" size={16} className="text-[#A8833F]" /> 신규 회원 등록
              </button>
              <button
                type="button"
                onClick={handleExport}
                disabled={!customers || customers.length === 0 || exporting}
                className="inline-flex items-center gap-1.5 px-4 rounded-xl text-sm font-semibold bg-white text-[#2D5A3D] border border-[#E8E4DA]
                           hover:bg-[#F5F5EC] transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed hover:shadow-sm"
              >
                <Icon name="save" size={16} className="text-[#A8833F]" /> {exporting ? '명단 만드는 중...' : '엑셀 저장'}
              </button>
              <button
                type="button"
                disabled
                title="추후 지원 예정입니다."
                className="inline-flex items-center gap-1.5 px-4 rounded-xl text-sm font-semibold bg-white text-[#999] border border-[#E8E4DA]
                           opacity-50 cursor-not-allowed"
              >
                톡
              </button>
            </div>
            {exportMessage && <p className="text-right text-sm font-semibold text-[#2D5A3D]">{exportMessage}</p>}

            {!customers ? (
              <div className="space-y-2">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-12 rounded-xl bg-[#E8E8E0] animate-pulse" />
                ))}
              </div>
            ) : customers.length === 0 ? (
              <div className="bg-white rounded-2xl p-4 sm:p-6 shadow-card border border-[#E8E4DA] text-center">
                <p className="text-[15px] text-[#6B6B5E]">
                  {filter === 'visitedStore' && !storeId
                    ? '위에서 매장을 선택해 주세요.'
                    : '검색 결과가 없습니다.'}
                </p>
              </div>
            ) : (
              <div className="rtable-lg overflow-x-auto bg-white rounded-2xl shadow-card border border-[#E8E4DA]">
                <table className="rtable w-full text-sm min-w-[900px]">
                  <thead>
                    <tr className="border-b border-[#F0EDE6] text-left text-xs text-[#6B6B5E]">
                      <th className="px-3 py-3 font-medium">성함</th>
                      <th className="px-3 py-3 font-medium">여권번호</th>
                      <th className="px-3 py-3 font-medium">연락처</th>
                      <th className="px-3 py-3 font-medium">가입매장</th>
                      <th className="px-3 py-3 font-medium text-right">방문 횟수</th>
                      <th className="px-3 py-3 font-medium">등급</th>
                      <th className="px-3 py-3 font-medium">가입일</th>
                      <th className="px-3 py-3 font-medium">최근 방문일</th>
                      <th className="px-3 py-3 font-medium">수신동의</th>
                      {filter === 'vip' && (
                        <>
                          <th className="px-3 py-3 font-medium">VIP 달성일</th>
                          <th className="px-3 py-3 font-medium">감사 할인권</th>
                          <th className="px-3 py-3 font-medium">관리자 메모</th>
                        </>
                      )}
                      {filter === 'allStoresCompleted' && (
                        <>
                          <th className="px-3 py-3 font-medium">완주일</th>
                          <th className="px-3 py-3 font-medium">완주 선물</th>
                        </>
                      )}
                      {filter === 'oneStoreLeft' && <th className="px-3 py-3 font-medium">남은 매장</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {customers.map((c) => {
                      const storeColor = getStoreAdminColor(c.signupStoreName);
                      return (
                        <tr
                          key={c.id}
                          onClick={() => router.push(`/admin/customers/${c.id}`)}
                          className="border-b border-[#F0EDE6] last:border-b-0 cursor-pointer border-l-4
                                     hover:bg-[#F5F5EC] transition-colors duration-200"
                          style={{ borderLeftColor: storeColor.border }}
                        >
                          <td className="rt-title px-4 py-3 font-bold text-[#2D5A3D] whitespace-nowrap">{c.name}</td>
                          <td data-label="여권번호" className="px-4 py-3 text-[#555] whitespace-nowrap">{c.customerNumber}</td>
                          <td data-label="연락처" className="px-4 py-3 font-bold text-[#232320] whitespace-nowrap">{maskPhone(c.phone)}</td>
                          <td data-label="가입매장" className="px-4 py-3 font-semibold whitespace-nowrap" style={{ color: storeColor.text }}>
                            {c.signupStoreName}
                          </td>
                          <td data-label="방문 횟수" className="px-4 py-3 text-right text-[#555] whitespace-nowrap">{c.visitCount}회</td>
                          <td data-label="등급" className="px-4 py-3 text-[#555] whitespace-nowrap">
                            {getVisitTierInfo(c.visitCount).label}
                          </td>
                          <td data-label="가입일" className="px-4 py-3 text-[#6B6B5E] whitespace-nowrap">{formatDateKR(c.createdAt)}</td>
                          <td data-label="최근 방문일" className="px-4 py-3 text-[#6B6B5E] whitespace-nowrap">
                            {c.recentVisitDate ? formatDateKR(c.recentVisitDate) : '-'}
                          </td>
                          <td data-label="수신동의" className="px-3 py-3 whitespace-nowrap">
                            {c.marketingConsent ? (
                              <span className="text-xs font-semibold text-[#2D5A3D]">동의</span>
                            ) : (
                              <span className="text-xs text-[#6B6B5E]">미동의</span>
                            )}
                          </td>
                          {filter === 'vip' && (
                            <>
                              <td data-label="VIP 달성일" className="px-3 py-3 whitespace-nowrap text-[#333]">
                                {c.vipAchievedAt ? formatDateKR(c.vipAchievedAt) : '-'}
                              </td>
                              <td data-label="감사 할인권" className="px-3 py-3 whitespace-nowrap">
                                {c.giftUsed ? (
                                  <span className="text-xs text-[#6B6B5E] font-semibold">사용 완료</span>
                                ) : (
                                  <span className="text-xs text-[#8A5800] font-semibold">미사용</span>
                                )}
                              </td>
                              <td data-label="관리자 메모" className="rt-full px-4 py-3 min-w-[220px]">
                                <AdminNoteCell customerId={c.id} note={c.adminNote} onSaved={() => fetchCustomers(query)} />
                              </td>
                            </>
                          )}
                          {filter === 'allStoresCompleted' && (
                            <>
                              <td data-label="완주일" className="px-3 py-3 whitespace-nowrap text-[#333]">
                                {c.allStoresCompletedAt ? formatDateKR(c.allStoresCompletedAt) : '-'}
                              </td>
                              <td data-label="완주 선물" className="px-3 py-3 whitespace-nowrap">
                                {c.allStoresGiftUsed ? (
                                  <span className="text-xs text-[#6B6B5E] font-semibold">사용 완료</span>
                                ) : (
                                  <span className="text-xs text-[#8A5800] font-semibold">미사용</span>
                                )}
                              </td>
                            </>
                          )}
                          {filter === 'oneStoreLeft' && (
                            <td data-label="남은 매장"
                              className="px-3 py-3 whitespace-nowrap font-bold"
                              style={{ color: getStoreAdminColor(c.missingStoreName || '').text }}
                            >
                              {c.missingStoreName}
                            </td>
                          )}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
    </AdminShell>

      {showManualRegisterModal && (
        <ManualRegisterModal
          onClose={() => setShowManualRegisterModal(false)}
          onRegistered={() => fetchCustomers(query)}
        />
      )}
    </>
  );
}
