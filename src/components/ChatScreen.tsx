import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowUp,
  BadgeCheck,
  Calendar,
  Camera,
  ChevronDown,
  Clock,
  Handshake,
  MapPin,
  MoreVertical,
  Phone,
  Plus,
  ShieldCheck,
  Smile,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { SEED_MESSAGES_BY_LISTING } from '../data/seedData';
import { ChatMessage, Listing, ListingStatus, UserSession } from '../types';
import { formatKrw, formatMessageTime } from '../utils/format';
import { CampusMapCard } from './CampusMapCard';

interface ChatScreenProps {
  listing: Listing;
  user: UserSession;
  onBack: () => void;
  onUpdateStatus: (listingId: string, nextStatus: ListingStatus) => Promise<void>;
  onOpenDetail: (listingId: string) => void;
}

const QUICK_REPLIES = [
  '⚡ 지금 바로 나갈게요!',
  '📍 학생회관 도착했어요',
  '🤝 1,000원 네고 가능할까요?',
];

const STATUS_OPTIONS: ListingStatus[] = ['판매중', '예약중', '거래완료'];

export const ChatScreen: React.FC<ChatScreenProps> = ({
  listing,
  user,
  onBack,
  onUpdateStatus,
  onOpenDetail,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    return SEED_MESSAGES_BY_LISTING[listing.id] || [];
  });
  const [inputText, setInputText] = useState('');
  const [showStatusMenu, setShowStatusMenu] = useState(false);
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [isConfirmingAppt, setIsConfirmingAppt] = useState(false);
  const [callToast, setCallToast] = useState(false);

  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let active = true;

    const loadMessages = async () => {
      const { data, error } = await supabase
        .from('messages')
        .select('*')
        .eq('listing_id', listing.id)
        .order('created_at', { ascending: true });

      if (!active) return;
      if (!error && data && data.length > 0) {
        setMessages(data as ChatMessage[]);
      } else {
        const seeded = SEED_MESSAGES_BY_LISTING[listing.id];
        if (seeded && seeded.length > 0) {
          setMessages(seeded);
        } else {
          // Starter greeting from seller for newly created or unchatted items
          setMessages([
            {
              id: `welcome-${listing.id}`,
              listing_id: listing.id,
              sender_name: listing.seller_name,
              sender_role: 'seller',
              content: `안녕하세요! '${listing.title}' 관심 가져주셔서 감사해요. ${listing.campus_zone}에서 공강 시간에 바로 직거래 가능합니다 :)`,
              is_appointment_confirmed: false,
              appointment_time: null,
              appointment_place: null,
              created_at: new Date().toISOString(),
            },
          ]);
        }
      }
    };

    loadMessages();

    const channel = supabase
      .channel(`messages-${listing.id}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `listing_id=eq.${listing.id}`,
        },
        (payload) => {
          const incoming = payload.new as ChatMessage;
          setMessages((prev) => {
            if (prev.some((m) => m.id === incoming.id)) return prev;
            return [...prev, incoming];
          });
        }
      )
      .subscribe();

    return () => {
      active = false;
      supabase.removeChannel(channel);
    };
  }, [listing.id, listing.seller_name, listing.title, listing.campus_zone]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  const sendMessage = async (
    text: string,
    appointment?: { time: string; place: string }
  ) => {
    const clean = text.trim();
    if (!clean) return;

    const optimistic: ChatMessage = {
      id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      listing_id: listing.id,
      sender_name: user.nickname,
      sender_role: 'buyer',
      content: clean,
      is_appointment_confirmed: Boolean(appointment),
      appointment_time: appointment?.time || null,
      appointment_place: appointment?.place || null,
      created_at: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, optimistic]);
    setIsSending(true);

    try {
      const { data, error } = await supabase
        .from('messages')
        .insert({
          listing_id: listing.id,
          sender_name: user.nickname,
          sender_role: 'buyer',
          content: clean,
          is_appointment_confirmed: Boolean(appointment),
          appointment_time: appointment?.time || null,
          appointment_place: appointment?.place || null,
        })
        .select()
        .single();

      if (!error && data) {
        setMessages((prev) =>
          prev.map((m) => (m.id === optimistic.id ? (data as ChatMessage) : m))
        );
      }

      // Increment chats_count on real listings
      if (!listing._isLocalSeed) {
        await supabase
          .from('listings')
          .update({ chats_count: listing.chats_count + 1 })
          .eq('id', listing.id);
      }
    } catch {
      // Optimistic message remains visible in UI
    } finally {
      setIsSending(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || isSending) return;
    const text = inputText;
    setInputText('');
    sendMessage(text);
  };

  const handleConfirmAppointment = async () => {
    if (isConfirmingAppt) return;
    setIsConfirmingAppt(true);
    await onUpdateStatus(listing.id, '예약중');
    await sendMessage(
      '네 선배님! 오늘(화) 12시 30분에 학생회관 1층 이마트24 카페 앞 안심존에서 뵙겠습니다. 감사합니다!',
      {
        time: '오늘 12:30',
        place: '학생회관 1층',
      }
    );
    setIsConfirmingAppt(false);
  };

  const sellerInitial = listing.seller_name.slice(0, 1) || '학';

  return (
    <div className="min-h-dvh bg-[#F6F7FB] flex flex-col">
      {/* Top Chat Header */}
      <header className="sticky top-0 z-30 bg-white border-b border-slate-100">
        <div className="mx-auto max-w-3xl px-3 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={onBack}
              aria-label="뒤로가기"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>

            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#E0E7FF] text-sm font-extrabold text-[#4F46E5]">
              {sellerInitial}
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-[14.5px] font-extrabold text-slate-900 truncate">
                  {listing.seller_name}
                </span>
                <span className="h-2 w-2 rounded-full bg-emerald-500 shrink-0" />
              </div>
              <p className="text-[11px] text-slate-500 truncate tabular-nums">
                {listing.seller_major_year} (학점 {listing.manner_score.toFixed(1)})
              </p>
            </div>
          </div>

          <div className="relative flex items-center gap-1">
            <button
              type="button"
              onClick={() => {
                setCallToast(true);
                setTimeout(() => setCallToast(false), 2200);
              }}
              aria-label="안심번호 통화"
              className="flex h-9 w-9 items-center justify-center rounded-full text-slate-600 hover:bg-slate-100 cursor-pointer"
            >
              <Phone className="h-4.5 w-4.5" />
            </button>
            <button
              type="button"
              onClick={() => setShowMoreMenu((p) => !p)}
              aria-label="더보기"
              className="flex h-9 w-9 items-center justify-center rounded-full text-slate-600 hover:bg-slate-100 cursor-pointer"
            >
              <MoreVertical className="h-4.5 w-4.5" />
            </button>

            {showMoreMenu && (
              <div className="absolute right-0 top-11 z-40 w-44 rounded-2xl bg-white p-1.5 shadow-xl border border-slate-100 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setShowMoreMenu(false);
                    onOpenDetail(listing.id);
                  }}
                  className="w-full rounded-xl px-3 py-2 text-left font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  상품 상세 다시 보기
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowMoreMenu(false);
                    handleConfirmAppointment();
                  }}
                  className="w-full rounded-xl px-3 py-2 text-left font-semibold text-[#4F46E5] hover:bg-indigo-50 cursor-pointer"
                >
                  공강 직거래 약속 확정
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Pinned Product Bar with Status Dropdown */}
        <div className="mx-auto max-w-3xl px-4 py-2.5 bg-white border-t border-slate-100 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onOpenDetail(listing.id)}
            className="flex items-center gap-2.5 min-w-0 text-left cursor-pointer"
          >
            <img
              src={listing.image_url}
              alt={listing.title}
              referrerPolicy="no-referrer"
              className="h-11 w-11 shrink-0 rounded-xl object-cover border border-slate-200"
            />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span
                  className={`rounded px-1.5 py-0.5 text-[10px] font-bold shrink-0 ${
                    listing.status === '예약중'
                      ? 'bg-[#FFF1EE] text-[#FF5A36]'
                      : listing.status === '거래완료'
                      ? 'bg-slate-200 text-slate-700'
                      : 'bg-emerald-50 text-emerald-700'
                  }`}
                >
                  {listing.status}
                </span>
                <p className="text-[13px] font-bold text-slate-900 truncate">
                  {listing.title}
                </p>
              </div>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="text-[13.5px] font-extrabold text-[#4F46E5] tabular-nums">
                  {formatKrw(listing.price_krw)}
                </span>
                <span className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-emerald-600">
                  <ShieldCheck className="h-3 w-3" />
                  직거래
                </span>
              </div>
            </div>
          </button>

          <div className="relative shrink-0">
            <button
              type="button"
              onClick={() => setShowStatusMenu((prev) => !prev)}
              className="inline-flex items-center gap-1 rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-200 transition-colors cursor-pointer"
            >
              <span>상태변경</span>
              <ChevronDown className="h-3.5 w-3.5" />
            </button>

            {showStatusMenu && (
              <div className="absolute right-0 top-10 z-40 w-32 rounded-2xl bg-white p-1.5 shadow-xl border border-slate-100">
                {STATUS_OPTIONS.map((status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={async () => {
                      setShowStatusMenu(false);
                      await onUpdateStatus(listing.id, status);
                    }}
                    className={`w-full rounded-xl px-3 py-2 text-left text-xs font-bold transition-colors cursor-pointer ${
                      listing.status === status
                        ? 'bg-[#EEF2FF] text-[#4F46E5]'
                        : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {status}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </header>

      {callToast && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 rounded-full bg-slate-900 px-4 py-2 text-xs font-bold text-white shadow-lg">
          학우 안심번호 보호를 위해 앱 내 채팅 직거래를 이용해 주세요!
        </div>
      )}

      {/* Chat Content Stream */}
      <div className="flex-1 mx-auto w-full max-w-3xl px-4 py-4 space-y-4 pb-36">
        {/* Smart Free-Period Matching Card */}
        <div className="rounded-3xl bg-white p-4 shadow-xs border border-indigo-100 space-y-3">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-start gap-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-[#4F46E5] text-white">
                <Calendar className="h-4.5 w-4.5" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <h2 className="text-[13.5px] font-extrabold text-slate-900 leading-snug">
                    두 학우의 공강 겹치는 시간 추천
                  </h2>
                  <span className="h-2 w-2 rounded-full bg-[#FF5A36]" />
                </div>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  에브리타임 시간표 연동 기반 • 수업 공강 일치
                </p>
              </div>
            </div>
            <span className="shrink-0 rounded-full bg-[#E0E7FF] px-2.5 py-1 text-[10.5px] font-bold text-[#4F46E5] text-center leading-tight">
              인하공전 스마트
              <br />
              매칭
            </span>
          </div>

          <div className="rounded-2xl bg-[#F6F8FC] p-3.5 space-y-2 border border-slate-100">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-[13.5px] font-extrabold text-slate-900 tabular-nums">
                <Clock className="h-4 w-4 text-[#4F46E5]" />
                <span>오늘(화) 12:30 ~ 13:10</span>
              </div>
              <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10.5px] font-extrabold text-emerald-700 shrink-0">
                점심공강 40분
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-xs font-medium text-slate-600">
              <MapPin className="h-3.5 w-3.5 text-[#FF5A36] shrink-0" />
              <span>학생회관 1층 이마트24 카페 앞 안심존</span>
            </div>
          </div>

          <button
            type="button"
            disabled={isConfirmingAppt}
            onClick={handleConfirmAppointment}
            className="w-full flex items-center justify-center gap-2 rounded-2xl bg-[#4F46E5] py-3 px-4 text-[13px] font-extrabold text-white shadow-md shadow-indigo-500/20 hover:bg-[#4338CA] active:scale-[0.99] transition-all cursor-pointer disabled:opacity-60"
          >
            <Handshake className="h-4 w-4" />
            <span>
              {isConfirmingAppt
                ? '약속 확정 전송 중...'
                : '이 시간으로 직거래 약속 확정하기'}
            </span>
          </button>
        </div>

        {/* Date Divider */}
        <div className="flex justify-center">
          <span className="rounded-full bg-slate-200/75 px-3.5 py-1 text-[11px] font-semibold text-slate-600">
            오늘 공강 직거래 대화
          </span>
        </div>

        {/* Campus Safe Notice */}
        <div className="flex items-start gap-2.5 rounded-2xl bg-[#EEF2FF]/75 px-4 py-3 text-[11.5px] text-slate-600 border border-indigo-100/70">
          <BadgeCheck className="h-4 w-4 text-[#4F46E5] shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <strong className="text-slate-800">인하공전 학생 인증 완료!</strong> 직거래 시 교내
            공식 <strong className="text-[#4F46E5]">캠퍼스 안심구역</strong>(학생회관, 7호관
            로비)을 이용해 안전하게 거래하세요.
          </p>
        </div>

        {/* Message List */}
        <div className="space-y-3.5">
          {messages.map((msg) => {
            const isMine = msg.sender_role === 'buyer' || msg.sender_name === user.nickname;

            if (!isMine) {
              return (
                <div key={msg.id} className="flex items-start gap-2.5">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#E0E7FF] text-xs font-extrabold text-[#4F46E5]">
                    {msg.sender_name.slice(0, 1)}
                  </div>
                  <div className="max-w-[78%] space-y-1">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-bold text-slate-700">
                        {msg.sender_name}
                      </span>
                      <span className="rounded bg-slate-200/70 px-1.5 py-0.5 text-[10px] font-semibold text-slate-500">
                        판매자
                      </span>
                    </div>
                    <div className="rounded-2xl rounded-tl-xs bg-white px-4 py-3 text-[13.5px] leading-relaxed text-slate-800 shadow-xs border border-slate-100">
                      {msg.content}
                    </div>
                    <p className="text-[10.5px] text-slate-400 tabular-nums">
                      {formatMessageTime(msg.created_at)}
                    </p>
                  </div>
                </div>
              );
            }

            return (
              <div key={msg.id} className="space-y-2.5">
                <div className="flex items-end justify-end gap-1.5">
                  <div className="text-right text-[10px] leading-tight text-slate-400 tabular-nums">
                    <span className="block font-bold text-[#4F46E5]">1</span>
                    <span>{formatMessageTime(msg.created_at)}</span>
                  </div>
                  <div className="max-w-[78%] rounded-2xl rounded-tr-xs bg-[#4F46E5] px-4 py-3 text-[13.5px] leading-relaxed text-white shadow-sm">
                    {msg.content}
                  </div>
                </div>

                {msg.is_appointment_confirmed && (
                  <div className="flex flex-col items-end space-y-2">
                    <div className="w-[85%] max-w-[300px] rounded-2xl bg-white p-3 shadow-xs border border-slate-100 space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="inline-flex items-center gap-1 font-bold text-slate-800">
                          <MapPin className="h-3.5 w-3.5 text-[#FF5A36]" />
                          약속 장소 공유됨
                        </span>
                        <span className="font-semibold text-slate-400">
                          {msg.appointment_place || '학생회관 1층'}
                        </span>
                      </div>
                      <CampusMapCard
                        highlightZone={msg.appointment_place || '학생회관 로비'}
                        compact
                      />
                    </div>

                    <div className="w-full flex justify-center pt-1">
                      <div className="inline-flex items-center gap-1.5 rounded-full bg-[#EEF2FF] px-3.5 py-1.5 text-[11.5px] font-bold text-[#4F46E5] border border-indigo-100">
                        <Calendar className="h-3.5 w-3.5" />
                        <span>
                          직거래 약속: {msg.appointment_time || '오늘 12:30'}{' '}
                          {msg.appointment_place || '학생회관 1층'}
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
          <div ref={bottomRef} />
        </div>
      </div>

      {/* Bottom Quick Chips & Input Composer */}
      <div className="fixed bottom-0 inset-x-0 z-40 bg-white border-t border-slate-200/80">
        <div className="mx-auto max-w-3xl px-3 pt-2.5 pb-3 space-y-2.5">
          {/* Quick Reply Chips */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
            {QUICK_REPLIES.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => sendMessage(chip)}
                className="shrink-0 rounded-full bg-[#F3F5FA] px-3 py-1.5 text-xs font-bold text-slate-700 border border-slate-200/80 hover:border-[#4F46E5] hover:bg-[#EEF2FF] hover:text-[#4F46E5] transition-colors cursor-pointer"
              >
                {chip}
              </button>
            ))}
          </div>

          {/* Input Bar */}
          <form onSubmit={handleSubmit} className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleConfirmAppointment}
              title="공강 약속 카드 보내기"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-slate-200 text-slate-500 hover:bg-slate-100 cursor-pointer"
            >
              <Plus className="h-4.5 w-4.5" />
            </button>
            <button
              type="button"
              onClick={() => sendMessage('📸 실물 사진 추가 확인 가능할까요?')}
              title="사진 요청"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100 cursor-pointer"
            >
              <Camera className="h-4.5 w-4.5" />
            </button>

            <div className="flex flex-1 items-center rounded-full bg-[#F3F5FA] px-4 py-2 border border-transparent focus-within:border-[#4F46E5] focus-within:bg-white transition-colors">
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="메시지 보내기..."
                className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setInputText((prev) => `${prev} 😊`.trimStart())}
                className="ml-1 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <Smile className="h-4.5 w-4.5" />
              </button>
            </div>

            <button
              type="submit"
              disabled={!inputText.trim() || isSending}
              aria-label="메시지 전송"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#4F46E5] text-white shadow-md shadow-indigo-500/25 hover:bg-[#4338CA] disabled:opacity-50 cursor-pointer"
            >
              <ArrowUp className="h-4.5 w-4.5 stroke-[2.5]" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
