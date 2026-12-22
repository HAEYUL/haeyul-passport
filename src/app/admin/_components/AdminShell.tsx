'use client';

import { useEffect, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { adminLogout } from '@/app/admin/actions';
import Icon, { type IconName } from '@/components/Icon';

export type AdminMenuKey = 'dashboard' | 'customers' | 'vip' | 'visits' | 'reservations' | 'rewards' | 'settings';

interface MenuItem {
  key: AdminMenuKey;
  href: string;
  label: string;
  icon: IconName;
}

/** "VIP관리"는 별도 페이지가 아니라 고객관리 화면의 VIP 필터입니다. */
const MENU_SECTIONS: { title?: string; items: MenuItem[] }[] = [
  { items: [{ key: 'dashboard', href: '/admin', label: '대시보드', icon: 'home' }] },
  {
    title: '고객',
    items: [
      { key: 'customers', href: '/admin/customers', label: '고객관리', icon: 'users' },
      { key: 'vip', href: '/admin/customers?filter=vip', label: 'VIP관리', icon: 'star' },
    ],
  },
  {
    title: '방문 · 예약',
    items: [
      { key: 'visits', href: '/admin/visits', label: '방문관리', icon: 'pin' },
      { key: 'reservations', href: '/admin/reservations', label: '예약관리', icon: 'calendar' },
    ],
  },
  { title: '혜택', items: [{ key: 'rewards', href: '/admin/rewards', label: '할인권관리', icon: 'ticket' }] },
  { title: '기타', items: [{ key: 'settings', href: '/admin/settings', label: '설정', icon: 'settings' }] },
];

function Brand() {
  return (
    <div className="flex items-center gap-3 min-w-0">
      <span className="grid place-items-center w-[38px] h-[38px] rounded-[10px] bg-gradient-to-br from-[#D9BD84] to-[#A8833F] text-[#1C3A27] font-serif text-[17px] font-bold flex-shrink-0">
        해
      </span>
      <div className="min-w-0 leading-snug">
        <p className="font-serif text-[17px] font-bold text-[#F6F2E4]">해율여권 관리</p>
        <p className="text-[10.5px] tracking-[0.2em] text-[#D2B578]">HAEYUL PASSPORT</p>
      </div>
    </div>
  );
}

function Menu({
  active,
  isManager,
  onNavigate,
}: {
  active: AdminMenuKey;
  isManager: boolean;
  onNavigate?: () => void;
}) {
  async function handleLogout() {
    await adminLogout();
    window.location.href = '/admin/login';
  }

  // 매니저 계정은 예약관리만 보여줍니다 (다른 화면은 서버에서도 막혀 있음)
  const sections = isManager
    ? MENU_SECTIONS.map((s) => ({ ...s, items: s.items.filter((i) => i.key === 'reservations') })).filter((s) => s.items.length > 0)
    : MENU_SECTIONS;

  return (
    <>
      <div className="mb-3 rounded-[10px] bg-white/[0.08] px-3 py-2.5">
        <p className="text-xs text-[#B9CBBE]">로그인 계정</p>
        <div className="flex items-center justify-between gap-2">
          <p className="font-bold text-[#F6F2E4]">{isManager ? '매니저' : '관리자'}</p>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-lg px-2 text-sm text-[#D5E0D7] hover:bg-white/10 hover:text-white"
          >
            <Icon name="out" size={15} /> 로그아웃
          </button>
        </div>
      </div>
      <nav aria-label="관리자 메뉴">
        {sections.map((section, i) => (
          <div key={section.title ?? i}>
            {section.title && (
              <p className="mx-3 mt-4 mb-1 text-xs font-bold tracking-[0.12em] text-[#9DB5A4]">{section.title}</p>
            )}
            {section.items.map((item) => {
              const isActive = item.key === active;
              return (
                <Link
                  key={item.key}
                  href={item.href}
                  onClick={onNavigate}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex items-center gap-3 rounded-[10px] px-3 min-h-[48px] lg:min-h-[42px] text-[17px] lg:text-[15px] transition-colors ${
                    isActive ? 'bg-[#F6F2E4] font-bold text-[#1C3A27]' : 'text-[#D5E0D7] hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Icon name={item.icon} className={isActive ? 'text-[#A8833F]' : 'text-[#A9C0AF]'} />
                  {item.label}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>
    </>
  );
}

interface AdminShellProps {
  active: AdminMenuKey;
  isManager?: boolean;
  /** 제목 위 작은 영문 (예: CUSTOMERS) */
  eyebrow: string;
  title: ReactNode;
  description?: ReactNode;
  children: ReactNode;
}

/**
 * 관리자 화면 공통 틀.
 * PC(1024px 이상)는 왼쪽 고정 메뉴판, 휴대폰·태블릿은 위쪽 막대의 "메뉴" 버튼으로 펼칩니다.
 */
export default function AdminShell({ active, isManager = false, eyebrow, title, description, children }: AdminShellProps) {
  const [open, setOpen] = useState(false);

  // 메뉴가 펼쳐진 동안 뒤 화면이 같이 움직이지 않게 하고, Esc로 닫습니다.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    // 펼친 채 PC 폭으로 넓어지면 닫습니다 (메뉴판이 이미 왼쪽에 보임)
    const wide = window.matchMedia('(min-width: 1024px)');
    const onWide = () => wide.matches && setOpen(false);
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    wide.addEventListener('change', onWide);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
      wide.removeEventListener('change', onWide);
    };
  }, [open]);

  return (
    <div className="admin-shell min-h-screen w-full lg:grid lg:grid-cols-[248px_minmax(0,1fr)]">
      <aside className="hidden lg:block sticky top-0 h-screen overflow-y-auto bg-[#1C3A27] px-3.5 py-6">
        <div className="px-2 pb-4 mb-4 border-b border-white/10">
          <Brand />
        </div>
        <Menu active={active} isManager={isManager} />
      </aside>

      <div className="lg:hidden sticky top-0 z-30 flex items-center justify-between gap-3 bg-[#1C3A27] px-4 py-2.5 shadow-md">
        <Brand />
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-expanded={open}
          className="inline-flex items-center gap-2 !min-h-[44px] rounded-[10px] border border-white/20 bg-white/10 px-3.5 text-[15px] font-semibold text-[#F6F2E4]"
        >
          <Icon name="menu" /> 메뉴
        </button>
      </div>

      {open && (
        <div role="dialog" aria-modal="true" aria-label="관리자 메뉴" className="lg:hidden fixed inset-0 z-50 flex">
          <div className="w-full sm:w-[340px] h-full overflow-y-auto bg-[#1C3A27] px-4 py-2.5">
            <div className="mb-4 flex items-center justify-between gap-3">
              <Brand />
              <button
                type="button"
                autoFocus
                onClick={() => setOpen(false)}
                aria-label="메뉴 닫기"
                className="grid place-items-center w-11 !min-h-[44px] rounded-[10px] border border-white/20 bg-white/10 text-[#F6F2E4]"
              >
                <Icon name="close" />
              </button>
            </div>
            <Menu active={active} isManager={isManager} onNavigate={() => setOpen(false)} />
          </div>
          <div className="hidden sm:block flex-1 bg-black/40" onClick={() => setOpen(false)} />
        </div>
      )}

      <main className="min-w-0 px-4 py-6 sm:px-7 lg:px-10 lg:py-8">
        <div className="w-full max-w-[1240px] space-y-5">
          <header>
            <p className="text-[11px] font-semibold tracking-[0.24em] text-[#8A6A2E]">{eyebrow}</p>
            <h1 className="mt-1 font-serif text-[26px] lg:text-[30px] font-bold leading-snug text-[#1C3A27]">{title}</h1>
            {description && <div className="mt-0.5 text-sm leading-relaxed text-[#6B6B5E]">{description}</div>}
          </header>
          {children}
        </div>
      </main>
    </div>
  );
}
