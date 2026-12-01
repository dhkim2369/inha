import React, { useMemo, useState } from 'react';
import {
  Award,
  BadgeCheck,
  BookOpen,
  ChevronDown,
  Coffee,
  GraduationCap,
  LogOut,
  MapPin,
  Settings,
  Timer,
  X,
  Zap,
} from 'lucide-react';
import { CAMPUS_REVIEWS } from '../data/seedData';
import { Listing, UserSession } from '../types';
import { extractMajorName, formatKrw, formatRelativeKoreanTime } from '../utils/format';

interface MyProfileScreenProps {
  user: UserSession;
  listings: Listing[];
  onUpdateUser: (next: UserSession) => void;
  onOpenDetail: (listingId: string) => void;
  onOpenCreate: () => void;
  onSignOut: () => void;
}

export const MyProfileScreen: React.FC<MyProfileScreenProps> = ({
  user,
  listings,
  onUpdateUser,
  onOpenDetail,
  onOpenCreate,
  onSignOut,
}) => {
  const [activeTab, setActiveTab] = useState<'selling' | 'completed' | 'reviews'>(
    'completed'
  );
  const [showAllCompleted, setShowAllCompleted] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [editNickname, setEditNickname] = useState(user.nickname);
  const [editZone, setEditZone] = useState(user.favoriteZone);

  const sellingListings = useMemo(
    () => listings.filter((l) => l.status === '판매중' || l.status === '예약중'),
    [listings]
  );

  const completedListings = useMemo(
    () => listings.filter((l) => l.status === '거래완료'),
    [listings]
  );

  const visibleCompleted = showAllCompleted
    ? completedListings
    : completedListings.slice(0, 3);

  const scorePercent = Math.min(100, Math.max(25, ((user.mannerScore - 3.0) / 1.5) * 100));

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateUser({
      ...user,
      nickname: editNickname.trim() || user.nickname,
      favoriteZone: editZone.trim() || user.favoriteZone,
    });
    setShowSettingsModal(false);
  };

  return (
    <div className="pb-28">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-100">
        <div className="mx-auto max-w-3xl px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h1 className="text-[18px] font-extrabold text-slate-900">내 캠퍼스 프로필</h1>
            <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-extrabold text-emerald-700 border border-emerald-200/70">
              인증완료
            </span>
          </div>
          <button
            type="button"
            onClick={() => setShowSettingsModal(true)}
            aria-label="프로필 설정"
            className="flex h-9 w-9 items-center justify-center rounded-full text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            <Settings className="h-5 w-5" />
          </button>
        </div>
      </header>

      <div className="mx-auto max-w-3xl px-4 pt-4 space-y-4">
        {/* User Summary Card */}
        <section className="rounded-3xl bg-white p-4 shadow-xs border border-slate-100 space-y-3.5">
          <div className="flex items-center gap-3.5">
            <div className="relative h-16 w-16 shrink-0">
              <img
                src={user.avatarUrl}
                alt={user.nickname}
                referrerPolicy="no-referrer"
                className="h-16 w-16 rounded-full object-cover border-2 border-indigo-100"
              />
              <span className="absolute -bottom-0.5 -right-0.5 flex h-6 w-6 items-center justify-center rounded-full bg-[#4F46E5] text-white ring-2 ring-white">
                <BadgeCheck className="h-3.5 w-3.5" />
              </span>
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-lg font-extrabold text-slate-900">{user.nickname}</h2>
                <span className="rounded-md bg-[#EEF2FF] px-2 py-0.5 text-[11px] font-bold text-[#4F46E5]">
                  본인인증 완료
                </span>
              </div>
              <p className="text-xs font-medium text-slate-500 mt-0.5">
                {user.majorYear} · 재학생
              </p>

              <button
                type="button"
                onClick={() =>
                  onUpdateUser({ ...user, isFreePeriodNow: !user.isFreePeriodNow })
                }
                className={`mt-2 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold transition-colors cursor-pointer ${
                  user.isFreePeriodNow
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/60'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    user.isFreePeriodNow ? 'bg-emerald-500' : 'bg-slate-400'
                  }`}
                />
                <span>
                  {user.isFreePeriodNow
                    ? '지금 캠퍼스 공강 중 · 즉시 직거래 가능'
                    : '수업 중 · 공강 시간에만 직거래 가능'}
                </span>
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between rounded-2xl bg-[#F6F8FC] px-3.5 py-2.5 text-xs">
            <span className="inline-flex items-center gap-1.5 font-semibold text-slate-600">
              <MapPin className="h-3.5 w-3.5 text-[#4F46E5]" />
              <span>자주 직거래하는 장소</span>
            </span>
            <span className="font-extrabold text-[#4F46E5]">{user.favoriteZone}</span>
          </div>
        </section>

        {/* Campus Manner Score Card */}
        <section className="rounded-3xl bg-white p-5 shadow-xs border border-slate-100 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <Award className="h-4.5 w-4.5 text-[#4F46E5]" />
              <h3 className="text-sm font-extrabold text-slate-900">캠퍼스 매너 학점 지수</h3>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#4F46E5] px-3 py-1 text-[11px] font-extrabold text-white">
              <GraduationCap className="h-3.5 w-3.5" />
              <span>A+ 최우수 학우</span>
            </span>
          </div>

          <div>
            <div className="flex items-baseline gap-1.5 mb-2">
              <span className="text-[32px] font-extrabold text-[#4F46E5] leading-none tabular-nums">
                {user.mannerScore.toFixed(2)}
              </span>
              <span className="text-sm font-bold text-slate-400 tabular-nums">/ 4.5</span>
            </div>

            <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#4F46E5] via-[#6366F1] to-[#FF5A36]"
                style={{ width: `${scorePercent}%` }}
              />
            </div>

            <div className="mt-1.5 flex items-center justify-between text-[11px] font-bold">
              <span className="text-slate-500">기본 3.0</span>
              <span className="text-[#4F46E5]">만점 4.5</span>
            </div>
          </div>

          <div className="rounded-2xl bg-[#F6F8FC] px-4 py-3 text-center text-xs font-semibold text-slate-700">
            인하공전 학우 <strong className="text-[#4F46E5]">32명</strong>이 검증한 신뢰할 수
            있는 학우예요! 🎓
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <div className="rounded-2xl bg-[#F7F9FC] p-3 text-center">
              <span className="block text-[11px] text-slate-500 font-medium">거래완료</span>
              <span className="mt-0.5 block text-base font-extrabold text-slate-900 tabular-nums">
                {16 + completedListings.length}건
              </span>
            </div>
            <div className="rounded-2xl bg-[#F7F9FC] p-3 text-center">
              <span className="block text-[11px] text-slate-500 font-medium">응답률</span>
              <span className="mt-0.5 block text-base font-extrabold text-[#4F46E5] tabular-nums">
                99%
              </span>
            </div>
            <div className="rounded-2xl bg-[#F7F9FC] p-3 text-center">
              <span className="block text-[11px] text-slate-500 font-medium">약속 준수율</span>
              <span className="mt-0.5 block text-base font-extrabold text-emerald-600 tabular-nums">
                100%
              </span>
            </div>
          </div>
        </section>

        {/* Praise Badges */}
        <section className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-slate-900">받은 칭찬 뱃지</h3>
            <span className="text-xs font-bold text-slate-500 tabular-nums">총 86개</span>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div className="flex items-center justify-between gap-2 rounded-2xl bg-white p-3 border border-slate-100 shadow-xs">
              <div className="flex items-center gap-2 min-w-0">
                <Timer className="h-4 w-4 text-slate-600 shrink-0" />
                <span className="text-[11.5px] font-bold text-slate-800 truncate">
                  시간 약속을 칼같이
                </span>
              </div>
              <span className="rounded-full bg-[#EEF2FF] px-2 py-0.5 text-[11px] font-extrabold text-[#4F46E5] tabular-nums shrink-0">
                28
              </span>
            </div>

            <div className="flex items-center justify-between gap-2 rounded-2xl bg-white p-3 border border-slate-100 shadow-xs">
              <div className="flex items-center gap-2 min-w-0">
                <BookOpen className="h-4 w-4 text-emerald-600 shrink-0" />
                <span className="text-[11.5px] font-bold text-slate-800 truncate">
                  전공책 상태 솔직해요
                </span>
              </div>
              <span className="rounded-full bg-[#EEF2FF] px-2 py-0.5 text-[11px] font-extrabold text-[#4F46E5] tabular-nums shrink-0">
                24
              </span>
            </div>

            <div className="flex items-center justify-between gap-2 rounded-2xl bg-white p-3 border border-slate-100 shadow-xs">
              <div className="flex items-center gap-2 min-w-0">
                <Zap className="h-4 w-4 text-amber-500 fill-amber-500 shrink-0" />
                <span className="text-[11.5px] font-bold text-slate-800 truncate">
                  번개처럼 빠른 답변
                </span>
              </div>
              <span className="rounded-full bg-[#EEF2FF] px-2 py-0.5 text-[11px] font-extrabold text-[#4F46E5] tabular-nums shrink-0">
                19
              </span>
            </div>

            <div className="flex items-center justify-between gap-2 rounded-2xl bg-white p-3 border border-slate-100 shadow-xs">
              <div className="flex items-center gap-2 min-w-0">
                <Coffee className="h-4 w-4 text-amber-700 shrink-0" />
                <span className="text-[11.5px] font-bold text-slate-800 truncate">
                  친절하고 매너 최고
                </span>
              </div>
              <span className="rounded-full bg-[#EEF2FF] px-2 py-0.5 text-[11px] font-extrabold text-[#4F46E5] tabular-nums shrink-0">
                15
              </span>
            </div>
          </div>
        </section>

        {/* Segmented Tabs synced with Supabase listings.status */}
        <section className="space-y-3">
          <div className="grid grid-cols-3 rounded-2xl bg-[#ECEFF6] p-1">
            <button
              type="button"
              onClick={() => setActiveTab('selling')}
              className={`rounded-xl py-2.5 text-xs font-extrabold transition-all cursor-pointer tabular-nums ${
                activeTab === 'selling'
                  ? 'bg-white text-[#4F46E5] shadow-xs'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              판매중 {sellingListings.length}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('completed')}
              className={`rounded-xl py-2.5 text-xs font-extrabold transition-all cursor-pointer tabular-nums ${
                activeTab === 'completed'
                  ? 'bg-white text-[#4F46E5] shadow-xs'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              거래완료 {completedListings.length}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('reviews')}
              className={`rounded-xl py-2.5 text-xs font-extrabold transition-all cursor-pointer tabular-nums ${
                activeTab === 'reviews'
                  ? 'bg-white text-[#4F46E5] shadow-xs'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              받은 후기 {CAMPUS_REVIEWS.length}
            </button>
          </div>

          {activeTab === 'selling' && (
            <div className="space-y-2.5">
              {sellingListings.length === 0 ? (
                <div className="rounded-2xl bg-white p-6 text-center border border-slate-100">
                  <p className="text-xs font-bold text-slate-700">현재 판매중인 물품이 없어요</p>
                  <button
                    type="button"
                    onClick={onOpenCreate}
                    className="mt-3 rounded-xl bg-[#4F46E5] px-4 py-2 text-xs font-bold text-white cursor-pointer"
                  >
                    + 물품 내놓기
                  </button>
                </div>
              ) : (
                sellingListings.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onOpenDetail(item.id)}
                    className="w-full flex items-center gap-3.5 rounded-2xl bg-white p-3 border border-slate-100 shadow-xs hover:border-indigo-200 transition-colors text-left cursor-pointer"
                  >
                    <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-slate-100">
                      <img
                        src={item.image_url}
                        alt={item.title}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                      <span
                        className={`absolute inset-x-0 bottom-0 py-0.5 text-center text-[9.5px] font-bold text-white ${
                          item.status === '예약중' ? 'bg-[#FF5A36]/90' : 'bg-[#4F46E5]/85'
                        }`}
                      >
                        {item.status}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 text-[11px]">
                        <span className="rounded bg-[#EEF2FF] px-1.5 py-0.5 font-bold text-[#4F46E5]">
                          {extractMajorName(item.seller_major_year)}
                        </span>
                        <span className="text-slate-400 truncate">{item.campus_zone}</span>
                      </div>
                      <p className="text-sm font-extrabold text-slate-900 truncate mt-0.5">
                        {item.title}
                      </p>
                      <div className="flex items-center justify-between mt-1">
                        <span className="text-sm font-extrabold text-slate-900 tabular-nums">
                          {formatKrw(item.price_krw)}
                        </span>
                        <span className="text-[11px] text-slate-400">
                          {formatRelativeKoreanTime(item.created_at)}
                        </span>
                      </div>
                    </div>
                  </button>
                ))
              )}
            </div>
          )}

          {activeTab === 'completed' && (
            <div className="space-y-2.5">
              {completedListings.length === 0 ? (
                <div className="rounded-2xl bg-white p-6 text-center border border-slate-100 text-xs text-slate-500">
                  거래완료된 물품이 아직 없습니다. 채팅방에서 상태를 &apos;거래완료&apos;로
                  변경하면 이곳에 기록됩니다!
                </div>
              ) : (
                visibleCompleted.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onOpenDetail(item.id)}
                    className="w-full flex items-center gap-3.5 rounded-2xl bg-white p-3 border border-slate-100 shadow-xs hover:border-indigo-200 transition-colors text-left cursor-pointer"
                  >
                    <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-slate-100">
                      <img
                        src={item.image_url}
                        alt={item.title}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover opacity-75"
                      />
                      <div className="absolute inset-0 flex items-center justify-center bg-slate-900/45">
                        <span className="rounded-md bg-slate-900/75 px-1.5 py-0.5 text-[10px] font-bold text-white">
                          거래완료
                        </span>
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 text-[11px]">
                        <span className="rounded bg-[#EEF2FF] px-1.5 py-0.5 font-bold text-[#4F46E5]">
                          {extractMajorName(item.seller_major_year)}
                        </span>
                        <span className="text-slate-400 truncate">{item.campus_zone}</span>
                      </div>
                      <p className="text-sm font-extrabold text-slate-900 truncate mt-0.5">
                        {item.title}
                      </p>
                      <div className="flex items-center justify-between mt-1">
                        <span className="text-sm font-extrabold text-slate-900 tabular-nums">
                          {formatKrw(item.price_krw)}
                        </span>
                        <span className="text-[11px] text-slate-400">
                          {formatRelativeKoreanTime(item.created_at)} 직거래
                        </span>
                      </div>
                    </div>
                  </button>
                ))
              )}

              {completedListings.length > 3 && (
                <button
                  type="button"
                  onClick={() => setShowAllCompleted((p) => !p)}
                  className="w-full flex items-center justify-center gap-1 rounded-2xl bg-[#EEF2FF]/70 py-3 text-xs font-bold text-slate-700 hover:bg-[#EEF2FF] cursor-pointer"
                >
                  <span>{showAllCompleted ? '접기' : '이전 거래 내역 더보기'}</span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform ${
                      showAllCompleted ? 'rotate-180' : ''
                    }`}
                  />
                </button>
              )}
            </div>
          )}

          {activeTab === 'reviews' && (
            <div className="space-y-2.5">
              {CAMPUS_REVIEWS.map((rev) => (
                <div
                  key={rev.id}
                  className="rounded-2xl bg-white p-4 border border-slate-100 shadow-xs space-y-2"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-extrabold text-[#4F46E5]">{rev.reviewer}</span>
                    <span className="text-slate-400">{rev.date}</span>
                  </div>
                  <span className="inline-block rounded-md bg-emerald-50 px-2 py-0.5 text-[10.5px] font-bold text-emerald-700">
                    ✓ {rev.badge}
                  </span>
                  <p className="text-xs leading-relaxed text-slate-700">{rev.comment}</p>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Bottom Verification Info Card */}
        <section className="flex items-start gap-3 rounded-2xl bg-[#EEF2FF]/75 p-4 border border-indigo-100">
          <BadgeCheck className="h-5 w-5 text-[#4F46E5] shrink-0 mt-0.5" />
          <div className="text-xs leading-relaxed">
            <p className="font-extrabold text-slate-900">
              인하공전 학생증 100% 실명 검증 계정
            </p>
            <p className="text-slate-600 mt-0.5">
              포털 학적 연동 인증을 통과한 재학생으로 교내 안심 직거래 스팟에서 안전하게 거래할
              수 있습니다.
            </p>
          </div>
        </section>
      </div>

      {/* Settings Modal */}
      {showSettingsModal && (
        <div
          className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/50 backdrop-blur-xs p-0 md:p-4"
          onClick={() => setShowSettingsModal(false)}
        >
          <div
            className="w-full max-w-md rounded-t-3xl md:rounded-3xl bg-white p-5 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-slate-900">캠퍼스 프로필 설정</h3>
              <button
                type="button"
                onClick={() => setShowSettingsModal(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-600 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveSettings} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">닉네임</label>
                <input
                  type="text"
                  value={editNickname}
                  onChange={(e) => setEditNickname(e.target.value)}
                  className="w-full rounded-xl bg-slate-100 px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/30"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  자주 직거래하는 장소
                </label>
                <input
                  type="text"
                  value={editZone}
                  onChange={(e) => setEditZone(e.target.value)}
                  className="w-full rounded-xl bg-slate-100 px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/30"
                />
              </div>
              <button
                type="submit"
                className="w-full rounded-2xl bg-[#4F46E5] py-3 text-sm font-extrabold text-white cursor-pointer"
              >
                변경사항 저장
              </button>
            </form>

            <button
              type="button"
              onClick={() => {
                setShowSettingsModal(false);
                onSignOut();
              }}
              className="w-full flex items-center justify-center gap-1.5 rounded-2xl bg-slate-100 py-3 text-xs font-bold text-slate-600 hover:bg-slate-200 cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>인증 화면(온보딩)으로 돌아가기</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
