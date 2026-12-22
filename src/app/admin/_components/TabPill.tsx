import Icon, { type IconName } from '@/components/Icon';

/** 관리자 화면 안에서 구역·조건을 고르는 둥근 버튼의 공통 모양 (링크에도 같은 모양을 씁니다) */
export function tabPillClass(active: boolean): string {
  return `inline-flex items-center gap-2 min-h-[42px] px-4 rounded-full border text-[14.5px] transition-colors duration-200 ${
    active
      ? 'bg-[#2D5A3D] border-[#2D5A3D] text-white font-bold'
      : 'bg-white border-[#DDD9CC] text-[#2C2C2C] font-medium hover:border-[#D2B578] hover:bg-[#FBF9F2]'
  }`;
}

export function TabIcon({ name, active }: { name: IconName; active: boolean }) {
  return <Icon name={name} size={16} className={active ? 'text-[#E6CB92]' : 'text-[#A8833F]'} />;
}

export default function TabPill({
  label,
  active,
  onClick,
  icon,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
  icon?: IconName;
}) {
  return (
    <button type="button" onClick={onClick} aria-pressed={active} className={tabPillClass(active)}>
      {icon && <TabIcon name={icon} active={active} />}
      {label}
    </button>
  );
}
