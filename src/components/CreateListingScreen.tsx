import React, { useMemo, useRef, useState } from 'react';
import {
  Camera,
  Check,
  CheckCircle2,
  Clock,
  ImagePlus,
  Info,
  Lightbulb,
  MapPin,
  Plus,
  ShieldCheck,
  Sparkles,
  X,
  Zap,
} from 'lucide-react';
import { uploadItemImage } from '../lib/supabase';
import { Listing, ListingCategory, UserSession } from '../types';
import { formatKrw } from '../utils/format';

interface CreateListingScreenProps {
  user: UserSession;
  onBack: () => void;
  onCreateListing: (
    payload: Omit<Listing, 'id' | 'created_at' | '_isLocalSeed'>
  ) => Promise<void>;
}

interface PhotoItem {
  id: string;
  previewUrl: string;
  uploadedUrl: string | null;
  uploading: boolean;
}

const CATEGORIES: { id: ListingCategory; label: string; emoji: string }[] = [
  { id: '전공서적', label: '전공서적', emoji: '📚' },
  { id: '실습기자재/노트북', label: '실습기자재', emoji: '💻' },
  { id: '자취용품', label: '자취용품', emoji: '🏠' },
  { id: '학과과잠/굿즈', label: '학과과잠/굿즈', emoji: '🧥' },
];

const CONDITIONS = [
  { id: '새 상품', title: '새 상품', desc: '미개봉 또는 미사용' },
  { id: 'A급: 연필 필기', title: 'A급: 연필 필기', desc: '지우개로 지워짐' },
  { id: 'B급: 밑줄 있음', title: 'B급: 밑줄 있음', desc: '형광펜 및 볼펜 필기' },
  { id: 'C급: 사용감 많음', title: 'C급: 사용감 많음', desc: '변색/찢김 등 존재' },
];

const CAMPUS_SPOTS = [
  '학생회관 로비',
  '도서관 앞',
  '7호관 로비 (항공/기계)',
  '정문 / 후문 버스정류장',
];

export const CreateListingScreen: React.FC<CreateListingScreenProps> = ({
  user,
  onBack,
  onCreateListing,
}) => {
  const [photos, setPhotos] = useState<PhotoItem[]>([]);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<ListingCategory>('전공서적');
  const [condition, setCondition] = useState('A급: 연필 필기');
  const [priceInput, setPriceInput] = useState('15000');
  const [description, setDescription] = useState('');
  const [selectedSpots, setSelectedSpots] = useState<string[]>([
    '학생회관 로비',
    '도서관 앞',
    '7호관 로비 (항공/기계)',
  ]);
  const [onlyFreePeriodAlert, setOnlyFreePeriodAlert] = useState(true);
  const [showPhotoSourceSheet, setShowPhotoSourceSheet] = useState(false);
  const [showConditionGuide, setShowConditionGuide] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [aiApplied, setAiApplied] = useState(false);

  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const galleryInputRef = useRef<HTMLInputElement | null>(null);

  const numericPrice = useMemo(() => {
    const digits = priceInput.replace(/[^0-9]/g, '');
    return digits ? Number(digits) : 0;
  }, [priceInput]);

  const recommendedRange = useMemo(() => {
    if (category === '전공서적') return { min: 14000, max: 17000 };
    if (category === '실습기자재/노트북') return { min: 35000, max: 52000 };
    if (category === '학과과잠/굿즈') return { min: 28000, max: 39000 };
    return { min: 10000, max: 20000 };
  }, [category]);

  const dealProbability = useMemo(() => {
    if (numericPrice <= 0) return 0;
    if (numericPrice <= recommendedRange.min) return 94;
    if (numericPrice <= recommendedRange.max) return 88;
    if (numericPrice <= recommendedRange.max * 1.25) return 68;
    return 45;
  }, [numericPrice, recommendedRange]);

  const handleFilesSelected = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setShowPhotoSourceSheet(false);

    const remainingSlots = Math.max(0, 10 - photos.length);
    const chosen = Array.from(files).slice(0, remainingSlots);
    if (chosen.length === 0) return;

    const newEntries: PhotoItem[] = chosen.map((file, idx) => ({
      id: `photo_${Date.now()}_${idx}_${Math.random().toString(36).slice(2, 6)}`,
      previewUrl: URL.createObjectURL(file),
      uploadedUrl: null,
      uploading: true,
    }));

    setPhotos((prev) => [...prev, ...newEntries]);

    await Promise.all(
      chosen.map(async (file, idx) => {
        const targetId = newEntries[idx].id;
        const { url } = await uploadItemImage(file);
        setPhotos((prev) =>
          prev.map((p) =>
            p.id === targetId ? { ...p, uploadedUrl: url, uploading: false } : p
          )
        );
      })
    );
  };

  const handleRemovePhoto = (id: string) => {
    setPhotos((prev) => prev.filter((p) => p.id !== id));
  };

  const toggleSpot = (spot: string) => {
    setSelectedSpots((prev) => {
      if (prev.includes(spot)) {
        return prev.length > 1 ? prev.filter((s) => s !== spot) : prev;
      }
      return [...prev, spot];
    });
  };

  const handleApplyAiSuggestion = () => {
    if (!title.trim()) {
      setTitle('디지털 신호처리 5판 전공책');
    }
    setCategory('전공서적');
    if (!priceInput) setPriceInput('15000');
    setAiApplied(true);
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle) {
      setErrorMsg('글 제목을 입력해 주세요. (예: 디지털 신호처리 5판 전공책)');
      return;
    }
    if (numericPrice <= 0) {
      setErrorMsg('판매 가격을 입력해 주세요.');
      return;
    }
    if (photos.some((p) => p.uploading)) {
      setErrorMsg('사진 업로드가 완료될 때까지 잠시만 기다려 주세요.');
      return;
    }

    setErrorMsg(null);
    setIsSubmitting(true);

    const finalImages =
      photos.length > 0
        ? photos.map((p) => p.uploadedUrl || p.previewUrl)
        : ['/src/assets/images/textbook_engineering_math_1796112700568.jpg'];

    const primarySpot = selectedSpots[0] || '학생회관 로비';
    const estimatedOriginal =
      numericPrice > 0 ? Math.round((numericPrice * 1.9) / 1000) * 1000 : null;

    await onCreateListing({
      title: cleanTitle,
      price_krw: numericPrice,
      original_price_krw: estimatedOriginal,
      category,
      condition_grade: condition,
      description:
        description.trim() ||
        `${user.majorYear} 학우가 직접 사용한 물품입니다.\n희망 직거래 장소: ${selectedSpots.join(
          ', '
        )}\n공강 시간에 편하게 채팅 주세요!`,
      seller_name: user.nickname,
      seller_major_year: user.majorYear,
      manner_score: user.mannerScore,
      campus_zone: primarySpot,
      urgency_badge: onlyFreePeriodAlert ? '공강직거래' : null,
      is_free_period_now: onlyFreePeriodAlert,
      only_free_period_alert: onlyFreePeriodAlert,
      status: '판매중',
      likes_count: 0,
      chats_count: 0,
      views_count: 1,
      image_url: finalImages[0],
      image_urls: finalImages,
    });

    setIsSubmitting(false);
  };

  return (
    <div className="min-h-dvh bg-[#F6F7FB] pb-28">
      {/* Sticky Top Header */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-100">
        <div className="mx-auto max-w-2xl px-4 h-14 flex items-center justify-between">
          <button
            type="button"
            onClick={onBack}
            aria-label="닫기"
            className="flex h-9 w-9 items-center justify-center rounded-full text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
          <h1 className="text-[16px] font-extrabold text-slate-900">중고 물품 내놓기</h1>
          <button
            type="button"
            onClick={() => handleSubmit()}
            disabled={isSubmitting}
            className="text-sm font-extrabold text-[#4F46E5] hover:text-[#4338CA] px-2 py-1 cursor-pointer disabled:opacity-50"
          >
            {isSubmitting ? '등록중' : '완료'}
          </button>
        </div>
      </header>

      <form onSubmit={handleSubmit} className="mx-auto max-w-2xl px-4 pt-4 space-y-5">
        {/* Verified Fast Listing Card */}
        <div className="flex items-center justify-between gap-3 rounded-2xl bg-[#EEF2FF]/80 px-4 py-3 border border-indigo-100">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#4F46E5] text-white">
              <ShieldCheck className="h-4.5 w-4.5" />
            </div>
            <div>
              <p className="text-[13px] font-extrabold text-slate-900">
                인하공전 학생 전용 빠른 등록
              </p>
              <p className="text-[11px] text-slate-600">
                학우간 직거래로 택배비 0원 · 안심 거래
              </p>
            </div>
          </div>
          <span className="shrink-0 rounded-full bg-[#E0E7FF] px-2.5 py-1 text-[11px] font-bold text-[#4F46E5]">
            인증완료
          </span>
        </div>

        {/* Hidden Inputs for Camera & Gallery */}
        <input
          ref={cameraInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          onChange={(e) => {
            handleFilesSelected(e.target.files);
            e.target.value = '';
          }}
          className="hidden"
        />
        <input
          ref={galleryInputRef}
          type="file"
          accept="image/*"
          multiple
          onChange={(e) => {
            handleFilesSelected(e.target.files);
            e.target.value = '';
          }}
          className="hidden"
        />

        {/* Photo Upload Section */}
        <section className="space-y-2.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <span className="text-sm font-extrabold text-slate-900">물품 사진</span>
              <span className="text-sm font-extrabold text-[#4F46E5] tabular-nums">
                {photos.length}
                <span className="text-slate-400 font-semibold">/10</span>
              </span>
            </div>
            <span className="text-[11.5px] font-medium text-slate-400">
              실물 사진을 올리면 2배 빨라져요
            </span>
          </div>

          <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar pb-1">
            {/* Add Photo Tile */}
            <button
              type="button"
              onClick={() => setShowPhotoSourceSheet(true)}
              className="flex h-20 w-20 shrink-0 flex-col items-center justify-center gap-1 rounded-2xl bg-[#EEF2FF] border border-indigo-200 text-[#4F46E5] hover:bg-indigo-100/70 transition-colors cursor-pointer"
            >
              <Camera className="h-6 w-6" />
              <span className="text-[11px] font-extrabold tabular-nums">
                {photos.length} / 10
              </span>
            </button>

            {/* Quick direct camera & album buttons when empty */}
            {photos.length === 0 && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => cameraInputRef.current?.click()}
                  className="flex h-20 px-3.5 shrink-0 flex-col items-center justify-center gap-1 rounded-2xl bg-white border border-slate-200 text-slate-700 hover:border-[#4F46E5] transition-colors cursor-pointer"
                >
                  <Camera className="h-5 w-5 text-[#FF5A36]" />
                  <span className="text-[11px] font-bold">카메라 촬영</span>
                </button>
                <button
                  type="button"
                  onClick={() => galleryInputRef.current?.click()}
                  className="flex h-20 px-3.5 shrink-0 flex-col items-center justify-center gap-1 rounded-2xl bg-white border border-slate-200 text-slate-700 hover:border-[#4F46E5] transition-colors cursor-pointer"
                >
                  <ImagePlus className="h-5 w-5 text-[#4F46E5]" />
                  <span className="text-[11px] font-bold">앨범 다중선택</span>
                </button>
              </div>
            )}

            {/* Uploaded Thumbnails */}
            {photos.map((photo, idx) => (
              <div
                key={photo.id}
                className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl border border-slate-200 bg-slate-100"
              >
                <img
                  src={photo.previewUrl}
                  alt={`업로드 사진 ${idx + 1}`}
                  className={`h-full w-full object-cover ${
                    photo.uploading ? 'opacity-60' : ''
                  }`}
                />
                {idx === 0 && (
                  <span className="absolute left-1.5 top-1.5 rounded-md bg-slate-900/75 px-1.5 py-0.5 text-[10px] font-bold text-white">
                    대표
                  </span>
                )}
                {photo.uploading && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                    <span className="text-[10px] font-bold text-white">업로드</span>
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => handleRemovePhoto(photo.id)}
                  aria-label="사진 삭제"
                  className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-slate-900/80 text-white hover:bg-black cursor-pointer"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            ))}
          </div>

          {/* Dynamic AI Recommendation Banner */}
          {photos.length > 0 && (
            <button
              type="button"
              onClick={handleApplyAiSuggestion}
              className="w-full flex items-center justify-between gap-3 rounded-2xl bg-[#EEF2FF] px-3.5 py-3 border border-indigo-200/70 text-left hover:bg-indigo-100/70 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#4F46E5] text-white">
                  <Sparkles className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-extrabold text-[#4F46E5] truncate">
                    사진 분석 완료!{' '}
                    <span className="underline">전공서적 &gt; 전자공학과 자동 추천</span>
                  </p>
                  <p className="text-[11px] text-slate-600 truncate">
                    {aiApplied
                      ? '✓ 추천 카테고리와 제목이 반영되었어요'
                      : '인하공전 2학년 전공필수 과목 교재예요 (탭하여 자동 입력)'}
                  </p>
                </div>
              </div>
              <CheckCircle2
                className={`h-4 w-4 shrink-0 ${
                  aiApplied ? 'text-emerald-600' : 'text-[#4F46E5]'
                }`}
              />
            </button>
          )}
        </section>

        {/* Title */}
        <section className="space-y-2">
          <label htmlFor="listing-title" className="block text-sm font-extrabold text-slate-900">
            글 제목
          </label>
          <div className="flex items-center gap-2 rounded-2xl bg-white px-4 py-3 border border-slate-200/80 focus-within:border-[#4F46E5]">
            <input
              id="listing-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="디지털 신호처리 5판 전공책"
              className="w-full bg-transparent text-sm font-semibold text-slate-900 placeholder:text-slate-400 focus:outline-none"
            />
            {title && (
              <button
                type="button"
                onClick={() => setTitle('')}
                className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </section>

        {/* Category */}
        <section className="space-y-2">
          <span className="block text-sm font-extrabold text-slate-900">카테고리</span>
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            {CATEGORIES.map((cat) => {
              const active = category === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategory(cat.id)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-bold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                    active
                      ? 'bg-[#4F46E5] text-white shadow-sm shadow-indigo-500/20'
                      : 'bg-white text-slate-700 border border-slate-200/80 hover:border-indigo-200'
                  }`}
                >
                  <span>{cat.emoji}</span>
                  <span>{cat.label}</span>
                  {active && <Check className="h-3.5 w-3.5" />}
                </button>
              );
            })}
          </div>
        </section>

        {/* Condition 2x2 Grid */}
        <section className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm font-extrabold text-slate-900">물품 상태</span>
            <button
              type="button"
              onClick={() => setShowConditionGuide(true)}
              className="text-xs font-bold text-[#4F46E5] hover:underline cursor-pointer"
            >
              상세 가이드
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            {CONDITIONS.map((cond) => {
              const selected = condition === cond.id;
              return (
                <button
                  key={cond.id}
                  type="button"
                  onClick={() => setCondition(cond.id)}
                  className={`relative rounded-2xl p-3.5 text-left transition-all cursor-pointer border ${
                    selected
                      ? 'bg-[#EEF2FF] border-[#4F46E5] shadow-xs'
                      : 'bg-white border-slate-200/80 hover:border-indigo-200'
                  }`}
                >
                  {selected && (
                    <span className="absolute right-3 top-3 flex h-5 w-5 items-center justify-center rounded-full bg-[#4F46E5] text-white">
                      <Check className="h-3 w-3 stroke-[3]" />
                    </span>
                  )}
                  <p
                    className={`text-[13px] font-extrabold ${
                      selected ? 'text-[#3730A3]' : 'text-slate-800'
                    }`}
                  >
                    {cond.title}
                  </p>
                  <p
                    className={`text-[11px] mt-0.5 ${
                      selected ? 'text-[#4F46E5]' : 'text-slate-500'
                    }`}
                  >
                    {cond.desc}
                  </p>
                </button>
              );
            })}
          </div>
        </section>

        {/* Price Input & Fair Price Guidance */}
        <section className="space-y-2.5">
          <label htmlFor="listing-price" className="block text-sm font-extrabold text-slate-900">
            판매 가격
          </label>
          <div className="flex items-center justify-between rounded-2xl bg-white px-4 py-3 border border-slate-200/80 focus-within:border-[#4F46E5]">
            <input
              id="listing-price"
              type="text"
              inputMode="numeric"
              value={numericPrice > 0 ? numericPrice.toLocaleString('ko-KR') : ''}
              onChange={(e) => setPriceInput(e.target.value.replace(/[^0-9]/g, ''))}
              placeholder="15,000"
              className="w-full bg-transparent text-xl font-extrabold text-slate-900 tabular-nums focus:outline-none"
            />
            <span className="text-sm font-bold text-slate-500 ml-2">원</span>
          </div>

          {/* Fair Price Insight Box */}
          <div className="rounded-2xl bg-[#EEF2FF]/75 p-4 border border-indigo-100 space-y-1.5">
            <div className="flex items-center gap-2">
              <Lightbulb className="h-4 w-4 text-[#4F46E5]" />
              <span className="text-xs font-bold text-[#4F46E5]">인하공전 평균 실거래가</span>
              <span className="rounded-md bg-emerald-100 px-1.5 py-0.5 text-[10px] font-extrabold text-emerald-700">
                적정가
              </span>
            </div>
            <p className="text-base font-extrabold text-slate-900 tabular-nums">
              {formatKrw(recommendedRange.min)} ~ {formatKrw(recommendedRange.max)}
            </p>
            <p className="text-[11.5px] text-slate-600 tabular-nums">
              {numericPrice > 0
                ? `현재 입력된 가격(${formatKrw(
                    numericPrice
                  )})은 빠른 거래 성사 확률이 ${dealProbability}%입니다!`
                : '적정 가격을 입력하면 빠른 거래 확률을 바로 계산해 드려요.'}
            </p>
          </div>
        </section>

        {/* Description (Optional quick detail) */}
        <section className="space-y-2">
          <label htmlFor="listing-desc" className="block text-sm font-extrabold text-slate-900">
            자세한 설명 <span className="text-xs font-medium text-slate-400">(선택)</span>
          </label>
          <textarea
            id="listing-desc"
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="필기 여부, 솔루션 포함 여부, 직거래 가능한 공강 시간을 적어주세요."
            className="w-full rounded-2xl bg-white p-3.5 text-sm text-slate-800 border border-slate-200/80 placeholder:text-slate-400 focus:border-[#4F46E5] focus:outline-none resize-none"
          />
        </section>

        {/* Campus Spots Multi-select */}
        <section className="space-y-2.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <span className="text-sm font-extrabold text-slate-900">
                희망 직거래 캠퍼스 스팟
              </span>
              <Info className="h-3.5 w-3.5 text-slate-400" />
            </div>
            <span className="text-[11.5px] font-bold text-[#4F46E5]">다중 선택 가능</span>
          </div>

          <div className="flex flex-wrap gap-2">
            {CAMPUS_SPOTS.map((spot) => {
              const selected = selectedSpots.includes(spot);
              return (
                <button
                  key={spot}
                  type="button"
                  onClick={() => toggleSpot(spot)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-bold transition-all cursor-pointer ${
                    selected
                      ? 'bg-[#4F46E5] text-white shadow-xs'
                      : 'bg-white text-slate-600 border border-slate-200 hover:border-indigo-200'
                  }`}
                >
                  {selected ? (
                    <CheckCircle2 className="h-3.5 w-3.5" />
                  ) : (
                    <Plus className="h-3.5 w-3.5" />
                  )}
                  <span>{spot}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 rounded-2xl bg-emerald-50/90 px-3.5 py-2.5 border border-emerald-200/70 text-[11.5px] text-emerald-800">
            <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" />
            <MapPin className="h-3.5 w-3.5 shrink-0 text-[#FF5A36]" />
            <span>
              선택한 <strong>{selectedSpots.length}개 구역</strong>은 모두 교내{' '}
              <strong>24시 안심 CCTV</strong> 구역입니다
            </span>
          </div>
        </section>

        {/* Free Period Alert Toggle */}
        <section className="flex items-center justify-between gap-3 rounded-2xl bg-white p-4 border border-slate-200/70">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#EEF2FF] text-[#4F46E5]">
              <Clock className="h-4.5 w-4.5" />
            </div>
            <div>
              <p className="text-[13px] font-extrabold text-slate-900">
                내 에타 시간표 기준 &apos;공강 시간&apos;만 알림
              </p>
              <p className="text-[11px] text-slate-500 leading-snug mt-0.5">
                수업 중에는 방해 금지 모드로 작동하여 거래 채팅이 무음 처리됩니다.
              </p>
            </div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={onlyFreePeriodAlert}
            onClick={() => setOnlyFreePeriodAlert((prev) => !prev)}
            className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
              onlyFreePeriodAlert ? 'bg-[#4F46E5]' : 'bg-slate-300'
            }`}
          >
            <span
              className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-xs transition-transform ${
                onlyFreePeriodAlert ? 'translate-x-5.5' : 'translate-x-0.5'
              }`}
            />
          </button>
        </section>

        {errorMsg && (
          <p className="rounded-xl bg-[#FFF1EE] px-4 py-2.5 text-xs font-bold text-[#FF5A36]">
            {errorMsg}
          </p>
        )}
      </form>

      {/* Sticky Bottom Submit CTA */}
      <div className="fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/80 px-4 py-3">
        <div className="mx-auto max-w-2xl">
          <button
            type="button"
            onClick={() => handleSubmit()}
            disabled={isSubmitting}
            className="w-full h-12 inline-flex items-center justify-center gap-2 rounded-2xl bg-[#4F46E5] text-sm font-extrabold text-white shadow-lg shadow-indigo-500/25 hover:bg-[#4338CA] active:scale-[0.99] transition-all cursor-pointer disabled:opacity-60"
          >
            <Zap className="h-4 w-4 fill-current" />
            <span>
              {isSubmitting
                ? 'Supabase에 물품 등록 중...'
                : '이 설정으로 물품 등록 완료하기 (1초 등록)'}
            </span>
          </button>
        </div>
      </div>

      {/* Photo Source Choice Sheet (Camera vs Gallery) */}
      {showPhotoSourceSheet && (
        <div
          className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/50 backdrop-blur-xs p-0 md:p-4"
          onClick={() => setShowPhotoSourceSheet(false)}
        >
          <div
            className="w-full max-w-md rounded-t-3xl md:rounded-3xl bg-white p-5 space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto h-1.5 w-10 rounded-full bg-slate-200 md:hidden" />
            <h3 className="text-base font-extrabold text-slate-900">물품 사진 추가하기</h3>
            <p className="text-xs text-slate-500">
              실물 촬영 또는 앨범에서 최대 10장까지 한 번에 올릴 수 있어요.
            </p>
            <div className="grid grid-cols-2 gap-3 pt-1">
              <button
                type="button"
                onClick={() => cameraInputRef.current?.click()}
                className="flex flex-col items-center justify-center gap-2 rounded-2xl bg-[#FFF1EE] border border-orange-200 py-5 text-[#FF5A36] hover:bg-orange-100/70 transition-colors cursor-pointer"
              >
                <Camera className="h-7 w-7" />
                <span className="text-xs font-extrabold">직접 카메라 촬영</span>
              </button>
              <button
                type="button"
                onClick={() => galleryInputRef.current?.click()}
                className="flex flex-col items-center justify-center gap-2 rounded-2xl bg-[#EEF2FF] border border-indigo-200 py-5 text-[#4F46E5] hover:bg-indigo-100/70 transition-colors cursor-pointer"
              >
                <ImagePlus className="h-7 w-7" />
                <span className="text-xs font-extrabold">앨범에서 다중 선택</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Condition Guide Modal */}
      {showConditionGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4"
          onClick={() => setShowConditionGuide(false)}
        >
          <div
            className="w-full max-w-md rounded-3xl bg-white p-5 space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-slate-900">물품 상태 기준 가이드</h3>
              <button
                type="button"
                onClick={() => setShowConditionGuide(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-600 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-2 text-xs">
              {CONDITIONS.map((c) => (
                <div key={c.id} className="rounded-xl bg-slate-50 p-3">
                  <p className="font-extrabold text-slate-900">{c.title}</p>
                  <p className="text-slate-500 mt-0.5">{c.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
