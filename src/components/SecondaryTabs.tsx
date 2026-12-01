import React, { useState } from 'react';
import {
  BookOpen,
  ChevronRight,
  Heart,
  Home,
  Laptop,
  MessageCircle,
  Send,
  Shirt,
  Sparkles,
} from 'lucide-react';
import { CAMPUS_TALKS } from '../data/seedData';
import { Listing, UserSession } from '../types';
import { formatKrw, formatRelativeKoreanTime } from '../utils/format';

interface CategoryTabViewProps {
  listings: Listing[];
  onPickCategory: (category: string) => void;
  onOpenDetail: (listingId: string) => void;
}

const DEPARTMENTS = [
  '항공기계과',
  '항공운항과',
  '항공정비과',
  '컴퓨터정보과',
  '전자공학과',
  '건축과',
];

export const CategoryTabView: React.FC<CategoryTabViewProps> = ({
  listings,
  onPickCategory,
  onOpenDetail,
}) => {
  const categoryCards = [
    {
      id: '전공서적',
      title: '전공서적 · 족보',
      desc: '솔루션 포함 / 필기 정리 교재',
      icon: BookOpen,
      color: 'bg-[#EEF2FF] text-[#4F46E5]',
    },
    {
      id: '실습기자재/노트북',
      title: '실습기자재 · 노트북',
      desc: '공학용 계산기 / 항공정비 공구',
      icon: Laptop,
      color: 'bg-[#FFF1EE] text-[#FF5A36]',
    },
    {
      id: '자취용품',
      title: '자취 · 기숙사용품',
      desc: '인하후문 자취방 생필품',
      icon: Home,
      color: 'bg-emerald-50 text-emerald-700',
    },
    {
      id: '학과과잠/굿즈',
      title: '학과 과잠 · 돕바',
      desc: '새상품급 과잠 / 학과 굿즈',
      icon: Shirt,
      color: 'bg-amber-50 text-amber-700',
    },
  ];

  return (
    <div className="pb-28">
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-100">
        <div className="mx-auto max-w-4xl px-4 h-14 flex items-center justify-between">
          <h1 className="text-[18px] font-extrabold text-slate-900">캠퍼스 카테고리</h1>
          <span className="text-xs font-bold text-[#4F46E5] tabular-nums">
            총 {listings.length}개 매물
          </span>
        </div>
      </header>

      <div className="mx-auto max-w-4xl px-4 pt-4 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {categoryCards.map((card) => {
            const Icon = card.icon;
            const count = listings.filter((l) => l.category === card.id).length;
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => onPickCategory(card.id)}
                className="flex items-center justify-between rounded-2xl bg-white p-4 border border-slate-100 shadow-xs hover:border-[#4F46E5] transition-all text-left cursor-pointer"
              >
                <div className="flex items-center gap-3.5">
                  <div
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${card.color}`}
                  >
                    <Icon className="h-6 w-6" />
                  </div>
                  <div>
                    <p className="text-sm font-extrabold text-slate-900">{card.title}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{card.desc}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1 text-xs font-bold text-[#4F46E5] tabular-nums">
                  <span>{count}</span>
                  <ChevronRight className="h-4 w-4 text-slate-400" />
                </div>
              </button>
            );
          })}
        </div>

        <section className="rounded-3xl bg-white p-4 border border-slate-100 space-y-3">
          <h2 className="text-sm font-extrabold text-slate-900">학과별 인기 매물 바로가기</h2>
          <div className="flex flex-wrap gap-2">
            {DEPARTMENTS.map((dept) => (
              <button
                key={dept}
                type="button"
                onClick={() => onPickCategory('전체')}
                className="rounded-full bg-[#F4F6FB] px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-[#EEF2FF] hover:text-[#4F46E5] transition-colors cursor-pointer"
              >
                #{dept}
              </button>
            ))}
          </div>
        </section>

        <section className="space-y-2.5">
          <h2 className="text-sm font-extrabold text-slate-900">방금 올라온 따끈한 매물</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {listings.slice(0, 4).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onOpenDetail(item.id)}
                className="flex items-center gap-3 rounded-2xl bg-white p-3 border border-slate-100 text-left hover:border-indigo-200 cursor-pointer"
              >
                <img
                  src={item.image_url}
                  alt={item.title}
                  referrerPolicy="no-referrer"
                  className="h-14 w-14 rounded-xl object-cover shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-slate-900 truncate">{item.title}</p>
                  <p className="text-xs font-extrabold text-[#4F46E5] mt-1 tabular-nums">
                    {formatKrw(item.price_krw)}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

interface CampusTalkTabViewProps {
  user: UserSession;
}

export const CampusTalkTabView: React.FC<CampusTalkTabViewProps> = ({ user }) => {
  const [talks, setTalks] = useState(CAMPUS_TALKS);
  const [likedTalks, setLikedTalks] = useState<Set<string>>(new Set());
  const [newTitle, setNewTitle] = useState('');

  const handlePost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    setTalks((prev) => [
      {
        id: `talk-${Date.now()}`,
        author: user.majorYear,
        tag: '실시간 톡',
        title: newTitle.trim(),
        body: '인하공전 재학생 인증 학우가 작성한 따끈한 캠퍼스 소식입니다.',
        likes: 1,
        comments: 0,
        time: '방금 전',
      },
      ...prev,
    ]);
    setNewTitle('');
  };

  const toggleTalkLike = (id: string) => {
    setLikedTalks((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <div className="pb-28">
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-100">
        <div className="mx-auto max-w-3xl px-4 h-14 flex items-center justify-between">
          <h1 className="text-[18px] font-extrabold text-slate-900">캠퍼스톡</h1>
          <span className="inline-flex items-center gap-1 rounded-full bg-[#EEF2FF] px-2.5 py-1 text-[11px] font-bold text-[#4F46E5]">
            <Sparkles className="h-3 w-3" />
            재학생 전용
          </span>
        </div>
      </header>

      <div className="mx-auto max-w-3xl px-4 pt-4 space-y-4">
        <form
          onSubmit={handlePost}
          className="flex items-center gap-2 rounded-2xl bg-white p-2.5 border border-slate-100 shadow-xs"
        >
          <input
            type="text"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="공강 꿀팁, 교재 나눔, 같이 살 물건 등 학우들과 이야기해요"
            className="flex-1 bg-transparent px-2 text-xs font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1 rounded-xl bg-[#4F46E5] px-3.5 py-2 text-xs font-bold text-white cursor-pointer"
          >
            <Send className="h-3.5 w-3.5" />
            <span>등록</span>
          </button>
        </form>

        <div className="space-y-3">
          {talks.map((talk) => {
            const liked = likedTalks.has(talk.id);
            return (
              <article
                key={talk.id}
                className="rounded-2xl bg-white p-4 border border-slate-100 shadow-xs space-y-2"
              >
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="rounded-md bg-[#EEF2FF] px-2 py-0.5 text-[10.5px] font-bold text-[#4F46E5]">
                      {talk.tag}
                    </span>
                    <span className="font-bold text-slate-700">{talk.author}</span>
                  </div>
                  <span className="text-slate-400">{talk.time}</span>
                </div>
                <h2 className="text-sm font-extrabold text-slate-900">{talk.title}</h2>
                <p className="text-xs text-slate-600 leading-relaxed">{talk.body}</p>
                <div className="flex items-center gap-4 pt-1 text-xs text-slate-500 tabular-nums">
                  <button
                    type="button"
                    onClick={() => toggleTalkLike(talk.id)}
                    className={`inline-flex items-center gap-1 cursor-pointer ${
                      liked ? 'text-[#FF5A36] font-bold' : ''
                    }`}
                  >
                    <Heart className={`h-3.5 w-3.5 ${liked ? 'fill-[#FF5A36]' : ''}`} />
                    <span>{talk.likes + (liked ? 1 : 0)}</span>
                  </button>
                  <span className="inline-flex items-center gap-1">
                    <MessageCircle className="h-3.5 w-3.5" />
                    <span>{talk.comments}</span>
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
};

interface MessagesInboxTabViewProps {
  listings: Listing[];
  onOpenChat: (listingId: string) => void;
}

export const MessagesInboxTabView: React.FC<MessagesInboxTabViewProps> = ({
  listings,
  onOpenChat,
}) => {
  return (
    <div className="pb-28">
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-100">
        <div className="mx-auto max-w-3xl px-4 h-14 flex items-center justify-between">
          <h1 className="text-[18px] font-extrabold text-slate-900">1:1 캠퍼스 쪽지</h1>
          <span className="text-xs font-bold text-[#4F46E5]">공강 매칭 지원</span>
        </div>
      </header>

      <div className="mx-auto max-w-3xl px-4 pt-4 space-y-2.5">
        {listings.slice(0, 6).map((item, idx) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onOpenChat(item.id)}
            className="w-full flex items-center gap-3.5 rounded-2xl bg-white p-3.5 border border-slate-100 shadow-xs hover:border-[#4F46E5] transition-all text-left cursor-pointer"
          >
            <div className="relative h-12 w-12 shrink-0">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#E0E7FF] text-sm font-extrabold text-[#4F46E5]">
                {item.seller_name.slice(0, 1)}
              </div>
              {idx === 0 && (
                <span className="absolute right-0 top-0 h-3 w-3 rounded-full bg-[#FF5A36] ring-2 ring-white" />
              )}
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className="text-sm font-extrabold text-slate-900 truncate">
                    {item.seller_name}
                  </span>
                  <span className="text-[11px] text-slate-400 truncate">
                    {item.seller_major_year}
                  </span>
                </div>
                <span className="text-[11px] text-slate-400 shrink-0">
                  {formatRelativeKoreanTime(item.created_at)}
                </span>
              </div>
              <p className="text-xs text-slate-600 truncate mt-0.5">
                {idx === 0
                  ? '학우님 안녕하세요! 4교시 끝나고 바로 학생회관에서 뵐 수 있어요.'
                  : `${item.title} · ${item.campus_zone} 직거래 문의`}
              </p>
            </div>

            <img
              src={item.image_url}
              alt={item.title}
              referrerPolicy="no-referrer"
              className="h-11 w-11 rounded-xl object-cover shrink-0 border border-slate-100"
            />
          </button>
        ))}
      </div>
    </div>
  );
};
