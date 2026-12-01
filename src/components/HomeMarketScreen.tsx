import React, { useMemo, useRef, useState } from 'react';
import {
  BadgeCheck,
  Bell,
  ChevronRight,
  Flame,
  Heart,
  MapPin,
  MessageCircle,
  Navigation,
  Plus,
  Search,
  Shield,
  X,
  Zap,
} from 'lucide-react';
import { Listing, UserSession } from '../types';
import {
  calcDiscountPercent,
  extractMajorName,
  formatKrw,
  formatRelativeKoreanTime,
} from '../utils/format';
import { CampusMapCard } from './CampusMapCard';

interface HomeMarketScreenProps {
  listings: Listing[];
  user: UserSession;
  likedIds: Set<string>;
  selectedCategory: string;
  onSelectCategory: (cat: string) => void;
  onToggleLike: (listing: Listing, e: React.MouseEvent) => void;
  onOpenDetail: (listingId: string) => void;
  onOpenCreate: () => void;
  onOpenProfile: () => void;
  isLoading: boolean;
}

const CATEGORIES = [
  { id: '전체', label: '전체', emoji: '' },
  { id: '전공서적', label: '전공서적', emoji: '📚' },
  { id: '실습기자재/노트북', label: '실습기자재/노트북', emoji: '💻' },
  { id: '자취용품', label: '자취용품', emoji: '🏠' },
  { id: '학과과잠/굿즈', label: '학과과잠/굿즈', emoji: '🧥' },
];

export const HomeMarketScreen: React.FC<HomeMarketScreenProps> = ({
  listings,
  user,
  likedIds,
  selectedCategory,
  onSelectCategory,
  onToggleLike,
  onOpenDetail,
  onOpenCreate,
  onOpenProfile,
  isLoading,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [freePeriodOnly, setFreePeriodOnly] = useState(false);
  const [campusZoneOnly, setCampusZoneOnly] = useState(false);
  const [showMapModal, setShowMapModal] = useState(false);
  const [showAlertsModal, setShowAlertsModal] = useState(false);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const filteredListings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return listings.filter((item) => {
      if (selectedCategory !== '전체' && item.category !== selectedCategory) {
        return false;
      }
      if (freePeriodOnly && !item.is_free_period_now) {
        return false;
      }
      if (
        campusZoneOnly &&
        !['학생회관', '도서관', '7호관', '본관', '3호관'].some((k) =>
          item.campus_zone.includes(k)
        )
      ) {
        return false;
      }
      if (q) {
        const hay = `${item.title} ${item.seller_major_year} ${item.campus_zone} ${item.category} ${item.condition_grade}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [listings, selectedCategory, freePeriodOnly, campusZoneOnly, searchQuery]);

  const activeCount = useMemo(
    () => listings.filter((l) => l.status !== '거래완료').length,
    [listings]
  );

  return (
    <div className="pb-28">
      {/* Top App Bar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-100">
        <div className="mx-auto max-w-5xl px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <h1 className="text-[19px] font-extrabold tracking-tight text-slate-900">
              인하공전 마켓
            </h1>
            <BadgeCheck className="h-5 w-5 text-[#4F46E5] fill-[#4F46E5] stroke-white" />
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => searchInputRef.current?.focus()}
              aria-label="검색하기"
              className="flex h-9 w-9 items-center justify-center rounded-full text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <Search className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => setShowAlertsModal(true)}
              aria-label="실시간 캠퍼스 알림"
              className="relative flex h-9 w-9 items-center justify-center rounded-full text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <Bell className="h-5 w-5" />
              <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#FF5A36] ring-2 ring-white" />
            </button>
            <button
              type="button"
              onClick={onOpenProfile}
              aria-label="내 프로필"
              className="h-8 w-8 overflow-hidden rounded-full border border-indigo-100 cursor-pointer"
            >
              <img
                src={user.avatarUrl}
                alt={user.nickname}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-4 pt-3 space-y-3">
        {/* Search Input */}
        <div className="flex items-center gap-2 rounded-2xl bg-white px-3.5 py-2.5 shadow-xs border border-slate-100 focus-within:border-[#4F46E5] transition-colors">
          <Search className="h-4 w-4 text-slate-400 shrink-0" />
          <input
            ref={searchInputRef}
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="전공서적, 실습공구, 돕바 등 캠퍼스 매물 검색"
            className="w-full bg-transparent text-[13.5px] font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          )}
          <button
            type="button"
            onClick={() => setCampusZoneOnly((prev) => !prev)}
            className={`shrink-0 rounded-xl px-2.5 py-1 text-[11px] font-bold leading-tight transition-colors cursor-pointer ${
              campusZoneOnly
                ? 'bg-[#4F46E5] text-white'
                : 'bg-[#EEF2FF] text-[#4F46E5]'
            }`}
          >
            인하존
          </button>
        </div>

        {/* Live Campus Trade Banner */}
        <button
          type="button"
          onClick={() => setShowMapModal(true)}
          className="w-full flex items-center justify-between rounded-2xl bg-[#EEF2FF]/75 px-3.5 py-3 border border-indigo-100/80 text-left hover:bg-[#EEF2FF] transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#FFE8E2] text-[#FF5A36]">
              <Flame className="h-4 w-4 fill-[#FF5A36]" />
            </div>
            <div className="min-w-0">
              <p className="text-[13px] font-bold text-[#3730A3] truncate">
                오늘 인하공전 캠퍼스 안전 직거래 {32 + activeCount}건 온
              </p>
              <p className="text-[11.5px] text-slate-500 truncate">
                현재 학생회관 & 7호관 로비 실시간 활성
              </p>
            </div>
          </div>
          <ChevronRight className="h-4 w-4 text-slate-400 shrink-0" />
        </button>

        {/* Quick Toggle Filters */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5">
          <button
            type="button"
            onClick={() => setFreePeriodOnly((prev) => !prev)}
            className={`inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-xs font-bold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
              freePeriodOnly
                ? 'bg-[#FF5A36] text-white shadow-sm shadow-orange-500/25'
                : 'bg-[#FF5A36] text-white opacity-95 hover:opacity-100'
            }`}
          >
            <Zap className="h-3.5 w-3.5 fill-current" />
            <span>지금 바로 직거래 (공강 학우)</span>
            <span
              className={`ml-1 inline-flex h-4 w-7 items-center rounded-full p-0.5 transition-colors ${
                freePeriodOnly ? 'bg-white/35 justify-end' : 'bg-white/30 justify-start'
              }`}
            >
              <span className="h-3 w-3 rounded-full bg-white shadow-xs" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => setCampusZoneOnly((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-bold whitespace-nowrap shrink-0 border transition-colors cursor-pointer ${
              campusZoneOnly
                ? 'bg-[#4F46E5] text-white border-[#4F46E5]'
                : 'bg-white text-[#4F46E5] border-indigo-100 hover:bg-indigo-50'
            }`}
          >
            <MapPin className="h-3.5 w-3.5" />
            <span>캠퍼스 내 직거래만</span>
          </button>
        </div>

        {/* Category Filter Chips */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onSelectCategory(cat.id)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                  active
                    ? 'bg-[#4F46E5] text-white shadow-sm shadow-indigo-500/25'
                    : 'bg-white text-slate-600 border border-slate-200/80 hover:border-indigo-200'
                }`}
              >
                {cat.emoji && <span>{cat.emoji}</span>}
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>

        {/* Feed Grid (1 col mobile, 2 cols desktop) */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="flex gap-3.5 rounded-2xl bg-white p-3.5 border border-slate-100 animate-pulse"
              >
                <div className="h-28 w-28 rounded-xl bg-slate-200 shrink-0" />
                <div className="flex-1 space-y-2.5 py-1">
                  <div className="h-4 w-1/2 rounded bg-slate-200" />
                  <div className="h-5 w-4/5 rounded bg-slate-200" />
                  <div className="h-3.5 w-2/3 rounded bg-slate-100" />
                  <div className="h-5 w-1/3 rounded bg-slate-200" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredListings.length === 0 ? (
          <div className="rounded-3xl bg-white p-8 text-center border border-slate-100">
            <p className="text-sm font-bold text-slate-800">
              조건에 맞는 캠퍼스 매물이 아직 없어요
            </p>
            <p className="text-xs text-slate-500 mt-1 mb-4">
              필터를 초기화하거나 첫 번째 물품을 등록해 보세요!
            </p>
            <div className="flex items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setFreePeriodOnly(false);
                  setCampusZoneOnly(false);
                  onSelectCategory('전체');
                }}
                className="rounded-xl bg-slate-100 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-200 cursor-pointer"
              >
                필터 초기화
              </button>
              <button
                type="button"
                onClick={onOpenCreate}
                className="rounded-xl bg-[#FF5A36] px-4 py-2 text-xs font-bold text-white hover:bg-[#e84b28] cursor-pointer"
              >
                + 물품 등록하기
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {filteredListings.map((item) => {
              const discount = calcDiscountPercent(item.price_krw, item.original_price_krw);
              const isLiked = likedIds.has(item.id);
              const majorName = extractMajorName(item.seller_major_year);
              const isSold = item.status === '거래완료';
              const isReserved = item.status === '예약중';

              return (
                <article
                  key={item.id}
                  onClick={() => onOpenDetail(item.id)}
                  className="group flex gap-3.5 rounded-2xl bg-white p-3.5 border border-slate-100 shadow-xs hover:border-indigo-200 hover:shadow-md transition-all cursor-pointer"
                >
                  {/* Thumbnail */}
                  <div className="relative h-28 w-28 shrink-0 overflow-hidden rounded-xl bg-slate-100">
                    <img
                      src={item.image_url}
                      alt={item.title}
                      referrerPolicy="no-referrer"
                      className={`h-full w-full object-cover transition-transform duration-300 group-hover:scale-105 ${
                        isSold ? 'opacity-50 grayscale' : ''
                      }`}
                    />
                    {item.urgency_badge && !isSold && (
                      <span
                        className={`absolute ${
                          item.urgency_badge === '인기'
                            ? 'bottom-1.5 right-1.5 bg-white/95 text-slate-800 shadow-xs'
                            : item.urgency_badge === '공강직거래'
                            ? 'left-1.5 top-1.5 bg-[#FF5A36] text-white'
                            : 'left-1.5 top-1.5 bg-slate-900/75 text-white'
                        } rounded-md px-1.5 py-0.5 text-[10px] font-bold backdrop-blur-xs`}
                      >
                        {item.urgency_badge}
                      </span>
                    )}
                    {(isSold || isReserved) && (
                      <span
                        className={`absolute inset-x-0 bottom-0 py-1 text-center text-[10px] font-bold text-white ${
                          isSold ? 'bg-slate-800/80' : 'bg-[#FF5A36]/90'
                        }`}
                      >
                        {item.status}
                      </span>
                    )}
                  </div>

                  {/* Card Body */}
                  <div className="flex flex-1 flex-col justify-between min-w-0">
                    <div>
                      <div className="flex items-center gap-1.5 mb-1 flex-wrap">
                        <span className="rounded-md bg-[#EEF2FF] px-1.5 py-0.5 text-[10.5px] font-bold text-[#4F46E5]">
                          {majorName}
                        </span>
                        <span
                          className={`rounded-md px-1.5 py-0.5 text-[10.5px] font-bold truncate max-w-[140px] ${
                            item.condition_grade.includes('필수')
                              ? 'bg-[#FFF1EE] text-[#FF5A36]'
                              : 'bg-emerald-50 text-emerald-700'
                          }`}
                        >
                          {item.condition_grade}
                        </span>
                      </div>

                      <h2 className="text-[14.5px] font-bold text-slate-900 leading-snug line-clamp-2">
                        {item.title}
                      </h2>

                      <p className="mt-1 flex items-center gap-1 text-[11.5px] text-slate-500 truncate">
                        <span>{item.seller_major_year}</span>
                        <span>·</span>
                        <span className="inline-flex items-center gap-0.5 font-semibold text-[#4F46E5]">
                          <Navigation className="h-2.5 w-2.5" />
                          {item.campus_zone}
                        </span>
                        <span>·</span>
                        <span>{formatRelativeKoreanTime(item.created_at)}</span>
                      </p>
                    </div>

                    <div className="mt-2 flex items-center justify-between gap-2">
                      <div className="flex items-baseline gap-1.5 min-w-0">
                        <span className="text-[16px] font-extrabold text-slate-900 tabular-nums">
                          {formatKrw(item.price_krw)}
                        </span>
                        {item.original_price_krw && discount && (
                          <>
                            <span className="text-[11px] text-slate-400 line-through tabular-nums hidden sm:inline">
                              {formatKrw(item.original_price_krw)}
                            </span>
                            <span className="rounded bg-[#FFF1EE] px-1 py-0.5 text-[10px] font-bold text-[#FF5A36] tabular-nums">
                              -{discount}%
                            </span>
                          </>
                        )}
                      </div>

                      <div className="flex items-center gap-2.5 text-xs text-slate-400 shrink-0 tabular-nums">
                        <button
                          type="button"
                          onClick={(e) => onToggleLike(item, e)}
                          className={`inline-flex items-center gap-0.5 cursor-pointer transition-colors ${
                            isLiked ? 'text-[#FF5A36] font-bold' : 'hover:text-[#FF5A36]'
                          }`}
                        >
                          <Heart
                            className={`h-3.5 w-3.5 ${
                              isLiked ? 'fill-[#FF5A36] text-[#FF5A36]' : ''
                            }`}
                          />
                          <span>{item.likes_count}</span>
                        </button>
                        <span className="inline-flex items-center gap-0.5">
                          <MessageCircle className="h-3.5 w-3.5" />
                          <span>{item.chats_count}</span>
                        </span>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Recommended Campus Safe Zone Card */}
        <div className="flex items-center justify-between gap-3 rounded-2xl bg-[#EEF2FF]/75 p-4 border border-indigo-100/80">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#4F46E5] text-white">
              <Shield className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[13px] font-bold text-slate-900">추천 안전 직거래 구역</p>
              <p className="text-[11.5px] text-slate-600 leading-snug">
                학생회관 로비 1층, 도서관 광장 시계탑 앞
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShowMapModal(true)}
            className="shrink-0 rounded-xl bg-white px-3 py-1.5 text-xs font-bold text-[#4F46E5] border border-indigo-100 shadow-xs hover:bg-indigo-50 cursor-pointer"
          >
            안심지도
          </button>
        </div>
      </div>

      {/* Floating Coral Write Button */}
      <button
        type="button"
        onClick={onOpenCreate}
        className="fixed bottom-20 right-4 md:right-8 z-30 inline-flex items-center gap-1.5 rounded-full bg-[#FF5A36] px-4 py-3 text-sm font-extrabold text-white shadow-lg shadow-orange-500/30 hover:bg-[#eb4e2c] active:scale-95 transition-all cursor-pointer"
      >
        <Plus className="h-4 w-4 stroke-[2.75]" />
        <span>글쓰기</span>
      </button>

      {/* Safe Zone Map Modal */}
      {showMapModal && (
        <div
          className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/50 backdrop-blur-xs p-0 md:p-4"
          onClick={() => setShowMapModal(false)}
        >
          <div
            className="w-full max-w-md rounded-t-3xl md:rounded-3xl bg-white p-5 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-extrabold text-slate-900">
                  인하공전 캠퍼스 안심 직거래 구역
                </h3>
                <p className="text-xs text-slate-500">
                  24시간 교내 CCTV 작동 및 학생회 순찰 구역
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowMapModal(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-600 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <CampusMapCard highlightZone="학생회관 로비" />

            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between rounded-xl bg-[#F6F8FC] px-3 py-2.5">
                <span className="font-bold text-slate-800">학생회관 1층 이마트24 앞</span>
                <span className="font-semibold text-emerald-600">실시간 19건 거래중</span>
              </div>
              <div className="flex items-center justify-between rounded-xl bg-[#F6F8FC] px-3 py-2.5">
                <span className="font-bold text-slate-800">7호관 로비 (항공/기계)</span>
                <span className="font-semibold text-[#4F46E5]">실시간 11건 거래중</span>
              </div>
              <div className="flex items-center justify-between rounded-xl bg-[#F6F8FC] px-3 py-2.5">
                <span className="font-bold text-slate-800">중앙도서관 광장 시계탑</span>
                <span className="font-semibold text-slate-500">실시간 8건 거래중</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Alerts Modal */}
      {showAlertsModal && (
        <div
          className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/50 backdrop-blur-xs p-0 md:p-4"
          onClick={() => setShowAlertsModal(false)}
        >
          <div
            className="w-full max-w-md rounded-t-3xl md:rounded-3xl bg-white p-5 space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-slate-900">캠퍼스 실시간 알림</h3>
              <button
                type="button"
                onClick={() => setShowAlertsModal(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-600 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-2">
              <div className="rounded-2xl bg-[#EEF2FF] p-3 text-xs">
                <p className="font-bold text-[#4F46E5]">⚡ 에타 공강 시간표 매칭 알림</p>
                <p className="text-slate-600 mt-0.5">
                  오늘 12:30 점심 공강에 학생회관 직거래 가능한 전공서적이 {listings.filter((l) => l.is_free_period_now).length}건 있어요.
                </p>
              </div>
              <div className="rounded-2xl bg-slate-50 p-3 text-xs">
                <p className="font-bold text-slate-800">💬 항공기계선배님이 메시지를 보냈어요</p>
                <p className="text-slate-500 mt-0.5">
                  "학생회관 1층에서 공학수학 솔루션 출력본 같이 챙겨두었습니다 :)"
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
