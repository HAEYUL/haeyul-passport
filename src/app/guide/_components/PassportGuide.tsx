'use client';

import { useState, useEffect, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { getRewardCatalog, getAllStoresGiftAmount, getSignupGiftAmount, type RewardRuleCatalogItem } from '@/app/actions';
import { getAllTiers, getTierUpDefinition } from '@/lib/tiers';
import BrandLogo from '@/components/BrandLogo';
import Icon from '@/components/Icon';
import { MAX_REWARDS_PER_PAYMENT, MAX_DISCOUNT_PERCENT_PER_TABLE, SIGNUP_COUPON_VALID_MONTHS } from '@/lib/constants';
import { STORE_NAMES, IS_SINGLE_STORE } from '@/lib/storeAccents';

const tiers = getAllTiers();

/**
 * 방문 할인권 카드를 종류별로 다르게 보이게 하기 위한 스타일 세트.
 * 기본 방문 할인권(노랑) / 등급업 축하 할인권(그린) / VIP 축하쿠폰(퍼플)을 구분합니다.
 */
const REWARD_CATALOG_STYLES = {
  default: { bg: 'bg-[#FFF3D6] border-[#F0D98C]', accent: 'text-[#8A5800]' },
  tierUp: { bg: 'bg-[#E9F3EC] border-[#BFE0C8]', accent: 'text-[#1F4A2E]' },
  vip: { bg: 'bg-[#F1EAFB] border-[#D2BFF0]', accent: 'text-[#5B3A96]' },
} as const;

function getCatalogCardInfo(r: RewardRuleCatalogItem): {
  kind: keyof typeof REWARD_CATALOG_STYLES;
  label: string | null;
  icon: ReactNode;
} {
  if (r.isRepeating) {
    return { kind: 'vip', label: null, icon: <Icon name="star" size={26} className="text-[#5B3A96]" /> };
  }
  const tier = getTierUpDefinition(r.thresholdVisits);
  if (tier?.key === 'vip') {
    return { kind: 'vip', label: 'VIP 축하쿠폰', icon: <Icon name="star" size={26} className="text-[#5B3A96]" /> };
  }
  if (tier) {
    return {
      kind: 'tierUp',
      label: '등급업 축하 할인권',
      icon: <Image src={tier.iconSrc} alt="" width={28} height={28} />,
    };
  }
  return { kind: 'default', label: null, icon: <Icon name="ticket" size={26} className="text-[#8A5800]" /> };
}

export default function PassportGuide() {
  const router = useRouter();
  const [rewards, setRewards] = useState<RewardRuleCatalogItem[] | null>(null);
  const [allStoresGiftAmount, setAllStoresGiftAmount] = useState<number | null>(null);
  const [signupGiftAmount, setSignupGiftAmount] = useState<number | null>(null);

  useEffect(() => {
    getRewardCatalog().then((result) => {
      if (result.success && result.data) {
        setRewards(result.data);
      }
    });
    getAllStoresGiftAmount().then(setAllStoresGiftAmount);
    getSignupGiftAmount().then(setSignupGiftAmount);
  }, []);

  return (
    <main className="flex flex-col min-h-screen px-6 py-8">
      <div className="w-full max-w-[440px] md:max-w-[940px] mx-auto space-y-6">
        {/* 뒤로 가기 */}
        <button
          onClick={() => router.back()}
          className="flex items-center min-h-[44px] text-[#2D5A3D] text-base font-bold"
          type="button"
        >
          <svg className="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          돌아가기
        </button>

        {/* 타이틀 */}
        <header className="text-center space-y-3">
          <BrandLogo height={48} textClassName="text-xl" />
          <div>
            <h1 className="font-serif text-2xl font-bold text-[#1C3A27]">이용 안내</h1>
            <p className="mt-1 text-[15px] font-medium text-[#55534A]">
              {IS_SINGLE_STORE ? (
                <>{STORE_NAMES[0]}에서 쓰는 방문여권입니다.</>
              ) : (
                <>
                  해율만두전골 · 곤드레밥집 · 정담명가 남원추어탕<br />
                  세 매장에서 함께 쓰는 방문여권입니다.
                </>
              )}
            </p>
            <p className="mt-1 text-[15px] font-medium text-[#55534A]">
              방문할수록 등급이 오르고, 할인권도 받으실 수 있어요.
            </p>
          </div>
        </header>

        {/* 넓은 화면에서는 두 단으로 나눠 보여줍니다 */}
        <div className="space-y-7 md:columns-2 md:gap-8 md:space-y-0 [&>section]:md:mb-8 [&>section]:md:break-inside-avoid">
        {/* 등급 안내 */}
        <section className="space-y-3">
          <h2 className="font-serif text-xl font-bold text-[#1C3A27]">방문 등급</h2>
          <div className="bg-white rounded-2xl shadow-card border border-[#E8E4DA] divide-y divide-[#F0EDE6]">
            {tiers.map((tier, i) => {
              const next = tiers[i + 1];
              const rangeText = next
                ? `${tier.minVisits}회 ~ ${next.minVisits - 1}회`
                : `${tier.minVisits}회 이상`;
              return (
                <div key={tier.key} className="flex items-center gap-3 px-4 py-3.5">
                  <Image src={tier.iconSrc} alt={tier.label} width={40} height={40} className="flex-shrink-0" />
                  <div className="flex-1">
                    <p className="text-base font-bold text-[#232320]">
                      {tier.label}
                      <span className="ml-2 text-[13px] font-medium text-[#6B6B5E]">{tier.description}</span>
                    </p>
                    <p className="text-[13px] font-medium text-[#6B6B5E]">누적 방문 {rangeText}</p>
                  </div>
                </div>
              );
            })}
          </div>
          <p className="text-[13px] font-medium text-[#6B6B5E] leading-relaxed">
            해율푸드 VIP 가족이 되시면 별도 관리되며, 최고 등급에 맞는 혜택을 지속적으로 늘려나갈 예정입니다.
          </p>
        </section>

        {/* 방문 할인권 안내 */}
        <section className="space-y-3">
          <h2 className="font-serif text-xl font-bold text-[#1C3A27]">방문 할인권</h2>
          {!rewards ? (
            <div className="space-y-2">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-16 rounded-xl bg-[#E8E8E0] animate-pulse" />
              ))}
            </div>
          ) : (
            <ul className="space-y-2.5">
              {rewards.map((r) => {
                const { kind, label, icon } = getCatalogCardInfo(r);
                const style = REWARD_CATALOG_STYLES[kind];
                return (
                  <li
                    key={r.thresholdVisits}
                    className={`${style.bg} border-2 rounded-xl px-4 py-3.5 flex items-center gap-3`}
                  >
                    {icon}
                    <div className="flex-1">
                      <p className={`text-2xl font-extrabold ${style.accent}`}>{r.amount.toLocaleString()}원</p>
                      {label && <p className={`text-[13px] font-bold ${style.accent}`}>{label}</p>}
                    </div>
                    <span className={`flex-shrink-0 text-[15px] font-bold ${style.accent} text-right leading-snug`}>
                      {r.isRepeating ? (
                        <>
                          해율VIP<br />{r.repeatInterval}회마다
                        </>
                      ) : (
                        `${r.thresholdVisits}회`
                      )}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
          <p className="text-[13px] font-medium text-[#6B6B5E] leading-relaxed">
            할인권은 해당 방문 횟수를 달성하면 자동으로 할인권함에 담기며,{' '}
            {IS_SINGLE_STORE ? `${STORE_NAMES[0]}에서` : '3개 매장 어디서든'} 사용하실 수 있습니다. 사용하지 않으면 할인권함에 계속 남아있으니, 매장에서 언제든 직원에게 보여주고
            사용하실 수 있습니다. 할인권의 유효기간은 발급일로부터 6개월입니다.
          </p>
        </section>

        {/* 가입 축하 할인권 */}
        {signupGiftAmount && (
          <section className="space-y-3">
            <h2 className="font-serif text-xl font-bold text-[#1C3A27]">가입 축하 할인권</h2>
            <div className="bg-[#F1EAFB] border-2 border-[#D2BFF0] rounded-xl px-4 py-3.5 flex items-center gap-3">
              <Icon name="gift" size={26} className="text-[#5B3A96]" />
              <div className="flex-1">
                <p className="text-2xl font-extrabold text-[#5B3A96]">{signupGiftAmount.toLocaleString()}원</p>
                <p className="text-[13px] font-bold text-[#5B3A96]">방문여권을 만들면 바로 드려요</p>
              </div>
            </div>
            <p className="text-[13px] font-medium text-[#6B6B5E] leading-relaxed">
              가입하는 날 할인권함에 담기며, 다음 방문부터 사용하실 수 있어요. 유효기간은 발급일로부터{' '}
              {SIGNUP_COUPON_VALID_MONTHS}개월입니다.
            </p>
          </section>
        )}

        {/* 세 매장 완주 선물 (한 매장만 운영할 때는 받을 수 없으므로 숨김) */}
        {!IS_SINGLE_STORE && allStoresGiftAmount && (
          <section className="space-y-3">
            <h2 className="font-serif text-xl font-bold text-[#1C3A27]">세 매장 완주 선물</h2>
            <div className="bg-[#EEF5FB] border-2 border-[#A9C8E4] rounded-xl px-4 py-3.5 flex items-center gap-3">
              <Icon name="medal" size={26} className="text-[#204A6E]" />
              <div className="flex-1">
                <p className="text-2xl font-extrabold text-[#204A6E]">{allStoresGiftAmount.toLocaleString()}원</p>
                <p className="text-[13px] font-bold text-[#204A6E]">세 매장을 모두 방문하면 한 번 드려요</p>
              </div>
            </div>
            <p className="text-[13px] font-medium text-[#6B6B5E] leading-relaxed">
              해율만두전골 · 곤드레밥집 · 정담명가 남원추어탕을 모두 방문해 기록하시면 완주 선물이 할인권함에
              자동으로 담깁니다. 고객님 한 분께 한 번만 드리며, 유효기간은 발급일로부터 6개월입니다.
            </p>
          </section>
        )}

        {/* 할인권 사용 방법 */}
        <section className="space-y-3">
          <h2 className="font-serif text-xl font-bold text-[#1C3A27]">할인권 사용 방법</h2>
          <ul className="bg-white rounded-2xl shadow-card border border-[#E8E4DA] divide-y divide-[#F0EDE6] text-[15px] font-medium text-[#44443C]">
            <li className="px-4 py-3">
              {IS_SINGLE_STORE ? `${STORE_NAMES[0]}에서 사용하실 수 있어요.` : '세 매장 어디서나 사용하실 수 있어요.'}
            </li>
            <li className="px-4 py-3">
              1인 최대 {MAX_REWARDS_PER_PAYMENT}장까지 사용하실 수 있어요.
              <br />
              여러 분이 함께 사용하셔도 할인 합계는 테이블당 결제 금액의 {MAX_DISCOUNT_PERCENT_PER_TABLE}%까지예요.
            </li>
            <li className="px-4 py-3">매장에서 식사하실 때 사용하실 수 있어요. (포장은 사용 불가)</li>
            <li className="px-4 py-3">결제 전에 할인권함을 열어 직원에게 보여주세요.</li>
          </ul>
        </section>

        {/* 방문여권 이용 안내 */}
        <section className="space-y-3">
          <h2 className="font-serif text-xl font-bold text-[#1C3A27]">방문여권 이용 안내</h2>
          <p className="text-[13px] font-medium text-[#6B6B5E] leading-relaxed">
            60일 이상 매장을 방문하지 않으시면, 다음 방문 시 성함·전화번호·생년월일을 다시 한번
            확인합니다. 확인만 해주시면 그동안 쌓인 방문 기록과 할인권은 그대로 유지됩니다.
          </p>
        </section>

        </div>

        {/* 해율 이야기 — 등급 이름(새싹·푸른잎·나무·숲)에 담긴 뜻 */}
        <p className="pt-4 border-t border-[#E8E4DA] text-center text-[15px] font-medium text-[#6B6B5E] leading-relaxed">
          봄에는 새싹이 나고, 여름에는 푸르러지며,<br />
          가을에는 열매를 맺고, 겨울에는 다시 쉼을 얻습니다.<br />
          해율을 찾아주시는 한 걸음 한 걸음이<br />
          자연의 흐름을 이어갑니다. 감사합니다.
        </p>

        <div className="pb-8" />
      </div>
    </main>
  );
}
