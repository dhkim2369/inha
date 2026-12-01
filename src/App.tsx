import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { BottomNavBar } from './components/BottomNavBar';
import { ChatScreen } from './components/ChatScreen';
import { CreateListingScreen } from './components/CreateListingScreen';
import { HomeMarketScreen } from './components/HomeMarketScreen';
import { MyProfileScreen } from './components/MyProfileScreen';
import { OnboardingScreen } from './components/OnboardingScreen';
import { ProductDetailScreen } from './components/ProductDetailScreen';
import {
  CampusTalkTabView,
  CategoryTabView,
  MessagesInboxTabView,
} from './components/SecondaryTabs';
import { DEFAULT_USER_SESSION, SEED_LISTINGS } from './data/seedData';
import { supabase } from './lib/supabase';
import { ActiveScreen, Listing, ListingStatus, MainTab, UserSession } from './types';

const SESSION_STORAGE_KEY = 'inhatc_market_session_v1';
const LIKES_STORAGE_KEY = 'inhatc_market_likes_v1';

function normalizeListing(raw: Partial<Listing> & { id: string }): Listing {
  const imageUrl =
    raw.image_url ||
    (Array.isArray(raw.image_urls) && raw.image_urls[0]) ||
    '/src/assets/images/textbook_engineering_math_1796112700568.jpg';

  const imageUrls =
    Array.isArray(raw.image_urls) && raw.image_urls.length > 0
      ? raw.image_urls
      : [imageUrl];

  return {
    id: String(raw.id),
    title: raw.title || '제목 없음',
    price_krw: Number(raw.price_krw ?? 0),
    original_price_krw:
      raw.original_price_krw !== null && raw.original_price_krw !== undefined
        ? Number(raw.original_price_krw)
        : null,
    category: raw.category || '전공서적',
    condition_grade: raw.condition_grade || 'A급',
    description: raw.description || '',
    seller_name: raw.seller_name || '인하학우',
    seller_major_year: raw.seller_major_year || '컴퓨터정보과 22학번',
    manner_score: Number(raw.manner_score ?? 4.45),
    campus_zone: raw.campus_zone || '학생회관 로비',
    urgency_badge: raw.urgency_badge ?? null,
    is_free_period_now: Boolean(raw.is_free_period_now),
    only_free_period_alert: Boolean(raw.only_free_period_alert),
    status: (raw.status as ListingStatus) || '판매중',
    likes_count: Number(raw.likes_count ?? 0),
    chats_count: Number(raw.chats_count ?? 0),
    views_count: Number(raw.views_count ?? 0),
    image_url: imageUrl,
    image_urls: imageUrls,
    created_at: raw.created_at || new Date().toISOString(),
    _isLocalSeed: raw._isLocalSeed,
  };
}

export default function App() {
  const [user, setUser] = useState<UserSession | null>(() => {
    try {
      const saved = localStorage.getItem(SESSION_STORAGE_KEY);
      if (saved) return JSON.parse(saved) as UserSession;
    } catch {
      // Ignore storage error
    }
    return null;
  });

  const [screen, setScreen] = useState<ActiveScreen>(() =>
    user ? { type: 'main', tab: 'market' } : { type: 'onboarding' }
  );

  const [listings, setListings] = useState<Listing[]>(SEED_LISTINGS);
  const [isLoadingListings, setIsLoadingListings] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('전체');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const [likedIds, setLikedIds] = useState<Set<string>>(() => {
    try {
      const saved = localStorage.getItem(LIKES_STORAGE_KEY);
      if (saved) return new Set(JSON.parse(saved) as string[]);
    } catch {
      // Ignore
    }
    return new Set();
  });

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg((curr) => (curr === msg ? null : curr));
    }, 2600);
  }, []);

  // Load listings from Supabase & subscribe to real-time postgres_changes
  useEffect(() => {
    let active = true;

    const fetchListings = async () => {
      setIsLoadingListings(true);
      try {
        const { data, error } = await supabase
          .from('listings')
          .select('*')
          .order('created_at', { ascending: false });

        if (!active) return;

        if (!error && Array.isArray(data) && data.length > 0) {
          const dbRows = data.map((row) => normalizeListing(row as Listing));
          setListings([...dbRows, ...SEED_LISTINGS]);
        } else {
          setListings(SEED_LISTINGS);
        }
      } catch {
        if (active) setListings(SEED_LISTINGS);
      } finally {
        if (active) setIsLoadingListings(false);
      }
    };

    fetchListings();

    const channel = supabase
      .channel('listings-realtime')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'listings' },
        (payload) => {
          const inserted = normalizeListing(payload.new as Listing);
          setListings((prev) => {
            if (prev.some((item) => item.id === inserted.id)) return prev;
            return [inserted, ...prev];
          });
        }
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'listings' },
        (payload) => {
          const updated = normalizeListing(payload.new as Listing);
          setListings((prev) =>
            prev.map((item) => (item.id === updated.id ? updated : item))
          );
        }
      )
      .on(
        'postgres_changes',
        { event: 'DELETE', schema: 'public', table: 'listings' },
        (payload) => {
          const deletedId = String((payload.old as { id?: string })?.id || '');
          if (!deletedId) return;
          setListings((prev) => prev.filter((item) => item.id !== deletedId));
        }
      )
      .subscribe();

    return () => {
      active = false;
      supabase.removeChannel(channel);
    };
  }, []);

  const handleCompleteOnboarding = (session: UserSession) => {
    setUser(session);
    try {
      localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
    } catch {
      // Ignore
    }
    setScreen({ type: 'main', tab: 'market' });
  };

  const handleUpdateUser = (next: UserSession) => {
    setUser(next);
    try {
      localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore
    }
  };

  const handleSignOut = () => {
    try {
      localStorage.removeItem(SESSION_STORAGE_KEY);
    } catch {
      // Ignore
    }
    setUser(null);
    setScreen({ type: 'onboarding' });
  };

  const handleToggleLike = async (listing: Listing, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();

    const currentlyLiked = likedIds.has(listing.id);
    const delta = currentlyLiked ? -1 : 1;
    const nextLikes = Math.max(0, listing.likes_count + delta);

    setLikedIds((prev) => {
      const next = new Set(prev);
      if (currentlyLiked) next.delete(listing.id);
      else next.add(listing.id);
      try {
        localStorage.setItem(LIKES_STORAGE_KEY, JSON.stringify(Array.from(next)));
      } catch {
        // Ignore
      }
      return next;
    });

    setListings((prev) =>
      prev.map((item) =>
        item.id === listing.id ? { ...item, likes_count: nextLikes } : item
      )
    );

    if (!listing._isLocalSeed) {
      await supabase
        .from('listings')
        .update({ likes_count: nextLikes })
        .eq('id', listing.id);
    }
  };

  const handleOpenDetail = async (listingId: string) => {
    setScreen({ type: 'detail', listingId });
    const target = listings.find((l) => l.id === listingId);
    if (target) {
      const nextViews = target.views_count + 1;
      setListings((prev) =>
        prev.map((l) => (l.id === listingId ? { ...l, views_count: nextViews } : l))
      );
      if (!target._isLocalSeed) {
        await supabase
          .from('listings')
          .update({ views_count: nextViews })
          .eq('id', listingId);
      }
    }
  };

  const handleUpdateStatus = async (listingId: string, nextStatus: ListingStatus) => {
    const target = listings.find((l) => l.id === listingId);
    setListings((prev) =>
      prev.map((l) => (l.id === listingId ? { ...l, status: nextStatus } : l))
    );
    showToast(`거래 상태가 '${nextStatus}'으로 변경되었습니다.`);

    if (target && !target._isLocalSeed) {
      await supabase
        .from('listings')
        .update({ status: nextStatus })
        .eq('id', listingId);
    }
  };

  const handleCreateListing = async (
    payload: Omit<Listing, 'id' | 'created_at' | '_isLocalSeed'>
  ) => {
    try {
      const { data, error } = await supabase
        .from('listings')
        .insert(payload)
        .select()
        .single();

      if (!error && data) {
        const created = normalizeListing(data as Listing);
        setListings((prev) => {
          if (prev.some((i) => i.id === created.id)) return prev;
          return [created, ...prev];
        });
        showToast('물품이 인하공전 마켓에 실시간 등록되었습니다!');
      } else {
        const fallbackItem = normalizeListing({
          ...payload,
          id: `local-${Date.now()}`,
          created_at: new Date().toISOString(),
          _isLocalSeed: true,
        });
        setListings((prev) => [fallbackItem, ...prev]);
        showToast('물품이 마켓 피드 최상단에 등록되었습니다!');
      }
    } catch {
      const fallbackItem = normalizeListing({
        ...payload,
        id: `local-${Date.now()}`,
        created_at: new Date().toISOString(),
        _isLocalSeed: true,
      });
      setListings((prev) => [fallbackItem, ...prev]);
      showToast('물품이 마켓 피드 최상단에 등록되었습니다!');
    }

    setSelectedCategory('전체');
    setScreen({ type: 'main', tab: 'market' });
  };

  const activeUser = user || DEFAULT_USER_SESSION;

  const activeDetailListing = useMemo(() => {
    if (screen.type !== 'detail') return null;
    return listings.find((l) => l.id === screen.listingId) || listings[0] || null;
  }, [screen, listings]);

  const activeChatListing = useMemo(() => {
    if (screen.type !== 'chat') return null;
    return listings.find((l) => l.id === screen.listingId) || listings[0] || null;
  }, [screen, listings]);

  const handleSelectTab = (tab: MainTab) => {
    setScreen({ type: 'main', tab });
  };

  return (
    <div className="min-h-dvh bg-[#F6F7FB] text-slate-900">
      {toastMsg && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-50 rounded-full bg-slate-900 px-4 py-2 text-xs font-extrabold text-white shadow-xl whitespace-nowrap">
          {toastMsg}
        </div>
      )}

      {screen.type === 'onboarding' && (
        <OnboardingScreen onComplete={handleCompleteOnboarding} />
      )}

      {screen.type === 'main' && (
        <>
          {screen.tab === 'market' && (
            <HomeMarketScreen
              listings={listings}
              user={activeUser}
              likedIds={likedIds}
              selectedCategory={selectedCategory}
              onSelectCategory={setSelectedCategory}
              onToggleLike={handleToggleLike}
              onOpenDetail={handleOpenDetail}
              onOpenCreate={() => setScreen({ type: 'create' })}
              onOpenProfile={() => setScreen({ type: 'main', tab: 'profile' })}
              isLoading={isLoadingListings}
            />
          )}

          {screen.tab === 'category' && (
            <CategoryTabView
              listings={listings}
              onPickCategory={(cat) => {
                setSelectedCategory(cat);
                setScreen({ type: 'main', tab: 'market' });
              }}
              onOpenDetail={handleOpenDetail}
            />
          )}

          {screen.tab === 'talk' && <CampusTalkTabView user={activeUser} />}

          {screen.tab === 'messages' && (
            <MessagesInboxTabView
              listings={listings}
              onOpenChat={(listingId) => setScreen({ type: 'chat', listingId })}
            />
          )}

          {screen.tab === 'profile' && (
            <MyProfileScreen
              user={activeUser}
              listings={listings}
              onUpdateUser={handleUpdateUser}
              onOpenDetail={handleOpenDetail}
              onOpenCreate={() => setScreen({ type: 'create' })}
              onSignOut={handleSignOut}
            />
          )}

          <BottomNavBar activeTab={screen.tab} onSelectTab={handleSelectTab} />
        </>
      )}

      {screen.type === 'detail' && activeDetailListing && (
        <ProductDetailScreen
          listing={activeDetailListing}
          user={activeUser}
          isLiked={likedIds.has(activeDetailListing.id)}
          onBack={() => setScreen({ type: 'main', tab: 'market' })}
          onToggleLike={() => handleToggleLike(activeDetailListing)}
          onReserveDeposit={async () => {
            await handleUpdateStatus(activeDetailListing.id, '예약중');
          }}
          onOpenChat={() =>
            setScreen({ type: 'chat', listingId: activeDetailListing.id })
          }
          onOpenProfile={() => setScreen({ type: 'main', tab: 'profile' })}
        />
      )}

      {screen.type === 'create' && (
        <CreateListingScreen
          user={activeUser}
          onBack={() => setScreen({ type: 'main', tab: 'market' })}
          onCreateListing={handleCreateListing}
        />
      )}

      {screen.type === 'chat' && activeChatListing && (
        <ChatScreen
          listing={activeChatListing}
          user={activeUser}
          onBack={() => setScreen({ type: 'detail', listingId: activeChatListing.id })}
          onUpdateStatus={handleUpdateStatus}
          onOpenDetail={handleOpenDetail}
        />
      )}
    </div>
  );
}
