import React from 'react';
import { BookOpen, Coffee, MapPin, Plane, ShieldCheck } from 'lucide-react';

interface CampusMapCardProps {
  highlightZone?: string;
  compact?: boolean;
  onExpand?: () => void;
}

export const CampusMapCard: React.FC<CampusMapCardProps> = ({
  highlightZone = '도서관 앞',
  compact = false,
  onExpand,
}) => {
  const isLibrary = highlightZone.includes('도서관') || highlightZone.includes('3호관');
  const isHall = highlightZone.includes('학생회관') || highlightZone.includes('학관');
  const isBuilding7 = highlightZone.includes('7호관');

  return (
    <div
      className={`relative w-full overflow-hidden rounded-2xl border border-slate-200/80 bg-[#EEF3FA] ${
        compact ? 'h-32' : 'h-44'
      }`}
    >
      {/* Stylized Campus Grid & Roads */}
      <svg
        viewBox="0 0 400 180"
        className="h-full w-full object-cover"
        aria-label="인하공전 캠퍼스 안심 직거래 지도"
      >
        <defs>
          <pattern id="campusGrid" width="24" height="24" patternUnits="userSpaceOnUse">
            <path
              d="M 24 0 L 0 0 0 24"
              fill="none"
              stroke="#DCE5F2"
              strokeWidth="0.75"
            />
          </pattern>
        </defs>
        <rect width="400" height="180" fill="#F2F6FC" />
        <rect width="400" height="180" fill="url(#campusGrid)" />

        {/* Campus Walkways */}
        <path
          d="M 0 92 Q 140 86 220 92 T 400 84"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="12"
          strokeLinecap="round"
        />
        <path
          d="M 195 0 L 195 180"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="10"
        />
        <path
          d="M 310 20 L 310 170"
          fill="none"
          stroke="#E2E8F0"
          strokeWidth="6"
          strokeDasharray="6 4"
        />

        {/* Building 3 */}
        <rect x="24" y="22" width="110" height="44" rx="10" fill="#E6ECFB" stroke="#CBD5E1" strokeWidth="1" />
        <text x="79" y="48" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#64748B">
          3호관 (강의동)
        </text>

        {/* Central Library */}
        <rect
          x="166"
          y="20"
          width="112"
          height="50"
          rx="12"
          fill={isLibrary ? '#DDE4FF' : '#E2E8F0'}
          stroke={isLibrary ? '#4F46E5' : '#CBD5E1'}
          strokeWidth={isLibrary ? '1.8' : '1'}
        />
        <text
          x="222"
          y="49"
          textAnchor="middle"
          fontSize="11"
          fontWeight="700"
          fill={isLibrary ? '#3730A3' : '#475569'}
        >
          중앙도서관
        </text>

        {/* Building 7 */}
        <rect
          x="68"
          y="108"
          width="136"
          height="46"
          rx="10"
          fill={isBuilding7 ? '#DDE4FF' : '#E8EEF7'}
          stroke={isBuilding7 ? '#4F46E5' : '#CBD5E1'}
          strokeWidth={isBuilding7 ? '1.8' : '1'}
        />
        <text
          x="136"
          y="135"
          textAnchor="middle"
          fontSize="10.5"
          fontWeight="600"
          fill={isBuilding7 ? '#3730A3' : '#475569'}
        >
          7호관 (항공운항실습)
        </text>

        {/* Student Hall */}
        <rect
          x="236"
          y="104"
          width="142"
          height="50"
          rx="12"
          fill={isHall ? '#FFEFE9' : '#FFF4F0'}
          stroke={isHall ? '#FF5A36' : '#FDBA74'}
          strokeWidth={isHall ? '1.8' : '1'}
        />
        <text
          x="307"
          y="128"
          textAnchor="middle"
          fontSize="10.5"
          fontWeight="700"
          fill="#9A3412"
        >
          학생회관 1층 로비
        </text>
        <text x="307" y="143" textAnchor="middle" fontSize="9" fontWeight="500" fill="#C2410C">
          이마트24 · CU 앞
        </text>
      </svg>

      {/* Interactive Pin Overlays */}
      {!compact && (
        <>
          <div className="absolute left-[22%] top-[54%] flex items-center gap-1 rounded-full bg-white px-2 py-1 text-[10px] font-semibold text-slate-700 shadow-sm border border-slate-200">
            <Plane className="h-3 w-3 text-slate-600" />
            <span>7호관 1층 홀</span>
          </div>

          <div
            className={`absolute left-1/2 top-[34%] -translate-x-1/2 flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold shadow-md ${
              isHall
                ? 'bg-[#FF5A36] text-white'
                : 'bg-[#4F46E5] text-white'
            }`}
          >
            <MapPin className="h-3 w-3 shrink-0" />
            <span className="whitespace-nowrap">
              {isHall
                ? '학생회관 1층 안심존 (추천)'
                : isBuilding7
                ? '7호관 로비 (판매자 추천)'
                : '도서관 앞 벤치 (판매자 추천)'}
            </span>
          </div>

          <div className="absolute right-[10%] bottom-[16%] flex items-center gap-1 rounded-full bg-white/95 px-2 py-0.5 text-[10px] font-semibold text-slate-700 shadow-sm border border-slate-200">
            <Coffee className="h-3 w-3 text-[#FF5A36]" />
            <span>카페 안심존</span>
          </div>
        </>
      )}

      {compact && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="flex flex-col items-center">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#FF5A36] text-white shadow-lg ring-4 ring-[#FF5A36]/25">
              <MapPin className="h-4 w-4" />
            </div>
          </div>
        </div>
      )}

      {onExpand && (
        <button
          type="button"
          onClick={onExpand}
          className="absolute right-2.5 top-2.5 flex items-center gap-1 rounded-lg bg-white/90 px-2 py-1 text-[11px] font-semibold text-[#4F46E5] shadow-sm backdrop-blur-sm hover:bg-white transition-colors"
        >
          <BookOpen className="h-3 w-3" />
          <span>지도 확대</span>
        </button>
      )}

      {!compact && (
        <div className="absolute bottom-2 left-2.5 flex items-center gap-1 rounded-md bg-emerald-50/95 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 border border-emerald-200/80">
          <ShieldCheck className="h-3 w-3" />
          <span>CCTV 24H 보호 구역</span>
        </div>
      )}
    </div>
  );
};
