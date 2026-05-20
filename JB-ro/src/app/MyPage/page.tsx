'use client';

import axiosInstance from '@/utils/axiosInstance';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Bookmark,
  CalendarDays,
  Camera,
  ChevronRight,
  CirclePlus,
  Heart,
  HelpCircle,
  LogOut,
  MapPinned,
  MessageSquare,
  ShieldAlert,
  Star,
  User,
  type LucideIcon,
} from 'lucide-react';
import styles from './MyPage.module.css';

type MenuId = 'dashboard' | 'profile' | 'favorites' | 'planner' | 'reviews' | 'faq' | 'reports' | 'withdraw';
type Tone = 'green' | 'gold' | 'blue' | 'red';
type FavoriteTab = '관광지' | '숙소' | '식당' | '행사';
type FavoriteType = FavoriteTab;
type PlannerStatus = '공개' | '비공개';
type PlannerFilter = '전체' | PlannerStatus;
type PlannerYearFilter = '전체' | '2026' | '2025';

type ProfileImage = {
  name: string;
  url: string;
  file?: File;
};

type MyPageProfile = {
  id: number;
  email: string;
  nickname: string;
  profile?: string | null;
  createdAt?: string;
  status?: string;
};

type NicknameCheckResponse = {
  available: boolean;
  message: string;
};

type ProfileUpdateResponse = {
  success: boolean;
  message: string;
  profile?: MyPageProfile;
};

type MenuItem = {
  id: MenuId;
  label: string;
  icon: LucideIcon;
};

type FavoritePlace = {
  id: number;
  favoriteId?: number;
  contentId: number;
  title: string;
  tab: FavoriteTab;
  type: FavoriteType;
  region: string;
  firstImage?: string | null;
  addr1?: string | null;
  savedAt: string;
  memo: string;
};

type FavoriteApiItem = {
  favoriteId?: number;
  id?: number;
  contentId: number;
  contentTypeId?: number;
  categoryId?: number;
  categoryName?: string | null;
  tab?: string | null;
  type?: string | null;
  title: string;
  firstImage?: string | null;
  addr1?: string | null;
  region?: string | null;
  createdAt?: string | null;
  savedAt?: string | null;
};

type FavoritesResponse = {
  success?: boolean;
  list?: FavoriteApiItem[];
  favorites?: FavoriteApiItem[];
  data?: FavoriteApiItem[];
};

type Planner = {
  id: number;
  title: string;
  period: string;
  status: PlannerStatus;
  region: string;
  theme: string;
  updatedAt: string;
  desc: string;
  days: [string, ...string[]][];
};

type TravelCandidate = {
  name: string;
  source: 'AI 추천' | '찜 목록' | '검색';
  type: FavoriteType;
};

type Review = {
  id: number;
  reviewId?: number;
  contentId?: number;
  place: string;
  rating: number;
  body: string;
  image?: string | null;
  createdAt: string;
  active?: string;
};

type ReviewApiItem = {
  reviewId?: number;
  id?: number;
  contentId?: number;
  title?: string | null;
  place?: string | null;
  content?: string | null;
  body?: string | null;
  rating?: number | null;
  reviewImage?: string | null;
  image?: string | null;
  createdAt?: string | null;
  reviewActive?: string | null;
};

type ReviewsResponse = {
  success?: boolean;
  list?: ReviewApiItem[];
  reviews?: ReviewApiItem[];
  data?: ReviewApiItem[];
};

type Report = {
  id: number;
  reportId?: number;
  reviewId?: number;
  contentId?: number;
  target: string;
  reason: string;
  status: '접수' | '처리중' | '처리완료';
  category: '리뷰' | '댓글';
  createdAt: string;
};

type ReportApiItem = {
  reportId?: number;
  id?: number;
  reviewId?: number;
  contentId?: number;
  title?: string | null;
  target?: string | null;
  reportType?: string | null;
  type?: string | null;
  reason?: string | null;
  status?: string | null;
  reportStatus?: string | null;
  createdAt?: string | null;
};

type ReportsResponse = {
  success?: boolean;
  list?: ReportApiItem[];
  reports?: ReportApiItem[];
  data?: ReportApiItem[];
};

type ReportStatusFilter = '전체' | Report['status'];

type ColorTokenProps = {
  name: string;
  label: string;
  value: string;
};

type ReviewsProps = {
  compact?: boolean;
  onMoveMenu?: (menuId: MenuId) => void;
  reviews: Review[];
  reviewsLoading: boolean;
  reviewsError: string;
};

type ReportsProps = {
  reports: Report[];
  reportsLoading: boolean;
  reportsError: string;
};

type PlannerDetailModalProps = {
  planner: Planner;
  onClose: () => void;
  onComplete: () => void;
  variant?: 'detail' | 'create';
};

type PlannerScheduleModal =
  | { type: 'addPlace'; day: string }
  | null;

type TravelAddSource = '찜 목록' | '검색' | 'AI 추천';
type TravelKeywordFilter = '전체' | FavoriteTab;

type StatProps = {
  title: string;
  value: string;
  tone: Tone;
  onClick: () => void;
};

type NicknameCheckStatus = 'idle' | 'validating' | 'available' | 'duplicate' | 'invalid';
type ToastType = 'success' | 'error' | 'info';

type ToastState = {
  type: ToastType;
  message: string;
} | null;

type PlaceListProps = {
  places?: FavoritePlace[];
  emptyMessage?: string;
};

type PaginationProps = {
  currentPage: number;
  totalPages: number;
  onChange: (page: number) => void;
};

const menuItems: MenuItem[] = [
  { id: 'dashboard', label: '대시보드', icon: MapPinned },
  { id: 'profile', label: '회원정보 수정', icon: User },
  { id: 'favorites', label: '관심 목록', icon: Heart },
  { id: 'planner', label: '나의 여행 플래너', icon: CalendarDays },
  { id: 'reviews', label: '나의 리뷰', icon: MessageSquare },
  { id: 'faq', label: '자주 묻는 질문', icon: HelpCircle },
  { id: 'reports', label: '나의 신고내역', icon: ShieldAlert },
  { id: 'withdraw', label: '회원탈퇴', icon: LogOut },
];

const favoritePlaces: FavoritePlace[] = [];
const planners: Planner[] = [];
const travelCandidates: TravelCandidate[] = [];

const allowedProfileImageTypes = ['image/jpeg', 'image/png', 'image/webp'];
const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:8081/api';
const API_ORIGIN_URL = API_BASE_URL.replace(/\/api\/?$/, '').replace(/\/$/, '');

const resolveProfileImageSrc = (profileUrl?: string | null) => {
  if (!profileUrl) return '';
  if (profileUrl.startsWith('data:') || profileUrl.startsWith('blob:')) return profileUrl;
  if (/^https?:\/\//.test(profileUrl)) return profileUrl;

  try {
    return new URL(profileUrl, API_ORIGIN_URL).toString();
  } catch {
    return profileUrl;
  }
};

const withProfileCacheBuster = (profileUrl: string) => {
  if (!profileUrl || profileUrl.startsWith('data:') || profileUrl.startsWith('blob:')) return profileUrl;

  try {
    const imageUrl = new URL(profileUrl);

    if (imageUrl.pathname.includes('/uploads/profile') && !imageUrl.searchParams.has('v')) {
      imageUrl.searchParams.set('_t', String(Date.now()));
    }

    return imageUrl.toString();
  } catch {
    return profileUrl;
  }
};

const normalizeFavoriteTab = (item: FavoriteApiItem): FavoriteTab => {
  const value = item.tab ?? item.categoryName ?? '';

  if (value === '숙소') return '숙소';
  if (value === '식당' || value === '음식점') return '식당';
  if (value === '행사' || value === '축제') return '행사';

  if (item.contentTypeId === 32 || item.categoryId === 4) return '숙소';
  if (item.contentTypeId === 39 || item.categoryId === 2) return '식당';
  if (item.contentTypeId === 15 || item.categoryId === 3) return '행사';

  return '관광지';
};

const formatFavoriteDate = (value?: string | null) => {
  if (!value) return '-';

  const date = new Date(value);

  if (!Number.isNaN(date.getTime())) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}.${month}.${day}`;
  }

  return value.slice(0, 10).replaceAll('-', '.');
};

const normalizeFavoritePlace = (item: FavoriteApiItem): FavoritePlace => {
  const tab = normalizeFavoriteTab(item);

  return {
    id: item.favoriteId ?? item.id ?? item.contentId,
    favoriteId: item.favoriteId ?? item.id,
    contentId: item.contentId,
    title: item.title,
    tab,
    type: tab,
    region: item.region ?? item.addr1?.split(' ')[0] ?? '전북',
    firstImage: item.firstImage ?? null,
    addr1: item.addr1 ?? '',
    savedAt: formatFavoriteDate(item.savedAt ?? item.createdAt),
    memo: item.addr1 ?? '저장한 관심 장소입니다.',
  };
};

const normalizeReview = (item: ReviewApiItem): Review => ({
  id: item.reviewId ?? item.id ?? item.contentId ?? 0,
  reviewId: item.reviewId ?? item.id,
  contentId: item.contentId,
  place: item.title ?? item.place ?? '장소 정보 없음',
  rating: item.rating ?? 0,
  body: item.content ?? item.body ?? '',
  image: item.reviewImage ?? item.image ?? null,
  createdAt: formatFavoriteDate(item.createdAt),
  active: item.reviewActive ?? undefined,
});

const normalizeReportStatus = (status?: string | null): Report['status'] => {
  if (status === '처리완료' || status === '완료' || status === 'DONE') return '처리완료';
  if (status === '처리중' || status === '진행중' || status === 'PROCESSING') return '처리중';

  return '접수';
};

const normalizeReportCategory = (category?: string | null): Report['category'] => {
  if (category === '댓글' || category === 'COMMENT') return '댓글';

  return '리뷰';
};

const normalizeReport = (item: ReportApiItem): Report => ({
  id: item.reportId ?? item.id ?? item.reviewId ?? 0,
  reportId: item.reportId ?? item.id,
  reviewId: item.reviewId,
  contentId: item.contentId,
  target: item.title ?? item.target ?? '신고 대상 정보 없음',
  reason: item.reason ?? '신고 사유가 없습니다.',
  status: normalizeReportStatus(item.reportStatus ?? item.status),
  category: normalizeReportCategory(item.reportType ?? item.type),
  createdAt: formatFavoriteDate(item.createdAt),
});

const getFavoriteImageSrc = (place: FavoritePlace) => {
  if (place.firstImage?.trim()) return place.firstImage;

  if (place.tab === '식당') return '/travel/no-image-food.png';
  if (place.tab === '행사') return '/travel/no-image-festival.png';
  if (place.tab === '숙소') return '/travel/no-image-hotel.png';

  return '/travel/no-image-attraction.png';
};

type DashboardProps = {
  onMoveMenu: (menuId: MenuId) => void;
  favorites: FavoritePlace[];
  favoritesLoading: boolean;
  reviews: Review[];
  reviewsLoading: boolean;
  reports: Report[];
  reportsLoading: boolean;
};

type FavoritesProps = {
  favorites: FavoritePlace[];
  favoritesLoading: boolean;
  favoritesError: string;
};

type ProfileCardProps = {
  profile: MyPageProfile | null;
  profileImageUrl?: string;
};

type ProfileEditProps = {
  profile: MyPageProfile | null;
  onProfileChange: (profile: MyPageProfile) => void;
  profileImage: ProfileImage | null;
  onProfileImageChange: (image: ProfileImage | null) => void;
};

export default function MyPage() {
  const [activeMenu, setActiveMenu] = useState<MenuId>('dashboard');
  const [profile, setProfile] = useState<MyPageProfile | null>(null);
  const [profileImage, setProfileImage] = useState<ProfileImage | null>(null);
  const [favorites, setFavorites] = useState<FavoritePlace[]>([]);
  const [favoritesLoading, setFavoritesLoading] = useState(false);
  const [favoritesError, setFavoritesError] = useState('');
  const [reviews, setReviews] = useState<Review[]>([]);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const [reviewsError, setReviewsError] = useState('');
  const [reports, setReports] = useState<Report[]>([]);
  const [reportsLoading, setReportsLoading] = useState(false);
  const [reportsError, setReportsError] = useState('');

  const applyProfile = useCallback((nextProfile: MyPageProfile) => {
    setProfile((prevProfile) => ({
      ...nextProfile,
      profile: typeof nextProfile.profile === 'undefined' ? prevProfile?.profile : nextProfile.profile,
    }));

    setProfileImage((prevImage) => {
      if (typeof nextProfile.profile === 'undefined') return prevImage;
      if (nextProfile.profile === null) return null;
      if (!nextProfile.profile) return prevImage;

      return {
        name: '현재 프로필 이미지',
        url: withProfileCacheBuster(resolveProfileImageSrc(nextProfile.profile)),
      };
    });
  }, []);

  const loadFavorites = useCallback(async () => {
    try {
      setFavoritesLoading(true);
      setFavoritesError('');

      const response = await axiosInstance.get<FavoritesResponse | FavoriteApiItem[]>('/mypage/favorites');
      const responseData = response.data;
      const list = Array.isArray(responseData)
        ? responseData
        : responseData.list ?? responseData.favorites ?? responseData.data ?? [];

      setFavorites(list.map(normalizeFavoritePlace));
    } catch (error) {
      console.error('마이페이지 관심 목록 조회 실패', error);
      setFavorites([]);
      setFavoritesError('관심 목록을 불러오지 못했습니다.');
    } finally {
      setFavoritesLoading(false);
    }
  }, []);

  const loadReviews = useCallback(async () => {
    try {
      setReviewsLoading(true);
      setReviewsError('');

      const response = await axiosInstance.get<ReviewsResponse | ReviewApiItem[]>('/mypage/reviews');
      const responseData = response.data;
      const list = Array.isArray(responseData)
        ? responseData
        : responseData.list ?? responseData.reviews ?? responseData.data ?? [];

      setReviews(list.map(normalizeReview));
    } catch (error) {
      console.error('마이페이지 리뷰 조회 실패', error);
      setReviews([]);
      setReviewsError('리뷰 목록을 불러오지 못했습니다.');
    } finally {
      setReviewsLoading(false);
    }
  }, []);

  const loadReports = useCallback(async () => {
    try {
      setReportsLoading(true);
      setReportsError('');

      const response = await axiosInstance.get<ReportsResponse | ReportApiItem[]>('/mypage/reports');
      const responseData = response.data;
      const list = Array.isArray(responseData)
        ? responseData
        : responseData.list ?? responseData.reports ?? responseData.data ?? [];

      setReports(list.map(normalizeReport));
    } catch (error) {
      console.error('마이페이지 신고내역 조회 실패', error);
      setReports([]);
      setReportsError('신고내역을 불러오지 못했습니다.');
    } finally {
      setReportsLoading(false);
    }
  }, []);

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const response = await axiosInstance.get<MyPageProfile>('/mypage/profile');
        applyProfile(response.data);
      } catch (error) {
        console.error('마이페이지 프로필 조회 실패', error);
      }
    };

    loadProfile();
    loadFavorites();
    loadReviews();
    loadReports();
  }, [applyProfile, loadFavorites, loadReviews, loadReports]);

  const moveMenu = useCallback((menuId: MenuId) => {
    setActiveMenu(menuId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const currentTitle = useMemo(
    () => menuItems.find((item) => item.id === activeMenu)?.label ?? '마이페이지',
    [activeMenu],
  );

  return (
    <main className={styles.page}>

      <div className={styles.layout}>
        <aside className={styles.sidebar}>
          <ProfileCard profile={profile} profileImageUrl={profileImage?.url} />

          <nav className={styles.navMenu} aria-label="마이페이지 메뉴">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeMenu === item.id;

              return (
                <button
                  key={item.id}
                  type="button"
                  className={`${styles.navItem} ${isActive ? styles.active : ''}`}
                  onClick={() => moveMenu(item.id)}
                >
                  <Icon size={19} />
                  <span>{item.label}</span>
                  <ChevronRight size={16} className={styles.chevron} />
                </button>
              );
            })}
          </nav>
        </aside>

        <section className={styles.content}>
          <div className={styles.contentHeader}>
            <div>
              <h1>{currentTitle}</h1>
            </div>
          </div>

          {activeMenu === 'dashboard' && (
            <Dashboard
              onMoveMenu={moveMenu}
              favorites={favorites}
              favoritesLoading={favoritesLoading}
              reviews={reviews}
              reviewsLoading={reviewsLoading}
              reports={reports}
              reportsLoading={reportsLoading}
            />
          )}
          {activeMenu === 'profile' && (
            <ProfileEdit
              profile={profile}
              onProfileChange={applyProfile}
              profileImage={profileImage}
              onProfileImageChange={setProfileImage}
            />
          )}
          {activeMenu === 'favorites' && (
            <Favorites
              favorites={favorites}
              favoritesLoading={favoritesLoading}
              favoritesError={favoritesError}
            />
          )}
          {activeMenu === 'planner' && <Planner />}
          {activeMenu === 'reviews' && (
            <Reviews
              reviews={reviews}
              reviewsLoading={reviewsLoading}
              reviewsError={reviewsError}
            />
          )}
          {activeMenu === 'faq' && <FAQ />}
          {activeMenu === 'reports' && (
            <Reports
              reports={reports}
              reportsLoading={reportsLoading}
              reportsError={reportsError}
            />
          )}
          {activeMenu === 'withdraw' && <Withdraw />}
        </section>
      </div>
    </main>
  );
}

function ColorToken({ name, label, value }: ColorTokenProps) {
  return (
    <div className={styles.colorToken}>
      <span className={styles.swatch} style={{ backgroundColor: value }} />
      <span>
        <strong>{name}</strong>
        <small>
          {label} · {value}
        </small>
      </span>
    </div>
  );
}

function ProfileCard({ profile, profileImageUrl }: ProfileCardProps) {
  const imageUrl = profileImageUrl ?? (profile?.profile ? withProfileCacheBuster(resolveProfileImageSrc(profile.profile)) : undefined);

  return (
    <div className={styles.profileCard}>
      <div className={styles.avatarWrap}>
        <div className={styles.avatar}>
          {imageUrl ? (
            <img key={imageUrl} src={imageUrl} alt="프로필 이미지" className={styles.avatarImage} />
          ) : (
            '이미지'
          )}
        </div>
      </div>
      <strong>{profile?.nickname ?? '회원'} 님</strong>
      <span>{profile?.email ?? '프로필 정보를 불러오는 중'}</span>
    </div>
  );
}

function Dashboard({ onMoveMenu, favorites, favoritesLoading, reviews, reviewsLoading, reports, reportsLoading }: DashboardProps) {
  const pendingReportCount = reports.filter((report) => report.status !== '처리완료').length;

  return (
    <div className={styles.stack}>
      <div className={styles.statsGrid}>
        <Stat title="관심 목록 수" value={favoritesLoading ? '-' : String(favorites.length)} tone="green" onClick={() => onMoveMenu('favorites')} />
        <Stat title="작성 리뷰" value={reviewsLoading ? '-' : String(reviews.length)} tone="blue" onClick={() => onMoveMenu('reviews')} />
        <Stat title="나의 여행 플래너" value={String(planners.length)} tone="gold" onClick={() => onMoveMenu('planner')} />
        <Stat title="처리 대기 신고" value={reportsLoading ? '-' : String(pendingReportCount)} tone="red" onClick={() => onMoveMenu('reports')} />
      </div>

            <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <h2>최근 관심 목록</h2>
          <button type="button" onClick={() => onMoveMenu('favorites')}>전체보기</button>
        </div>
        <PlaceList
          places={favorites.slice(0, 3)}
          emptyMessage={favoritesLoading ? '관심 목록을 불러오는 중입니다.' : '최근 관심 목록이 없습니다.'}
        />
      </section>

      <Reviews
        compact
        onMoveMenu={onMoveMenu}
        reviews={reviews}
        reviewsLoading={reviewsLoading}
        reviewsError=""
      />
    </div>
  );
}

function ProfileEdit({ profile, onProfileChange, profileImage, onProfileImageChange }: ProfileEditProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [nickname, setNickname] = useState(profile?.nickname ?? '');
  const [checkStatus, setCheckStatus] = useState<NicknameCheckStatus>('idle');
  const [checkMessage, setCheckMessage] = useState('닉네임은 한글, 영문, 숫자 2~12자만 사용할 수 있습니다.');
  const [profileImageMessage, setProfileImageMessage] = useState('jpg, png, webp 이미지만 업로드할 수 있습니다.');
  const [toast, setToast] = useState<ToastState>(null);

  useEffect(() => {
    if (!profile) return;

    setNickname(profile.nickname);
    setCheckStatus('idle');
    setCheckMessage('닉네임은 한글, 영문, 숫자 2~12자만 사용할 수 있습니다.');
  }, [profile]);

  const validateNickname = (value: string) => {
    const trimmed = value.trim();

    if (!trimmed) return '닉네임을 입력해주세요.';
    if (trimmed.length < 2) return '닉네임은 2자 이상 입력해주세요.';
    if (trimmed.length > 12) return '닉네임은 12자 이하로 입력해주세요.';
    if (!/^[가-힣a-zA-Z0-9]+$/.test(trimmed)) return '한글, 영문, 숫자만 사용할 수 있습니다.';

    return '';
  };

  const handleNicknameChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value;
    const validationMessage = validateNickname(value);

    setNickname(value);
    setCheckStatus(validationMessage ? 'invalid' : 'idle');
    setCheckMessage(validationMessage || '중복확인을 진행해주세요.');
  };

  const handleNicknameCheck = async () => {
    const validationMessage = validateNickname(nickname);

    if (validationMessage) {
      setCheckStatus('invalid');
      setCheckMessage(validationMessage);
      return;
    }

    setCheckStatus('validating');

    try {
      const response = await axiosInstance.get<NicknameCheckResponse>(
        '/mypage/profile/nickname-check',
        { params: { nickname: nickname.trim() } },
      );

      if (!response.data.available) {
        setCheckStatus('duplicate');
        setCheckMessage(response.data.message);
        return;
      }

      setCheckStatus('available');
      setCheckMessage(response.data.message);
    } catch (error) {
      console.error('닉네임 중복확인 실패', error);
      setCheckStatus('invalid');
      setCheckMessage('닉네임 중복확인 중 오류가 발생했습니다.');
    }
  };

  const handleProfileImageSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!allowedProfileImageTypes.includes(file.type)) {
      onProfileImageChange(null);
      setProfileImageMessage('프로필 이미지는 jpg, png, webp 형식만 선택할 수 있습니다.');
      event.target.value = '';
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      if (typeof reader.result !== 'string') return;

      onProfileImageChange({
        name: file.name,
        url: reader.result,
        file,
      });
      setProfileImageMessage('선택한 이미지는 프로필 영역 크기에 맞춰 자동으로 표시됩니다.');
    };

    reader.readAsDataURL(file);
    event.target.value = '';
  };

  const showToast = (nextToast: Exclude<ToastState, null>) => {
    setToast(nextToast);

    window.setTimeout(() => {
      setToast(null);
    }, 2400);
  };

  const handleProfileSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const originalNickname = profile?.nickname.trim() ?? '';
    const nextNickname = nickname.trim();
    const isNicknameChanged = nextNickname !== originalNickname;
    const isProfileImageChanged = Boolean(profileImage?.file);

    if (!isNicknameChanged && !isProfileImageChanged) {
      showToast({
        type: 'info',
        message: '변경사항이 없습니다.',
      });
      return;
    }

    if (isNicknameChanged) {
      const validationMessage = validateNickname(nextNickname);

      if (validationMessage) {
        setCheckStatus('invalid');
        setCheckMessage(validationMessage);
        showToast({
          type: 'error',
          message: `수정실패: ${validationMessage}`,
        });
        return;
      }
    }

    if (isNicknameChanged && checkStatus !== 'available') {
      showToast({
        type: 'error',
        message: '수정실패: 닉네임을 변경하려면 중복확인을 먼저 완료해주세요.',
      });
      return;
    }

    try {
      if (isNicknameChanged) {
        const response = await axiosInstance.put<ProfileUpdateResponse>('/mypage/profile', {
          nickname: nextNickname,
        });

        if (!response.data.success) {
          showToast({
            type: 'error',
            message: `수정실패: ${response.data.message}`,
          });
          return;
        }

        if (!response.data.profile) {
          showToast({
            type: 'error',
            message: '수정실패: 서버 응답에 프로필 정보가 없습니다.',
          });
          return;
        }

        onProfileChange(response.data.profile);
      }

      if (isProfileImageChanged && profileImage?.file) {
        const formData = new FormData();
        formData.append('profileImage', profileImage.file);

        const imageResponse = await axiosInstance.post<ProfileUpdateResponse>(
          '/mypage/profile/image',
          formData,
          {
            headers: {
              'Content-Type': 'multipart/form-data',
            },
          },
        );

        if (!imageResponse.data.success) {
          showToast({
            type: 'error',
            message: `이미지 수정실패: ${imageResponse.data.message}`,
          });
          return;
        }

        if (!imageResponse.data.profile) {
          showToast({
            type: 'error',
            message: '이미지 수정실패: 서버 응답에 프로필 정보가 없습니다.',
          });
          return;
        }

        onProfileChange(imageResponse.data.profile);
      }

      setCheckStatus('idle');
      setCheckMessage('닉네임은 한글, 영문, 숫자 2~12자만 사용할 수 있습니다.');
      showToast({
        type: 'success',
        message: isNicknameChanged && isProfileImageChanged
          ? '수정완료: 닉네임과 프로필 이미지가 모두 변경되었습니다.'
          : isNicknameChanged
            ? '수정완료: 닉네임이 변경되었습니다.'
            : '수정완료: 프로필 이미지가 변경되었습니다.',
      });
    } catch (error) {
      console.error('회원정보 수정 실패', error);
      showToast({
        type: 'error',
        message: '수정실패: 서버 요청 중 오류가 발생했습니다.',
      });
    }
  };

  const isCheckDisabled = checkStatus === 'invalid' || checkStatus === 'validating';

  return (
    <form className={styles.form} onSubmit={handleProfileSubmit}>
      {toast && (
        <div className={`${styles.toast} ${styles[`toast${toast.type}`]}`} role="status" aria-live="polite">
          {toast.message}
        </div>
      )}

      <label className={styles.field}>
        <span>닉네임</span>
        <div className={styles.inputRow}>
          <input
            type="text"
            value={nickname}
            maxLength={12}
            onChange={handleNicknameChange}
            aria-describedby="nickname-message"
          />
          <button
            type="button"
            className={styles.secondaryButton}
            onClick={handleNicknameCheck}
            disabled={isCheckDisabled}
          >
            {checkStatus === 'validating' ? '확인 중' : '중복확인'}
          </button>
        </div>
        <small
          id="nickname-message"
          className={`${styles.validationMessage} ${styles[`validation${checkStatus}`]}`}
        >
          {checkMessage}
        </small>
      </label>

      <label className={styles.field}>
        <span>프로필 이미지</span>
        {profileImage && (
          <div className={styles.profilePreview} aria-label="선택한 프로필 이미지 미리보기">
            <img key={profileImage.url} src={profileImage.url} alt="선택한 프로필 이미지" />
          </div>
        )}
        <div className={styles.inputRow}>
          <input type="text" readOnly value={profileImage?.name ?? ''} placeholder="선택된 파일 없음" />
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className={styles.hiddenFileInput}
            onChange={handleProfileImageSelect}
          />
          <button
            type="button"
            className={styles.secondaryButton}
            onClick={() => fileInputRef.current?.click()}
          >
            첨부파일
          </button>
        </div>
        <small>{profileImageMessage}</small>
      </label>

      <div className={styles.actions}>
        <button type="submit" className={styles.primaryButton}>수정완료</button>
      </div>
    </form>
  );
}

function Favorites({ favorites, favoritesLoading, favoritesError }: FavoritesProps) {
  const [activeTab, setActiveTab] = useState<FavoriteTab>('관광지');
  const [currentPage, setCurrentPage] = useState(1);
  const tabs: FavoriteTab[] = ['관광지', '숙소', '식당', '행사'];
  const pageSize = 4;
  const filteredPlaces = favorites.filter((place) => place.tab === activeTab);
  const totalPages = Math.max(1, Math.ceil(filteredPlaces.length / pageSize));
  const pagedPlaces = filteredPlaces.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const handleTabChange = (tab: FavoriteTab) => {
    setActiveTab(tab);
    setCurrentPage(1);
  };

  return (
    <section className={styles.panel}>
      <div className={styles.tabHeader}>
        {tabs.map((tab) => (
          <button
            key={tab}
            type="button"
            className={activeTab === tab ? styles.activeTab : ''}
            onClick={() => handleTabChange(tab)}
          >
            {tab}
          </button>
        ))}
      </div>
      {favoritesError ? (
        <div className={styles.emptyMiniState}>
          <strong>{favoritesError}</strong>
          <span>백엔드 관심 목록 API와 로그인 토큰 상태를 확인해주세요.</span>
        </div>
      ) : (
        <>
          <PlaceList
            places={pagedPlaces}
            emptyMessage={favoritesLoading ? '관심 목록을 불러오는 중입니다.' : `${activeTab} 관심 목록이 없습니다.`}
          />
          <Pagination currentPage={currentPage} totalPages={totalPages} onChange={setCurrentPage} />
        </>
      )}
    </section>
  );
}

function PlaceList({ places = [], emptyMessage = '표시할 관심 목록이 없습니다.' }: PlaceListProps) {
  if (places.length === 0) {
    return (
      <div className={styles.emptyMiniState}>
        <strong>{emptyMessage}</strong>
        <span>관심 목록 API 연동 후 저장한 장소가 표시됩니다.</span>
      </div>
    );
  }

  return (
    <div className={styles.placeList}>
      {places.map((place) => (
        <article key={place.id} className={styles.placeItem}>
          <div className={styles.thumbnail}>
            <img
              src={getFavoriteImageSrc(place)}
              alt={`${place.title} 이미지`}
              onError={(event) => {
                event.currentTarget.src = '/travel/no-image-attraction.png';
              }}
            />
          </div>
          <div>
            <h3>{place.title}</h3>
            <p>
              {place.region} · 관심 등록 {place.savedAt}
            </p>
            <small>{place.memo || place.addr1}</small>
          </div>
          <span className={`${styles.typeBadge} ${styles[`type${place.type}`]}`}>{place.type}</span>
        </article>
      ))}
    </div>
  );
}

function Reviews({ compact = false, onMoveMenu, reviews, reviewsLoading, reviewsError }: ReviewsProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const [expandedReviewIds, setExpandedReviewIds] = useState<number[]>([]);
  const pageSize = 5;
  const totalPages = Math.max(1, Math.ceil(reviews.length / pageSize));
  const pagedReviews = reviews.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const visibleReviews = compact ? reviews.slice(0, 3) : pagedReviews;

  useEffect(() => {
    setCurrentPage(1);
    setExpandedReviewIds([]);
  }, [reviews]);

  const toggleReviewBody = (reviewId: number) => {
    setExpandedReviewIds((prevIds) => (
      prevIds.includes(reviewId)
        ? prevIds.filter((id) => id !== reviewId)
        : [...prevIds, reviewId]
    ));
  };

  return (
    <section className={styles.panel}>
      <div className={styles.panelHeader}>
        <h2>{compact ? '최근 작성 리뷰' : '나의 리뷰'}</h2>
        {compact && (
          <button type="button" onClick={() => onMoveMenu?.('reviews')}>
            전체보기
          </button>
        )}
      </div>
      <div className={styles.reviewList}>
        {reviewsError ? (
          <div className={styles.emptyMiniState}>
            <strong>{reviewsError}</strong>
            <span>백엔드 리뷰 API와 로그인 토큰 상태를 확인해주세요.</span>
          </div>
        ) : visibleReviews.length > 0 ? (
          visibleReviews.map((review) => (
            <article key={`${review.id}-${review.createdAt}`} className={styles.reviewItem}>
              <div className={`${styles.reviewContent} ${review.image ? '' : styles.reviewContentNoImage}`}>
                {review.image && (
                  <img
                    src={resolveProfileImageSrc(review.image)}
                    alt={`${review.place} 리뷰 이미지`}
                    className={styles.reviewImage}
                  />
                )}

                <div className={styles.reviewBody}>
                  {review.rating > 0 && (
                    <div className={styles.stars}>
                      {Array.from({ length: review.rating }).map((_, index) => (
                        <Star key={index} size={15} fill="currentColor" />
                      ))}
                    </div>
                  )}
                  <div className={styles.reviewMetaRow}>
                    <h3>{review.place}</h3>
                    <span>{review.createdAt}</span>
                  </div>
                  <p className={compact ? styles.compactReviewText : !expandedReviewIds.includes(review.id) ? styles.collapsedReviewText : ''}>
                    {review.body || '작성한 리뷰 내용이 없습니다.'}
                  </p>
                  <div className={styles.reviewActions}>
                    {!compact && review.body.length > 120 && (
                      <button
                        type="button"
                        className={styles.textButton}
                        onClick={() => toggleReviewBody(review.id)}
                      >
                        {expandedReviewIds.includes(review.id) ? '접기' : '더보기'}
                      </button>
                    )}

                    {!compact && review.contentId && (
                      <button
                        type="button"
                        className={styles.reviewDetailButton}
                        onClick={() => {
                          window.location.href = `/travel/${review.contentId}`;
                        }}
                      >
                        상세 페이지로 이동
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </article>
          ))
        ) : (
          <div className={styles.emptyMiniState}>
            <strong>{reviewsLoading ? '리뷰 목록을 불러오는 중입니다.' : compact ? '최근 작성 리뷰가 없습니다.' : '작성한 리뷰가 없습니다.'}</strong>
            <span>{reviewsLoading ? '잠시만 기다려주세요.' : '리뷰를 작성하면 이곳에 표시됩니다.'}</span>
          </div>
        )}
      </div>
      {!compact && !reviewsError && reviews.length > pageSize && (
        <Pagination currentPage={currentPage} totalPages={totalPages} onChange={setCurrentPage} />
      )}
    </section>
  );
}

function Planner() {
  const [selectedPlanner, setSelectedPlanner] = useState<Planner | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [filter, setFilter] = useState<PlannerFilter>('전체');
  const [yearFilter, setYearFilter] = useState<PlannerYearFilter>('전체');
  const [keyword, setKeyword] = useState('');
  const [toast, setToast] = useState<ToastState>(null);
  const plannerFilters: PlannerFilter[] = ['전체', '공개', '비공개'];
  const filteredPlanners = planners.filter((planner) => {
    const matchesFilter = filter === '전체' || planner.status === filter;
    const matchesYear = yearFilter === '전체' || planner.period.startsWith(yearFilter);
    const searchText = `${planner.title} ${planner.region} ${planner.theme} ${planner.desc}`.toLowerCase();

    return matchesFilter && matchesYear && searchText.includes(keyword.trim().toLowerCase());
  });
  const totalPlaces = planners.reduce((sum, planner) => (
    sum + planner.days.reduce((daySum, [, ...places]) => daySum + places.length, 0)
  ), 0);
  const emptyPlanner: Planner = {
    id: 0,
    title: '',
    period: '날짜를 선택해주세요',
    status: '비공개',
    region: '지역 미선택',
    theme: '테마 미선택',
    updatedAt: '',
    desc: '',
    days: [['DAY 1']],
  };
  const handlePlannerComplete = () => {
    setSelectedPlanner(null);
    setToast({
      type: 'success',
      message: '수정완료: 플래너 정보가 정상적으로 반영되었습니다.',
    });

    window.setTimeout(() => {
      setToast(null);
    }, 2400);
  };
  const handlePlannerCreateComplete = () => {
    setShowAddModal(false);
    setToast({
      type: 'success',
      message: '작성완료: 새 플래너가 정상적으로 생성되었습니다.',
    });

    window.setTimeout(() => {
      setToast(null);
    }, 2400);
  };

  return (
    <div className={styles.stack}>
      <section className={styles.panel}>
        {toast && (
          <div className={`${styles.toast} ${styles[`toast${toast.type}`]}`} role="status" aria-live="polite">
            {toast.message}
          </div>
        )}

        <div className={styles.panelHeader}>
          <h2>나의 여행 플래너</h2>
          <button type="button" onClick={() => setShowAddModal(true)}>
            플래너 추가
          </button>
        </div>

        <div className={styles.plannerSummaryGrid}>
          <div>
            <strong>{planners.length}</strong>
            <span>전체 플래너</span>
          </div>
          <div>
            <strong>{planners.filter((planner) => planner.status === '공개').length}</strong>
            <span>공개 플래너</span>
          </div>
          <div>
            <strong>{totalPlaces}</strong>
            <span>저장된 장소</span>
          </div>
        </div>

        <div className={styles.plannerToolbar}>
          <div className={styles.segmentedControl} aria-label="플래너 공개 상태 필터">
            {plannerFilters.map((item) => (
              <button
                key={item}
                type="button"
                className={filter === item ? styles.activeSegment : ''}
                onClick={() => setFilter(item)}
              >
                {item}
              </button>
            ))}
          </div>
          <input
            type="search"
            value={keyword}
            onChange={(event) => setKeyword(event.target.value)}
            placeholder="지역, 테마, 플래너명 검색"
            aria-label="플래너 검색"
          />
        </div>

        <div className={styles.plannerLayout}>
          <div className={styles.plannerList}>
            <div className={styles.yearFilter}>
              {(['전체', '2026', '2025'] as PlannerYearFilter[]).map((year) => (
                <button
                  key={year}
                  type="button"
                  className={yearFilter === year ? styles.activeTab : ''}
                  onClick={() => setYearFilter(year)}
                >
                  {year}
                </button>
              ))}
            </div>

            {filteredPlanners.map((planner) => {
              const placeCount = planner.days.reduce((sum, [, ...places]) => sum + places.length, 0);

              return (
              <button
                key={planner.id}
                type="button"
                className={styles.plannerCard}
                onClick={() => setSelectedPlanner(planner)}
              >
                <div className={styles.plannerCardHeader}>
                  <span>{planner.status}</span>
                  <small>{planner.period}</small>
                </div>
                <div className={styles.plannerTagRow}>
                  <em>{planner.region}</em>
                  <em>{planner.theme}</em>
                </div>
                <strong>{planner.title}</strong>
                <p>{planner.desc}</p>
                <div className={styles.plannerMeta}>
                  <span>{planner.days.length}일 일정</span>
                  <span>{placeCount}개 장소</span>
                </div>
                <div className={styles.plannerFooter}>
                  <small>최근 수정 {planner.updatedAt}</small>
                  <em>상세보기</em>
                </div>
              </button>
              );
            })}

            {filteredPlanners.length === 0 && (
              <div className={styles.emptyPanel}>
                <h2>등록된 플래너가 없습니다.</h2>
                <p>플래너 API 연동 후 사용자의 여행 플래너가 표시됩니다.</p>
              </div>
            )}
          </div>
        </div>
      </section>

      {selectedPlanner && (
        <PlannerDetailModal
          planner={selectedPlanner}
          onClose={() => setSelectedPlanner(null)}
          onComplete={handlePlannerComplete}
        />
      )}
      {showAddModal && (
        <PlannerDetailModal
          planner={emptyPlanner}
          onClose={() => setShowAddModal(false)}
          onComplete={handlePlannerCreateComplete}
          variant="create"
        />
      )}
    </div>
  );
}

function PlannerDetailModal({ planner, onClose, onComplete, variant = 'detail' }: PlannerDetailModalProps) {
  const isCreateMode = variant === 'create';
  const [isEditMode, setIsEditMode] = useState(isCreateMode);
  const [editDays, setEditDays] = useState<Planner['days']>(planner.days);
  const [editPeriod, setEditPeriod] = useState(planner.period);
  const [scheduleModal, setScheduleModal] = useState<PlannerScheduleModal>(null);
  const [travelAddSource, setTravelAddSource] = useState<TravelAddSource>('찜 목록');
  const [travelKeywordFilter, setTravelKeywordFilter] = useState<TravelKeywordFilter>('전체');
  const [travelSearchKeyword, setTravelSearchKeyword] = useState('');

  const addDay = () => {
    const nextDay = `DAY ${editDays.length + 1}`;
    setEditDays([...editDays, [nextDay]]);
  };

  const deleteDay = (day: string) => {
    const lastDay = editDays[editDays.length - 1]?.[0];

    if (day !== lastDay || editDays.length <= 1) return;

    setEditDays(editDays.filter(([targetDay]) => targetDay !== day));
  };

  const addPlace = (day: string, place: string) => {
    setEditDays(editDays.map(([targetDay, ...places]) => (
      targetDay === day ? [targetDay, ...places, place] : [targetDay, ...places]
    )));
    setScheduleModal(null);
  };

  const deletePlace = (day: string, place: string) => {
    setEditDays(editDays.map(([targetDay, ...places]) => {
      if (targetDay !== day) return [targetDay, ...places];

      const nextPlaces = places.filter((targetPlace) => targetPlace !== place);
      return [targetDay, ...nextPlaces];
    }));
    setScheduleModal(null);
  };

  const addPlaceCandidates = [
    ...favoritePlaces
      .slice(0, 16)
      .map((place) => ({ name: place.title, source: '찜 목록' as const, tab: place.tab, type: place.type, region: place.region })),
    ...travelCandidates.map((item) => ({ ...item, tab: '관광지' as const, region: '전북 추천' })),
  ];
  const filteredAddPlaceCandidates = addPlaceCandidates.filter((item) => {
    const matchesSource = item.source === travelAddSource;
    const matchesKeyword = travelKeywordFilter === '전체' || item.tab === travelKeywordFilter;
    const searchText = `${item.name} ${item.region} ${item.type}`.toLowerCase();

    return matchesSource && matchesKeyword && searchText.includes(travelSearchKeyword.trim().toLowerCase());
  });

  return (
    <div className={styles.modalOverlay}>
      <section className={`${styles.modal} ${styles.plannerModal}`}>
        <div className={styles.plannerModalHeader}>
          <h2>{isCreateMode ? '플래너 작성' : isEditMode ? '플래너 수정' : '플래너 상세보기'}</h2>
          <div className={styles.modalTopActions}>
            <label className={styles.visibilityToggle}>
              <span>플래너 공개</span>
              <input type="checkbox" defaultChecked={planner.status === '공개'} />
              <em aria-hidden="true" />
            </label>
            <button type="button" onClick={onClose}>닫기</button>
          </div>
        </div>

        <div className={styles.detailHero}>
          <div>
            <p>{isCreateMode ? '새 플래너' : `${planner.status} 플래너`}</p>
            {isEditMode ? (
              <div className={styles.plannerEditHero}>
                <label>
                  <span>플래너명</span>
                  <input type="text" defaultValue={planner.title} />
                </label>
                <label>
                  <span>여행 기간</span>
                  <input
                    type="text"
                    value={editPeriod}
                    onChange={(event) => setEditPeriod(event.target.value)}
                    placeholder="예: 2026.05.20 - 2026.05.21"
                  />
                </label>
              </div>
            ) : (
              <>
                <h3>{planner.title}</h3>
                <span>{editPeriod}</span>
              </>
            )}
            <div className={styles.plannerTagRow}>
              <em>{planner.region}</em>
              <em>{planner.theme}</em>
              <em>최근 수정 {planner.updatedAt}</em>
            </div>
          </div>
        </div>

        <div className={styles.plannerDescBox}>
          <strong>플래너 설명</strong>
          {isEditMode ? (
            <textarea defaultValue={planner.desc} aria-label="플래너 설명 수정" />
          ) : (
            <p>{planner.desc}</p>
          )}
        </div>

        <div className={styles.plannerSummaryGrid}>
          <div>
            <strong>{editDays.length}</strong>
            <span>일정 일수</span>
          </div>
          <div>
            <strong>{editDays.reduce((sum, [, ...places]) => sum + places.length, 0)}</strong>
            <span>등록 장소</span>
          </div>
          <div>
            <strong>{planner.status}</strong>
            <span>공개 상태</span>
          </div>
        </div>

        <div className={styles.dayList}>
          {editDays.map(([day, ...places], dayIndex) => {
            const canDeleteDay = isEditMode && editDays.length > 1 && dayIndex === editDays.length - 1;

            return (
            <article key={day} className={styles.dayCard}>
              <div className={styles.dayCardHeader}>
                <strong>{day}</strong>
                {isEditMode && (
                  <div className={styles.dayCardActions}>
                    {canDeleteDay && (
                      <button type="button" onClick={() => deleteDay(day)}>
                        DAY 삭제
                      </button>
                    )}
                    {dayIndex === editDays.length - 1 && (
                      <button type="button" onClick={addDay}>
                        <CirclePlus size={15} />
                        DAY 추가
                      </button>
                    )}
                  </div>
                )}
              </div>
              {places.map((place, index) => (
                <div key={place} className={styles.dayPlace}>
                  <div className={`${styles.dayPlaceThumb} ${styles[`thumbTone${index % 4}`]}`}>
                    <MapPinned size={22} />
                  </div>
                  {isEditMode ? (
                    <input type="text" defaultValue={place} aria-label={`${place} 일정명 수정`} />
                  ) : (
                    <span>{place}</span>
                  )}
                  {isEditMode && (
                    <button
                      type="button"
                      aria-label={`${place} 삭제`}
                      onClick={() => deletePlace(day, place)}
                    >
                      ×
                    </button>
                  )}
                </div>
              ))}
              {places.length === 0 && (
                <div className={styles.emptyMiniState}>
                  <strong>등록된 일정이 없습니다.</strong>
                  <span>일정 추가 API 연동 후 장소를 추가할 수 있습니다.</span>
                </div>
              )}
              {isEditMode && (
                <button
                  type="button"
                  className={styles.addSmallButton}
                  onClick={() => setScheduleModal({ type: 'addPlace', day })}
                >
                  <CirclePlus size={16} />
                  일정 추가
                </button>
              )}
            </article>
            );
          })}
        </div>

        <div className={styles.modalBottomActions}>
          <button
            type="button"
            className={styles.primaryButton}
            onClick={isEditMode ? onComplete : () => setIsEditMode(true)}
          >
            {isCreateMode ? '작성완료' : isEditMode ? '수정완료' : '수정하기'}
          </button>
          {isEditMode && !isCreateMode && (
            <button type="button" className={styles.secondaryButton} onClick={() => setIsEditMode(false)}>
              상세보기로 돌아가기
            </button>
          )}
        </div>

        {scheduleModal && (
          <div className={styles.innerModalOverlay}>
            <section className={styles.innerModal}>
              <div className={styles.panelHeader}>
                <h2>일정 추가</h2>
                <button type="button" onClick={() => setScheduleModal(null)}>닫기</button>
              </div>

              {scheduleModal.type === 'addPlace' && (
                <>
                  <div className={styles.travelOptionTabs} aria-label="일정 추가 옵션">
                    {(['찜 목록', '검색', 'AI 추천'] as TravelAddSource[]).map((source) => (
                      <button
                        key={source}
                        type="button"
                        className={travelAddSource === source ? styles.activeSegment : ''}
                        onClick={() => {
                          setTravelAddSource(source);
                          setTravelKeywordFilter('전체');
                          setTravelSearchKeyword('');
                        }}
                      >
                        {source}
                      </button>
                    ))}
                  </div>

                  <div className={styles.travelKeywordTabs} aria-label="콘텐츠 키워드 필터">
                    {(['전체', '관광지', '숙소', '식당', '행사'] as TravelKeywordFilter[]).map((keywordFilter) => (
                      <button
                        key={keywordFilter}
                        type="button"
                        className={travelKeywordFilter === keywordFilter ? styles.activeKeyword : ''}
                        onClick={() => setTravelKeywordFilter(keywordFilter)}
                      >
                        {keywordFilter}
                      </button>
                    ))}
                  </div>

                  <div className={styles.travelSearchBox}>
                    <input
                      type="search"
                      value={travelSearchKeyword}
                      onChange={(event) => setTravelSearchKeyword(event.target.value)}
                      placeholder="여행지명, 지역, 카테고리 검색"
                      aria-label="추가할 여행지 검색"
                    />
                  </div>

                  <div className={styles.modalChoiceList}>
                    {filteredAddPlaceCandidates.map((item) => (
                      <button key={`${item.source}-${item.name}`} type="button" onClick={() => addPlace(scheduleModal.day, item.name)}>
                        <strong>{item.name}</strong>
                        <span>{item.region} · {item.type} · {item.source}</span>
                      </button>
                    ))}

                    {filteredAddPlaceCandidates.length === 0 && (
                      <div className={styles.emptyMiniState}>
                        <strong>검색 결과가 없습니다.</strong>
                        <span>다른 검색어를 입력하거나 옵션을 변경해주세요.</span>
                      </div>
                    )}
                  </div>
                </>
              )}

            </section>
          </div>
        )}
      </section>
    </div>
  );
}

function FAQ() {
  return (
    <section className={styles.panel}>
      {[
        ['회원정보는 어디서 수정하나요?', '마이페이지의 회원정보 수정 메뉴에서 닉네임과 프로필 이미지를 수정할 수 있습니다.'],
        ['프로필 이미지는 어떤 형식만 업로드할 수 있나요?', '프로필 이미지는 jpg, png, webp 형식만 업로드할 수 있습니다. 선택한 이미지는 프로필 영역 크기에 맞춰 자동으로 표시됩니다.'],
        ['닉네임 중복확인은 꼭 해야 하나요?', '닉네임을 변경하는 경우에만 중복확인이 필요합니다. 닉네임을 그대로 두고 프로필 이미지만 변경할 때는 중복확인을 하지 않아도 됩니다.'],
        ['관심 목록은 추천에 사용되나요?', '관심 등록한 관광지는 개인화 추천 조건으로 활용할 수 있습니다.'],
        ['관심 목록에는 어떤 콘텐츠를 저장할 수 있나요?', '관광지, 숙소, 식당, 행사 정보를 관심 목록에 저장할 수 있습니다. 저장한 항목은 카테고리별로 분류해서 확인할 수 있습니다.'],
        ['관심 목록에서 삭제하면 다시 복구할 수 있나요?', '현재 화면에서는 더미데이터 기준으로 동작하지만, 실제 구현 시에는 삭제 전 확인 팝업을 제공하고 서버 데이터도 함께 삭제하는 방식으로 처리하는 것이 좋습니다.'],
        ['나의 여행 플래너는 어떤 기능인가요?', '관심 목록이나 검색 결과를 기반으로 DAY별 여행 일정을 구성하는 기능입니다. 일정 추가, 일정 삭제, 공개 여부 변경, 상세보기 모달을 제공하는 구조로 설계했습니다.'],
        ['플래너 공개와 비공개의 차이는 무엇인가요?', '공개 플래너는 다른 사용자가 참고할 수 있는 여행 일정이고, 비공개 플래너는 본인만 확인할 수 있는 개인 일정입니다.'],
        ['리뷰는 어디에서 관리하나요?', '마이페이지의 나의 리뷰 메뉴에서 작성한 리뷰 목록을 확인할 수 있습니다. 실제 구현 시 리뷰 수정, 삭제, 상세 이동 기능을 연결할 수 있습니다.'],
        ['신고내역 상태는 어떻게 구분되나요?', '신고내역은 전체, 접수, 처리중, 처리완료 상태로 구분됩니다. 사용자는 본인이 신고한 내용의 처리 흐름을 확인할 수 있습니다.'],
        ['신고가 처리완료되면 알림을 받을 수 있나요?', '현재는 화면 더미데이터로만 구성되어 있지만, 실제 서비스에서는 처리 상태가 변경될 때 알림 또는 마이페이지 상태 표시로 안내할 수 있습니다.'],
        ['자주 묻는 질문은 DB에 저장해야 하나요?', '현재 파이널 프로젝트 단계에서는 변경 빈도가 낮은 안내 문구이므로 프론트 더미데이터로 관리해도 충분합니다. 관리자 페이지에서 FAQ를 직접 관리하려는 요구가 생기면 DB 테이블로 분리하는 것이 좋습니다.'],
        ['회원 탈퇴 시 데이터는 어떻게 되나요?', '탈퇴 시 관심 목록, 플래너, 리뷰 데이터 삭제 정책을 명확히 안내해야 합니다.'],
        ['회원탈퇴를 누르면 바로 탈퇴되나요?', '회원탈퇴 안내 사항에 동의하지 않으면 진행되지 않으며, 동의 후에도 한 번 더 확인하는 팝업을 띄우는 방식으로 설계했습니다.'],
        ['소셜 로그인 프로필 이미지와 마이페이지 프로필 이미지는 같은 데이터인가요?', '마이페이지에서는 member.profile을 최종 프로필 이미지로 사용합니다. social_account.profile은 소셜 제공자에서 처음 받아온 원본 이미지 보관용으로만 사용합니다.'],
      ].map(([question, answer]) => (
        <details key={question} className={styles.details}>
          <summary>{question}</summary>
          <p>{answer}</p>
        </details>
      ))}
    </section>
  );
}

function Reports({ reports, reportsLoading, reportsError }: ReportsProps) {
  const [statusFilter, setStatusFilter] = useState<ReportStatusFilter>('전체');
  const statusFilters: ReportStatusFilter[] = ['전체', '접수', '처리중', '처리완료'];
  const filteredReports = reports.filter((report) => statusFilter === '전체' || report.status === statusFilter);

  return (
    <section className={styles.panel}>
      <div className={styles.panelHeader}>
        <h2>나의 신고내역</h2>
      </div>

      <div className={styles.reportSummaryGrid}>
        {statusFilters.map((status) => (
          <button
            key={status}
            type="button"
            className={statusFilter === status ? styles.activeReportSummary : ''}
            onClick={() => setStatusFilter(status)}
          >
            <strong>
              {status === '전체' ? reports.length : reports.filter((report) => report.status === status).length}
            </strong>
            <span>{status}</span>
          </button>
        ))}
      </div>

      <div className={styles.reportList}>
        {reportsError ? (
          <div className={styles.emptyPanel}>
            <h2>{reportsError}</h2>
            <p>백엔드 신고내역 API와 로그인 토큰 상태를 확인해주세요.</p>
          </div>
        ) : filteredReports.length > 0 ? (
          filteredReports.map((report) => (
            <article key={`${report.id}-${report.createdAt}`} className={styles.reportItem}>
              <div>
                <div className={styles.reportTitleRow}>
                  <strong>{report.target}</strong>
                  <em className={`${styles.categoryBadge} ${styles[`category${report.category}`]}`}>{report.category}</em>
                </div>
                <p>{report.reason}</p>
                <span>{report.createdAt}</span>
              </div>
              <em className={`${styles.reportStatus} ${styles[`status${report.status}`]}`}>{report.status}</em>
            </article>
          ))
        ) : (
          <div className={styles.emptyPanel}>
            <h2>{reportsLoading ? '신고내역을 불러오는 중입니다.' : '신고내역이 없습니다.'}</h2>
            <p>{reportsLoading ? '잠시만 기다려주세요.' : '신고내역이 있으면 처리 현황이 이곳에 표시됩니다.'}</p>
          </div>
        )}
      </div>
    </section>
  );
}

function Withdraw() {
  const [isAgreed, setIsAgreed] = useState(false);
  const [toast, setToast] = useState<ToastState>(null);
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  const showToast = (nextToast: Exclude<ToastState, null>) => {
    setToast(nextToast);

    window.setTimeout(() => {
      setToast(null);
    }, 2400);
  };

  const handleWithdrawClick = () => {
    if (!isAgreed) {
      showToast({
        type: 'error',
        message: '회원탈퇴 안내 사항을 확인하고 동의 체크를 진행해주세요.',
      });
      return;
    }

    setShowConfirmModal(true);
  };

  const handleWithdrawConfirm = () => {
    setShowConfirmModal(false);
    showToast({
      type: 'success',
      message: '회원탈퇴 요청이 접수되었습니다.',
    });
  };

  return (
    <>
      <section className={styles.withdrawBox}>
        {toast && (
          <div className={`${styles.toast} ${styles[`toast${toast.type}`]}`} role="status" aria-live="polite">
            {toast.message}
          </div>
        )}

        <h2>회원탈퇴</h2>
        <p>회원탈퇴를 진행하면 계정과 연결된 서비스 이용 정보가 아래 기준에 따라 처리됩니다.</p>

        <ul className={styles.withdrawNoticeList}>
          <li>관심 목록, 여행 플래너, 작성 리뷰는 탈퇴 후 복구할 수 없습니다.</li>
          <li>신고내역과 공지 관련 처리 기록은 서비스 운영 정책에 따라 일정 기간 보관될 수 있습니다.</li>
          <li>동일 이메일로 재가입하더라도 이전 활동 내역은 자동 복원되지 않습니다.</li>
          <li>탈퇴 전 필요한 여행 일정이나 리뷰 내용은 직접 확인해주세요.</li>
        </ul>

        <label>
          <input type="checkbox" checked={isAgreed} onChange={(event) => setIsAgreed(event.target.checked)} />
          안내 사항을 모두 확인했으며 회원탈퇴에 동의합니다.
        </label>
        <button type="button" className={styles.backButton} onClick={handleWithdrawClick}>회원탈퇴</button>
      </section>

      {showConfirmModal && (
        <div className={styles.modalOverlay}>
          <section className={`${styles.modal} ${styles.confirmModal}`}>
            <div className={styles.panelHeader}>
              <h2>회원탈퇴 확인</h2>
              <button type="button" onClick={() => setShowConfirmModal(false)}>닫기</button>
            </div>
            <p>정말 회원탈퇴를 진행하시겠습니까? 탈퇴 후에는 관심 목록, 플래너, 리뷰 데이터를 복구할 수 없습니다.</p>
            <div className={styles.modalBottomActions}>
              <button type="button" className={styles.backButton} onClick={handleWithdrawConfirm}>
                탈퇴 진행
              </button>
              <button type="button" className={styles.secondaryButton} onClick={() => setShowConfirmModal(false)}>
                취소
              </button>
            </div>
          </section>
        </div>
      )}
    </>
  );
}

function Pagination({ currentPage, totalPages, onChange }: PaginationProps) {
  const movePage = (page: number) => {
    if (page < 1 || page > totalPages || page === currentPage) return;
    onChange(page);
  };

  return (
    <div className={styles.pagination} aria-label="관심 목록 페이지 이동">
      <button type="button" onClick={() => movePage(1)} disabled={currentPage === 1}>«</button>
      <button type="button" onClick={() => movePage(currentPage - 1)} disabled={currentPage === 1}>‹</button>
      {Array.from({ length: totalPages }).map((_, index) => {
        const page = index + 1;

        return (
          <button
            key={page}
            type="button"
            className={currentPage === page ? styles.currentPage : ''}
            onClick={() => movePage(page)}
          >
            {page}
          </button>
        );
      })}
      <button type="button" onClick={() => movePage(currentPage + 1)} disabled={currentPage === totalPages}>›</button>
      <button type="button" onClick={() => movePage(totalPages)} disabled={currentPage === totalPages}>»</button>
    </div>
  );
}

function Stat({ title, value, tone, onClick }: StatProps) {
  return (
    <button type="button" className={`${styles.statCard} ${styles[tone]}`} onClick={onClick}>
      <strong>{value}</strong>
      <span>{title}</span>
    </button>
  );
}
