import React, { useState } from 'react';
import {
  ArrowLeft,
  BadgeCheck,
  Camera,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  Flame,
  Handshake,
  Heart,
  MapPin,
  MessageSquare,
  Share2,
  ShieldCheck,
  Video,
  X,
} from 'lucide-react';
import { Listing, UserSession } from '../types';
import {
  calcDiscountPercent,
  extractMajorName,
  formatKrw,
  formatRelativeKoreanTime,
} from '../utils/format';
import { CampusMapCard } from './CampusMapCard';

interface ProductDetailScreenProps {
  listing: Listing;
  user: UserSession;
  isLiked: boolean;
  onBack: () => void;
  onToggleLike: () => void;
  onReserveDeposit: () => Promise<void>;
  onOpenChat: () => void;
  onOpenProfile: () => void;
}

export const ProductDetailScreen: React.FC<ProductDetailScreenProps> = ({
  listing,
  user,
  isLiked,
  onBack,
  onToggleLike,
  onReserveDeposit,
  onOpenChat,
  onOpenProfile,
}) => {
  const images =
    listing.image_urls && listing.image_urls.length > 0
      ? listing.image_urls
      : [listing.image_url];

  const [imgIndex, setImgIndex] = useState(0);
  const [showDepositModal, setShowDepositModal] = useState(false);
  const [showFullMapModal, setShowFullMapModal] = useState(false);
  const [depositLoading, setDepositLoading] = useState(false);
  const [depositDone, setDepositDone] = useState(listing.status === '예약중');
  const [shareToast, setShareToast] = useState(false);

  const discount = calcDiscountPercent(listing.price_krw, listing.original_price_krw);
  const majorName = extractMajorName(listing.seller_major_year);
  const scorePercent = Math.min(100, Math.max(20, ((listing.manner_score - 3.0) / 1.5) * 100));

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href).catch(() => {});
    }
    setShareToast(true);
    setTimeout(() => setShareToast(false), 2000);
  };

  const handleConfirmDeposit = async () => {
    setDepositLoading(true);
    await onReserveDeposit();
    setDepositLoading(false);
    setDepositDone(true);
  };

  return (
    <div className="min-h-dvh bg-[#F6F7FB] pb-28">
      {/* Sticky Header */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-100">
        <div className="mx-auto max-w-4xl px-4 h-14 flex items-center justify-between">
          <button
            type="button"
            onClick={onBack}
            aria-label="뒤로가기"
            className="flex h-9 w-9 items-center justify-center rounded-full text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>

          <h1 className="text-[15px] font-bold text-slate-900 truncate px-2">
            상품 상세
          </h1>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleShare}
              aria-label="공유하기"
              className="flex h-9 w-9 items-center justify-center rounded-full text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              <Share2 className="h-4.5 w-4.5" />
            </button>
            <button
              type="button"
              onClick={onOpenProfile}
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

      {shareToast && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-50 rounded-full bg-slate-900 px-4 py-2 text-xs font-bold text-white shadow-lg">
          상품 링크가 복사되었습니다!
        </div>
      )}

      <div className="mx-auto max-w-4xl md:px-4 md:pt-5">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
          {/* Left Column: Image Slider + Map */}
          <div className="md:col-span-6 space-y-4">
            {/* Image Carousel */}
            <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-200 md:rounded-3xl">
              <img
                src={images[imgIndex]}
                alt={`${listing.title} 이미지 ${imgIndex + 1}`}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />

              {images.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setImgIndex((prev) => (prev - 1 + images.length) % images.length)
                    }
                    className="absolute left-2.5 top-1/2 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur-xs hover:bg-black/60 cursor-pointer"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setImgIndex((prev) => (prev + 1) % images.length)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur-xs hover:bg-black/60 cursor-pointer"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </>
              )}

              {/* Dot indicators */}
              <div className="absolute bottom-3 left-4 flex items-center gap-1.5">
                {images.map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setImgIndex(i)}
                    aria-label={`이미지 ${i + 1}`}
                    className={`h-1.5 rounded-full transition-all cursor-pointer ${
                      i === imgIndex ? 'w-4 bg-white' : 'w-1.5 bg-white/55'
                    }`}
                  />
                ))}
              </div>

              {/* Counter Badge */}
              <div className="absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-full bg-black/60 px-2.5 py-1 text-[11px] font-bold text-white tabular-nums backdrop-blur-xs">
                <Camera className="h-3 w-3" />
                <span>
                  {imgIndex + 1} / {images.length}
                </span>
              </div>
            </div>

            {/* Live Viewing Banner */}
            <div className="mx-4 md:mx-0 flex items-center justify-between rounded-2xl bg-[#FFF3EF] px-4 py-3 border border-orange-100">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
                <Flame className="h-4 w-4 text-[#FF5A36] fill-[#FF5A36]" />
                <span>
                  현재 {majorName} <strong className="text-[#FF5A36]">4명</strong>의 학우가 이
                  물품을 보고 있어요
                </span>
              </div>
              <Eye className="h-4 w-4 text-[#FF5A36] shrink-0" />
            </div>

            {/* Seller Card */}
            <div className="mx-4 md:mx-0 rounded-3xl bg-white p-4 border border-slate-100 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="relative h-12 w-12 shrink-0">
                    <img
                      src={user.avatarUrl}
                      alt={listing.seller_name}
                      referrerPolicy="no-referrer"
                      className="h-12 w-12 rounded-full object-cover border border-slate-200"
                    />
                    <span className="absolute -bottom-0.5 -right-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#4F46E5] text-white ring-2 ring-white">
                      <BadgeCheck className="h-3 w-3" />
                    </span>
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-[15px] font-extrabold text-slate-900">
                        {listing.seller_name}
                      </span>
                      <span className="rounded-md bg-[#EEF2FF] px-1.5 py-0.5 text-[10px] font-bold text-[#4F46E5]">
                        재학생
                      </span>
                    </div>
                    <span className="mt-1 inline-block rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                      {listing.seller_major_year} 인증
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onOpenChat}
                  className="text-xs font-semibold text-slate-500 hover:text-[#4F46E5] cursor-pointer"
                >
                  거래후기 24개 &gt;
                </button>
              </div>

              <div className="rounded-2xl bg-[#F6F8FC] p-3 flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E0E7FF] text-sm font-extrabold text-[#4F46E5]">
                  A+
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-semibold text-slate-600">캠퍼스 매너 학점</span>
                    <span className="font-bold text-emerald-600">😊 상위 1% 모범학우</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <span className="text-base font-extrabold text-[#4F46E5] tabular-nums">
                      {listing.manner_score.toFixed(2)}{' '}
                      <span className="text-xs font-medium text-slate-400">/ 4.5</span>
                    </span>
                    <div className="flex-1 h-2 rounded-full bg-slate-200 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#4F46E5] to-[#FF5A36]"
                        style={{ width: `${scorePercent}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Product Info & Safe Zone Map */}
          <div className="md:col-span-6 space-y-4 px-4 md:px-0">
            <div className="rounded-3xl bg-white p-5 border border-slate-100 shadow-xs space-y-3.5">
              <div className="flex items-center justify-between">
                <p className="text-xs text-slate-400 font-medium tabular-nums">
                  {listing.category} · {formatRelativeKoreanTime(listing.created_at)} · 조회{' '}
                  {listing.views_count}회
                </p>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                    listing.status === '거래완료'
                      ? 'bg-slate-200 text-slate-600'
                      : listing.status === '예약중'
                      ? 'bg-[#FFF1EE] text-[#FF5A36]'
                      : 'bg-emerald-50 text-emerald-700'
                  }`}
                >
                  {listing.status}
                </span>
              </div>

              <h2 className="text-xl font-extrabold text-slate-900 leading-snug">
                {listing.title}
              </h2>

              <div className="flex flex-wrap items-center gap-1.5">
                <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1 text-[11.5px] font-bold text-emerald-700">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>{listing.condition_grade}</span>
                </span>
                {listing.urgency_badge && (
                  <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-[11.5px] font-semibold text-slate-700">
                    {listing.urgency_badge}
                  </span>
                )}
              </div>

              <div className="flex items-baseline gap-2.5 pt-1">
                <span className="text-[26px] font-extrabold text-[#4F46E5] tabular-nums">
                  {formatKrw(listing.price_krw)}
                </span>
                {listing.original_price_krw && discount && (
                  <>
                    <span className="text-sm text-slate-400 line-through tabular-nums">
                      정가 {formatKrw(listing.original_price_krw)}
                    </span>
                    <span className="rounded-md bg-[#FFF1EE] px-2 py-0.5 text-xs font-extrabold text-[#FF5A36] tabular-nums">
                      {discount}% 절약
                    </span>
                  </>
                )}
              </div>

              <div className="rounded-2xl bg-[#F7F8FC] p-4 space-y-3 text-[13.5px] leading-relaxed text-slate-700">
                <p className="whitespace-pre-line">{listing.description}</p>
                <div className="flex items-start gap-1.5 text-xs font-semibold text-[#4F46E5] pt-1 border-t border-slate-200/70">
                  <MapPin className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>
                    {listing.campus_zone}에서 수업 전후 공강 시간에 바로 직거래 가능합니다 :)
                  </span>
                </div>
              </div>
            </div>

            {/* Safe Zone Map */}
            <div className="rounded-3xl bg-white p-4 border border-slate-100 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-sm font-extrabold text-slate-900">
                  <ShieldCheck className="h-4.5 w-4.5 text-[#4F46E5]" />
                  <span>인하공전 추천 안심 직거래 구역</span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowFullMapModal(true)}
                  className="text-xs font-bold text-[#4F46E5] hover:underline cursor-pointer"
                >
                  지도 확대
                </button>
              </div>

              <CampusMapCard
                highlightZone={listing.campus_zone}
                onExpand={() => setShowFullMapModal(true)}
              />

              <div className="flex items-center justify-between rounded-2xl bg-[#F6F8FC] px-3.5 py-2.5 text-xs">
                <span className="font-semibold text-slate-700">
                  현재 내 위치에서 도보 <strong className="text-[#4F46E5]">3분</strong> ·{' '}
                  {listing.campus_zone}
                </span>
                <span className="inline-flex items-center gap-1 font-bold text-emerald-700 shrink-0">
                  <Video className="h-3.5 w-3.5" />
                  <span>CCTV 24H 녹화존</span>
                </span>
              </div>
            </div>

            {/* Verification Guarantee */}
            <div className="flex items-center gap-3 rounded-2xl bg-[#EEF2FF]/75 p-4 border border-indigo-100/80">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#E0E7FF] text-[#4F46E5]">
                <Handshake className="h-5 w-5" />
              </div>
              <div className="text-xs">
                <p className="font-extrabold text-[#3730A3]">
                  인하공전 학생증 100% 인증 캠퍼스 마켓
                </p>
                <p className="text-slate-600 mt-0.5 leading-snug">
                  외부인 없는 교내 직거래로 사기 걱정 없이 수업 전후 10분 거래하세요.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Sticky Bottom Action Bar */}
      <div className="fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/80 px-4 py-3">
        <div className="mx-auto max-w-4xl flex items-center gap-2.5">
          <button
            type="button"
            onClick={onToggleLike}
            className={`flex flex-col items-center justify-center min-w-[52px] h-12 rounded-2xl border transition-colors cursor-pointer ${
              isLiked
                ? 'border-[#FF5A36]/40 bg-[#FFF1EE] text-[#FF5A36]'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Heart
              className={`h-5 w-5 ${isLiked ? 'fill-[#FF5A36] text-[#FF5A36]' : ''}`}
            />
            <span className="text-[11px] font-bold tabular-nums leading-none mt-0.5">
              {listing.likes_count}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setShowDepositModal(true)}
            className="flex-1 h-12 rounded-2xl bg-[#FFF1EE] border border-[#FF5A36]/20 px-3 text-xs sm:text-[13px] font-extrabold text-[#FF5A36] hover:bg-[#ffe5df] transition-colors whitespace-nowrap cursor-pointer"
          >
            {depositDone ? '✓ 안전 예약 완료' : '안전 예약금 (3,000원)'}
          </button>

          <button
            type="button"
            onClick={onOpenChat}
            className="flex-[1.3] h-12 inline-flex items-center justify-center gap-1.5 rounded-2xl bg-[#4F46E5] px-4 text-xs sm:text-[13.5px] font-extrabold text-white shadow-md shadow-indigo-500/25 hover:bg-[#4338CA] active:scale-[0.99] transition-all whitespace-nowrap cursor-pointer"
          >
            <MessageSquare className="h-4 w-4 shrink-0" />
            <span>1:1 채팅으로 약속잡기</span>
          </button>
        </div>
      </div>

      {/* Safe Deposit Modal */}
      {showDepositModal && (
        <div
          className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/50 backdrop-blur-xs p-0 md:p-4"
          onClick={() => setShowDepositModal(false)}
        >
          <div
            className="w-full max-w-md rounded-t-3xl md:rounded-3xl bg-white p-5 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-slate-900">
                노쇼 방지 안전 예약금 (3,000원)
              </h3>
              <button
                type="button"
                onClick={() => setShowDepositModal(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-600 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="rounded-2xl bg-[#F6F8FC] p-4 space-y-2 text-xs text-slate-600 leading-relaxed">
              <p className="font-bold text-slate-900 text-sm">{listing.title}</p>
              <p>
                • 안전 예약금 <strong>3,000원</strong>을 걸면 다른 학우에게 판매되지 않도록 즉시{' '}
                <strong className="text-[#FF5A36]">예약중</strong> 상태로 보호됩니다.
              </p>
              <p>
                • 캠퍼스 직거래 만남 완료 시 예약금은 100% 환급되거나 잔액에서 자동 차감됩니다.
              </p>
            </div>

            {depositDone ? (
              <div className="space-y-3">
                <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-3.5 text-xs font-bold text-emerald-700 text-center">
                  ✓ 3,000원 안전 예약이 확정되어 '예약중' 상태로 전환되었습니다!
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setShowDepositModal(false);
                    onOpenChat();
                  }}
                  className="w-full rounded-2xl bg-[#4F46E5] py-3.5 text-sm font-extrabold text-white cursor-pointer"
                >
                  판매자와 1:1 채팅에서 시간 잡기
                </button>
              </div>
            ) : (
              <button
                type="button"
                disabled={depositLoading}
                onClick={handleConfirmDeposit}
                className="w-full rounded-2xl bg-[#FF5A36] py-3.5 text-sm font-extrabold text-white shadow-md shadow-orange-500/25 hover:bg-[#eb4e2c] cursor-pointer disabled:opacity-60"
              >
                {depositLoading ? '예약 처리 중...' : '3,000원 안전 예약금 걸기'}
              </button>
            )}
          </div>
        </div>
      )}

      {/* Expanded Map Modal */}
      {showFullMapModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4"
          onClick={() => setShowFullMapModal(false)}
        >
          <div
            className="w-full max-w-lg rounded-3xl bg-white p-5 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-slate-900">
                판매자 추천 캠퍼스 안심존 상세 지도
              </h3>
              <button
                type="button"
                onClick={() => setShowFullMapModal(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-600 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <CampusMapCard highlightZone={listing.campus_zone} />
            <p className="text-xs text-slate-600 leading-relaxed">
              추천 거래 스팟: <strong className="text-[#4F46E5]">{listing.campus_zone}</strong> ·
              교내 경비실 및 24시간 CCTV 사각지대 없는 공식 직거래 구역입니다.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
