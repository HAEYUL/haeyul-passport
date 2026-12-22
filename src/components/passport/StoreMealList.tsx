import Icon from '@/components/Icon';
import { STORE_NAMES, STORE_ACCENTS, STORE_MEAL_LABELS, STORE_PAGE_URLS } from '@/lib/storeAccents';

interface StoreMealListProps {
  title: string;
  /** 보여줄 매장 (기본: 세 매장 모두) */
  storeNames?: readonly string[];
  /** 오늘 방문한 매장 — 링크 대신 "오늘 방문" 표시 */
  todayStoreNames?: string[];
}

/**
 * 세 매장 목록 — 매장 이름을 누르면 해율푸드 홈페이지의 그 매장 소개 페이지로 바로 이동합니다.
 */
export default function StoreMealList({ title, storeNames = STORE_NAMES, todayStoreNames = [] }: StoreMealListProps) {
  return (
    <section className="space-y-2">
      <p className="text-[17px] font-bold text-[#2C2C2C] px-1">{title}</p>
      <ul className="space-y-2.5">
        {storeNames.map((name) => {
          const accent = STORE_ACCENTS[name];
          const url = STORE_PAGE_URLS[name];
          const isToday = todayStoreNames.includes(name);
          return (
            <li key={name}>
              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3.5 rounded-2xl border border-[#E4E2D8] bg-white p-3.5 shadow-card active:scale-[0.98] transition-transform duration-150"
              >
                <span className="h-11 w-1.5 flex-shrink-0 rounded-full" style={{ backgroundColor: accent.border }} aria-hidden="true" />
                <div className="min-w-0 flex-1">
                  <p className="text-[17px] font-bold" style={{ color: accent.text }}>
                    {name}
                  </p>
                  <p className="text-[15px] font-medium text-[#55534A]">
                    {STORE_MEAL_LABELS[name]}
                  </p>
                </div>
                {isToday ? (
                  <span
                    className="flex-shrink-0 rounded-full px-2.5 py-1 text-[13px] font-bold text-white"
                    style={{ backgroundColor: accent.border }}
                  >
                    오늘 방문
                  </span>
                ) : (
                  <Icon name="chev" size={22} className="text-[#8C8C80]" />
                )}
              </a>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
