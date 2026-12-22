import type { VisitTierInfo } from '@/lib/tiers';

/** 다음 등급까지 남은 방문 횟수 — 초록 여권 카드 안에 금빛 막대로 보여줍니다. */
export default function TierProgress({ tier }: { tier: VisitTierInfo }) {
  if (tier.isMaxTier) {
    return <p className="text-base font-bold text-[#F6F2E4]">{tier.label} 고객님, 늘 감사합니다</p>;
  }
  return (
    <div className="space-y-2">
      <p className="text-base font-semibold text-white">
        {tier.nextTierLabel} 등급까지 {tier.visitsUntilNext}번 남았어요
      </p>
      <div
        className="h-2.5 overflow-hidden rounded-full bg-white/20"
        role="progressbar"
        aria-label={`${tier.nextTierLabel} 등급까지 진행률`}
        aria-valuenow={Math.round(tier.progressPercent)}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className="h-full rounded-full bg-gradient-to-r from-[#D9BD84] to-[#ECD9AE]"
          style={{ width: `${tier.progressPercent}%` }}
        />
      </div>
    </div>
  );
}
