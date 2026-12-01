import React, { useRef, useState } from 'react';
import {
  ArrowRight,
  Camera,
  CheckCircle2,
  ChevronRight,
  GraduationCap,
  Mail,
  MapPin,
  Plane,
  ScanLine,
  Shield,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { UserSession } from '../types';
import { CampusMapCard } from './CampusMapCard';
import { DEFAULT_USER_SESSION } from '../data/seedData';

interface OnboardingScreenProps {
  onComplete: (session: UserSession) => void;
}

const MAJOR_PRESETS = [
  '컴퓨터정보과 22학번',
  '항공기계과 23학번',
  '항공운항과 22학번',
  '전자공학과 24학번',
  '항공정비과 21학번',
];

export const OnboardingScreen: React.FC<OnboardingScreenProps> = ({ onComplete }) => {
  const [authMode, setAuthMode] = useState<'webmail' | 'ocr'>('webmail');
  const [webmailId, setWebmailId] = useState('');
  const [nickname, setNickname] = useState('인하비행이');
  const [selectedMajor, setSelectedMajor] = useState('컴퓨터정보과 22학번');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);

  const [ocrScanning, setOcrScanning] = useState(false);
  const [ocrDetected, setOcrDetected] = useState<{
    name: string;
    studentId: string;
    majorYear: string;
    previewUrl?: string;
  } | null>(null);

  const ocrInputRef = useRef<HTMLInputElement | null>(null);

  const handleWebmailStart = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = webmailId.trim().replace(/@itc\.ac\.kr$/i, '');
    if (!cleaned) {
      setErrorMsg('학번 또는 웹메일 아이디를 입력해 주세요. (예: 202245012)');
      return;
    }
    setErrorMsg(null);
    setIsSending(true);

    setTimeout(() => {
      onComplete({
        ...DEFAULT_USER_SESSION,
        nickname: nickname.trim() || '인하비행이',
        studentId: cleaned,
        majorYear: selectedMajor,
        email: `${cleaned}@itc.ac.kr`,
        verified: true,
      });
    }, 350);
  };

  const handleOcrFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setOcrScanning(true);
      setTimeout(() => {
        setOcrScanning(false);
        setOcrDetected({
          name: nickname.trim() || '인하비행이',
          studentId: '202245012',
          majorYear: selectedMajor,
          previewUrl: reader.result as string,
        });
      }, 650);
    };
    reader.readAsDataURL(file);
  };

  const handleSimulateOcr = () => {
    setOcrScanning(true);
    setTimeout(() => {
      setOcrScanning(false);
      setOcrDetected({
        name: nickname.trim() || '인하비행이',
        studentId: '202245012',
        majorYear: selectedMajor,
      });
    }, 550);
  };

  const handleOcrComplete = () => {
    if (!ocrDetected) return;
    onComplete({
      ...DEFAULT_USER_SESSION,
      nickname: ocrDetected.name,
      studentId: ocrDetected.studentId,
      majorYear: ocrDetected.majorYear,
      email: `${ocrDetected.studentId}@itc.ac.kr`,
      verified: true,
    });
  };

  return (
    <div className="min-h-dvh bg-[#F6F7FB] text-slate-900 flex flex-col items-center px-4 py-5 md:py-10">
      <div className="w-full max-w-[420px] md:max-w-[920px]">
        {/* Top quick skip bar */}
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-semibold text-slate-400 tracking-tight">
            InhaTC Campus Market
          </span>
          <button
            type="button"
            onClick={() => onComplete(DEFAULT_USER_SESSION)}
            className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-[#4F46E5] border border-indigo-100 shadow-xs hover:bg-indigo-50 transition-colors cursor-pointer"
          >
            <span>데모 바로입장</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
          {/* Left Hero & Auth Section */}
          <div className="md:col-span-7 flex flex-col items-center text-center">
            {/* Emblem */}
            <div className="relative mb-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#EEF2FF] p-2">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#4F46E5] text-white shadow-md shadow-indigo-500/25">
                  <GraduationCap className="h-6 w-6" />
                </div>
              </div>
              <div className="absolute -right-1.5 -top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-[#FF5A36] text-white shadow-sm ring-2 ring-[#F6F7FB]">
                <Plane className="h-3 w-3" />
              </div>
            </div>

            {/* Tag */}
            <div className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-[#EEF2FF] px-3 py-1 text-xs font-bold text-[#4F46E5]">
              <span className="h-2 w-2 rounded-full bg-[#FF5A36]" />
              <span>100% 인하공전 학생 인증 커뮤니티</span>
            </div>

            {/* Hero Headline */}
            <h1 className="text-[24px] md:text-[28px] font-extrabold leading-tight tracking-tight text-slate-900 mb-2">
              오직 인하공전 학우들만의
              <br />
              <span className="text-slate-900">100% 안심 캠퍼스 마켓</span>
            </h1>
            <p className="text-[13px] leading-relaxed text-slate-500 mb-5 max-w-xs">
              외부인 출입 차단 · 학번/학과 기반 실명 인증으로 안전한 직거래
            </p>

            {/* Auth Method Tabs */}
            <div className="w-full grid grid-cols-2 rounded-2xl bg-[#ECEFF6] p-1 mb-4">
              <button
                type="button"
                onClick={() => setAuthMode('webmail')}
                className={`flex items-center justify-center gap-1.5 rounded-xl py-2.5 px-3 text-xs font-bold transition-all cursor-pointer ${
                  authMode === 'webmail'
                    ? 'bg-white text-[#4F46E5] shadow-xs'
                    : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                <Mail className="h-3.5 w-3.5 shrink-0" />
                <span className="leading-tight">인하공전 웹메일 인증</span>
              </button>
              <button
                type="button"
                onClick={() => setAuthMode('ocr')}
                className={`flex items-center justify-center gap-1.5 rounded-xl py-2.5 px-3 text-xs font-bold transition-all cursor-pointer ${
                  authMode === 'ocr'
                    ? 'bg-white text-[#4F46E5] shadow-xs'
                    : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                <ScanLine className="h-3.5 w-3.5 shrink-0" />
                <span className="leading-tight">모바일 학생증 OCR</span>
              </button>
            </div>

            {/* Main Auth Card */}
            <div className="w-full rounded-3xl bg-white p-5 shadow-sm border border-slate-100 text-left">
              {authMode === 'webmail' ? (
                <form onSubmit={handleWebmailStart} className="space-y-3.5">
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="itc-webmail"
                      className="text-[13px] font-bold text-slate-800"
                    >
                      학교 웹메일 계정 입력
                    </label>
                    <span className="text-[11px] font-semibold text-[#4F46E5]">
                      포털 ID 동일
                    </span>
                  </div>

                  <div className="flex items-center gap-2 rounded-2xl bg-[#F4F6FB] px-3.5 py-2.5 border border-transparent focus-within:border-[#4F46E5] focus-within:bg-white transition-colors">
                    <span className="text-slate-400 font-semibold text-sm">@</span>
                    <input
                      id="itc-webmail"
                      type="text"
                      value={webmailId}
                      onChange={(e) => {
                        setWebmailId(e.target.value);
                        if (errorMsg) setErrorMsg(null);
                      }}
                      placeholder="학번 또는 아이디"
                      className="w-full bg-transparent text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none"
                    />
                    <span className="shrink-0 rounded-full bg-[#E0E7FF] px-2.5 py-1 text-[11px] font-bold text-[#4F46E5]">
                      @itc.ac.kr
                    </span>
                  </div>

                  {/* Quick Dept & Nickname */}
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                        활동 닉네임
                      </label>
                      <input
                        type="text"
                        value={nickname}
                        onChange={(e) => setNickname(e.target.value)}
                        placeholder="인하비행이"
                        className="w-full rounded-xl bg-[#F4F6FB] px-3 py-2 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/30"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                        학과 / 학번
                      </label>
                      <select
                        value={selectedMajor}
                        onChange={(e) => setSelectedMajor(e.target.value)}
                        className="w-full rounded-xl bg-[#F4F6FB] px-2.5 py-2 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/30"
                      >
                        {MAJOR_PRESETS.map((m) => (
                          <option key={m} value={m}>
                            {m}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {errorMsg && (
                    <p className="text-xs font-medium text-[#FF5A36] px-1">{errorMsg}</p>
                  )}

                  {/* Reassurance box */}
                  <div className="flex items-start gap-2.5 rounded-2xl bg-[#F3F6FC] p-3 text-[11.5px] leading-relaxed text-slate-500">
                    <Shield className="h-4 w-4 shrink-0 text-[#4F46E5] mt-0.5" />
                    <p>
                      비밀번호는 저장되지 않으며 안심 본인 확인용으로만 쓰입니다. 거래 시 실제
                      학과는 안전하게 가명 처리됩니다.
                    </p>
                  </div>

                  {/* Live count row */}
                  <div className="flex items-center justify-between rounded-xl bg-[#F8F9FD] px-3.5 py-2.5 text-xs">
                    <div className="flex items-center gap-2 font-medium text-slate-600">
                      <span className="h-2 w-2 rounded-full bg-[#FF5A36]" />
                      <span>오늘 인증 완료 학우</span>
                    </div>
                    <span className="font-bold text-[#4F46E5] tabular-nums">
                      142명 실시간 참여 중
                    </span>
                  </div>

                  <button
                    type="submit"
                    disabled={isSending}
                    className="w-full flex items-center justify-center gap-2 rounded-2xl bg-[#4F46E5] py-3.5 px-4 text-sm font-bold text-white shadow-lg shadow-indigo-500/25 hover:bg-[#4338CA] active:scale-[0.99] transition-all cursor-pointer disabled:opacity-70"
                  >
                    <span>
                      {isSending ? '웹메일 인증 완료 중...' : '인증 메일 받고 바로 시작하기'}
                    </span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </form>
              ) : (
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[13px] font-bold text-slate-800">
                      인하공전 모바일 학생증 OCR
                    </span>
                    <span className="text-[11px] font-semibold text-emerald-600">
                      자동 학적 인식
                    </span>
                  </div>

                  <input
                    ref={ocrInputRef}
                    type="file"
                    accept="image/*"
                    capture="environment"
                    onChange={handleOcrFileChange}
                    className="hidden"
                  />

                  {!ocrDetected ? (
                    <div className="rounded-2xl border-2 border-dashed border-indigo-200 bg-[#F7F8FE] p-5 text-center space-y-3">
                      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EEF2FF] text-[#4F46E5]">
                        <Camera className="h-6 w-6" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-800">
                          모바일 학생증 스크린샷 또는 카메라 촬영
                        </p>
                        <p className="text-[11px] text-slate-500 mt-1">
                          학번과 학과만 자동 추출되며 사진은 즉시 파기됩니다.
                        </p>
                      </div>

                      <div className="flex flex-col sm:flex-row gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => ocrInputRef.current?.click()}
                          disabled={ocrScanning}
                          className="flex-1 rounded-xl bg-[#4F46E5] py-2.5 px-3 text-xs font-bold text-white hover:bg-[#4338CA] transition-colors cursor-pointer"
                        >
                          {ocrScanning ? 'OCR 분석 중...' : '학생증 촬영 / 업로드'}
                        </button>
                        <button
                          type="button"
                          onClick={handleSimulateOcr}
                          disabled={ocrScanning}
                          className="flex-1 rounded-xl bg-white border border-indigo-200 py-2.5 px-3 text-xs font-bold text-[#4F46E5] hover:bg-indigo-50 transition-colors cursor-pointer"
                        >
                          샘플 학생증 빠른 인식
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-3.5 space-y-2">
                        <div className="flex items-center gap-2 text-emerald-700 font-bold text-xs">
                          <Sparkles className="h-4 w-4" />
                          <span>모바일 학생증 OCR 인식 완료!</span>
                        </div>
                        <div className="grid grid-cols-2 gap-2 text-xs bg-white rounded-xl p-3 border border-emerald-100">
                          <div>
                            <span className="text-slate-400 block text-[10px]">닉네임/성명</span>
                            <span className="font-bold text-slate-800">{ocrDetected.name}</span>
                          </div>
                          <div>
                            <span className="text-slate-400 block text-[10px]">학번</span>
                            <span className="font-bold text-slate-800 tabular-nums">
                              {ocrDetected.studentId}
                            </span>
                          </div>
                          <div className="col-span-2">
                            <span className="text-slate-400 block text-[10px]">소속 학과</span>
                            <span className="font-bold text-[#4F46E5]">{ocrDetected.majorYear}</span>
                          </div>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={handleOcrComplete}
                        className="w-full flex items-center justify-center gap-2 rounded-2xl bg-[#4F46E5] py-3.5 px-4 text-sm font-bold text-white shadow-lg shadow-indigo-500/25 hover:bg-[#4338CA] transition-all cursor-pointer"
                      >
                        <span>학생증 인증 완료하고 시작하기</span>
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            {authMode === 'webmail' && (
              <button
                type="button"
                onClick={() => setAuthMode('ocr')}
                className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-slate-600 underline underline-offset-4 hover:text-[#4F46E5] cursor-pointer"
              >
                <span>모바일 학생증 사진으로 간편 인증하기</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Right Safe Zone Card & Trust Badges */}
          <div className="md:col-span-5 space-y-4 w-full">
            <div className="rounded-3xl bg-white p-4 shadow-sm border border-slate-100">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                  <MapPin className="h-3.5 w-3.5 text-[#4F46E5]" />
                  <span>인하공전 캠퍼스 안심 거래 스팟</span>
                </div>
                <span className="text-[11px] font-bold text-[#FF5A36]">직거래 전용존</span>
              </div>

              <CampusMapCard highlightZone="학생회관 로비" compact />

              <div className="mt-2.5 flex items-center justify-between rounded-xl bg-[#F6F8FC] px-3 py-2 text-[11px]">
                <div className="flex items-center gap-1.5 font-semibold text-slate-700">
                  <span className="h-2 w-2 rounded-full bg-emerald-500" />
                  <span>인하공전 학생회관 로비 & 7호관</span>
                </div>
                <span className="font-bold text-[#4F46E5]">CCTV 보호 구역</span>
              </div>
            </div>

            {/* Trust badges */}
            <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-[11px] font-semibold text-slate-700 border border-slate-200/70">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                <span>24시간 거래 보호</span>
              </div>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-[11px] font-semibold text-slate-700 border border-slate-200/70">
                <ShieldCheck className="h-3.5 w-3.5 text-[#4F46E5]" />
                <span>인하공업전문대학 재학생 전용</span>
              </div>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-[11px] font-semibold text-slate-700 border border-slate-200/70">
                <MapPin className="h-3.5 w-3.5 text-[#FF5A36]" />
                <span>캠퍼스 직거래 안심존</span>
              </div>
            </div>

            <p className="text-center text-[11px] text-slate-400 pt-1">
              문제가 발생했나요?{' '}
              <button
                type="button"
                onClick={() => onComplete(DEFAULT_USER_SESSION)}
                className="underline hover:text-slate-600 cursor-pointer"
              >
                학생회 제휴 문의
              </button>{' '}
              ·{' '}
              <button
                type="button"
                onClick={() => onComplete(DEFAULT_USER_SESSION)}
                className="underline hover:text-slate-600 cursor-pointer"
              >
                개인정보 처리방침
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
