'use client';

import axiosInstance from '@/utils/axiosInstance';
import { useRouter } from 'next/navigation';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Script from 'next/script';
import {
  Bookmark,
  CalendarDays,
  Camera,
  ChevronRight,
  CirclePlus,
  Heart,
  HelpCircle,
  LogOut,
  MapPin,
  MapPinned,
  MessageSquare,
  ShieldAlert,
  Sparkles,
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

type WithdrawResponse = {
  success?: boolean;
  message?: string;
  redirectUrl?: string;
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
  regions: string[];
  themas: string[];
  updatedAt: string;
  createdTime: string;
  desc: string;
  days: [string, ...string[]][];
  placeDetailsByName: Record<string, PlannerPlaceDetail>;
};

type PlannerPlaceDetail = {
  contentId?: number;
  title: string;
  image?: string | null;
  address?: string | null;
  description?: string | null;
  category?: string | null;
  region?: string | null;
  visitOrder?: number | null;
  mapX?: number | null;
  mapY?: number | null;
};

type PlannerRoutePoint = {
  day: string;
  title: string;
  order: number;
  mapX: number;
  mapY: number;
};

type PlannerApiPlace = {
  contentId?: number | null;
  content_id?: number | null;
  title?: string | null;
  name?: string | null;
  placeTitle?: string | null;
  contentTitle?: string | null;
  firstImage?: string | null;
  firstImage2?: string | null;
  image?: string | null;
  addr1?: string | null;
  address?: string | null;
  region?: string | null;
  categoryName?: string | null;
  contentTypeName?: string | null;
  visitOrder?: number | null;
  mapX?: number | string | null;
  mapY?: number | string | null;
  map_x?: number | string | null;
  map_y?: number | string | null;
  description?: string | null;
  tourPlace?: {
    contentId?: number | null;
    content_id?: number | null;
    title?: string | null;
    firstImage?: string | null;
    firstImage2?: string | null;
    image?: string | null;
    addr1?: string | null;
    address?: string | null;
    region?: string | null;
    categoryName?: string | null;
    contentTypeName?: string | null;
    mapX?: number | string | null;
    mapY?: number | string | null;
    map_x?: number | string | null;
    map_y?: number | string | null;
  } | null;
};

type PlannerApiDay = {
  dayNo?: number | null;
  day?: number | null;
  dayTitle?: string | null;
  places?: PlannerApiPlace[] | null;
  placePlans?: PlannerApiPlace[] | null;
  placeList?: PlannerApiPlace[] | null;
};

type PlannerApiItem = {
  plannerId?: number;
  id?: number;
  no?: number;
  userId?: number;
  user_id?: number;
  isPublic?: 'Y' | 'N' | boolean | string | null;
  is_public?: 'Y' | 'N' | boolean | string | null;
  title?: string | null;
  description?: string | null;
  status?: string | null;
  startDate?: string | null;
  endDate?: string | null;
  region?: string | string[] | number[] | number | null;
  regions?: string[] | string | number[] | number | null;
  themas?: string[] | string | number[] | number | null;
  themaList?: string[] | string | number[] | number | null;
  themes?: string[] | string | number[] | number | null;
  themeList?: string[] | string | number[] | number | null;
  thema?: string | number | null;
  theme?: string | number | null;
  updatedAt?: string | null;
  createdAt?: string | null;
  createdTime?: string | null;
  created_time?: string | null;
  CREATED_TIME?: string | null;
  days?: [string, ...string[]][] | PlannerApiDay[];
  dayPlans?: PlannerApiDay[];
};

type PlannersResponse = {
  success?: boolean;
  list?: PlannerApiItem[];
  planners?: PlannerApiItem[];
  data?: PlannerApiItem[];
};

type PlannerDetailResponse = {
  success?: boolean;
  planner?: PlannerApiItem;
  data?: PlannerApiItem;
  detail?: PlannerApiItem;
  item?: PlannerApiItem;
};

type PlannerSavePayload = {
  title: string;
  description: string;
  isPublic: 'Y' | 'N';
  status: string;
  regions: string[];
  themas: number[];
  startDate?: string;
  endDate?: string;
  days: {
    dayNo: number;
    places: {
      visitOrder: number;
      contentId: number;
      description?: string;
    }[];
  }[];
};

type PlannerSaveResponse = {
  success?: boolean;
  message?: string;
  planner?: PlannerApiItem;
  data?: PlannerApiItem;
};

type TravelCandidate = {
  id: number;
  contentId: number;
  name: string;
  source: '찜 목록' | '검색' | 'AI추천';
  tab: FavoriteTab;
  type: FavoriteType;
  region: string;
  image?: string | null;
  address?: string | null;
  reason?: string | null;
};

type PlannerPlaceApiItem = {
  contentId: number;
  title: string;
  contentTypeId?: number;
  categoryId?: number;
  categoryName?: string | null;
  firstImage?: string | null;
  firstImage2?: string | null;
  image?: string | null;
  addr1?: string | null;
  region?: string | null;
  description?: string | null;
  reason?: string | null;
};

type PlannerPlaceResponse = {
  success?: boolean;
  list?: PlannerPlaceApiItem[];
  places?: PlannerPlaceApiItem[];
  data?: PlannerPlaceApiItem[];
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
  reportStatus: 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'UNKNOWN';
  reportStatusName: '접수완료' | '처리완료' | '신고거절' | '상태확인필요';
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
  reportStatusName?: string | null;
  createdAt?: string | null;
};

type ReportsResponse = {
  success?: boolean;
  list?: ReportApiItem[];
  reports?: ReportApiItem[];
  data?: ReportApiItem[];
};

type ReportStatusFilter = 'ALL' | Report['reportStatus'];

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

type PlannerProps = {
  favorites: FavoritePlace[];
  planners: Planner[];
  plannersLoading: boolean;
  plannersError: string;
  onReload: () => Promise<void>;
};

type PlannerDetailModalProps = {
  planner: Planner;
  favorites: FavoritePlace[];
  onClose: () => void;
  onComplete: (payload: PlannerSavePayload, plannerId: number) => Promise<void>;
  onDelete?: (plannerId: number) => Promise<void>;
  variant?: 'detail' | 'create';
};

type PlannerScheduleModal =
  | { type: 'addPlace'; day: string }
  | { type: 'calendar' }
  | null;

type TravelAddSource = '찜 목록' | '검색' | 'AI추천';
type TravelKeywordFilter = '전체' | FavoriteTab;

type CalendarMonth = {
  label: string;
  dates: string[];
};

type SvgRegion = {
  id: string;
  name: string;
  d: string;
  labelX: number;
  labelY: number;
};

type Coord = [number, number];
type Ring = Coord[];
type Polygon = Ring[];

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
const travelCandidates: TravelCandidate[] = [];

const JEONBUK_NAME_MAP: Record<string, string> = {
  Buan: '부안',
  Gimje: '김제',
  Gochang: '고창',
  Gunsan: '군산',
  Iksan: '익산',
  Imsil: '임실',
  Jangsu: '장수',
  Jeongeup: '정읍',
  Jeonju: '전주',
  Jinan: '진안',
  Muju: '무주',
  Namwon: '남원',
  Sunchang: '순창',
  Wanju: '완주',
};
const JEONBUK_REGION_ORDER = ['군산', '익산', '완주', '진안', '무주', '김제', '전주', '부안', '정읍', '임실', '장수', '고창', '순창', '남원'];
const SVG_WIDTH = 760;
const SVG_HEIGHT = 620;
const SVG_PADDING = 24;
const LABEL_OFFSET: Record<string, { x: number; y: number }> = {
  군산: { x: 15, y: 0 },
  김제: { x: 16, y: 6 },
  전주: { x: -10, y: 10 },
  완주: { x: 10, y: -20 },
  익산: { x: 0, y: 4 },
  무주: { x: 2, y: 4 },
  진안: { x: 8, y: 2 },
  장수: { x: 5, y: 8 },
  임실: { x: 0, y: 8 },
  순창: { x: 10, y: 12 },
  정읍: { x: 0, y: 8 },
  고창: { x: 15, y: 14 },
  부안: { x: 10, y: 2 },
  남원: { x: 2, y: 8 },
};
const plannerRegionOptions = JEONBUK_REGION_ORDER;
const plannerThemaOptions = [
  '역사',
  '문화',
  '자연·힐링',
  '야경·감성',
  '체험·액티비티',
  '가족·아이',
  '혼자 여행',
  '반려동물',
];
const plannerThemaLabelMap: Record<string, string> = {
  '1': '역사',
  history: '역사',
  '2': '문화',
  culture: '문화',
  '3': '자연·힐링',
  nature: '자연·힐링',
  healing: '자연·힐링',
  '4': '야경·감성',
  night: '야경·감성',
  emotion: '야경·감성',
  '5': '체험·액티비티',
  activity: '체험·액티비티',
  experience: '체험·액티비티',
  '6': '가족·아이',
  family: '가족·아이',
  child: '가족·아이',
  kids: '가족·아이',
  '7': '혼자 여행',
  solo: '혼자 여행',
  alone: '혼자 여행',
  '8': '반려동물',
  pet: '반려동물',
};
const calendarWeekNames = ['일', '월', '화', '수', '목', '금', '토'];
const PLANNER_DEFAULT_IMAGE = '/planner/planImg.png';
const DEFAULT_MAP_CENTER = {
  lat: 35.8242,
  lng: 127.148,
};
const PLANNER_DAY_COLORS = [
  '#e53935',
  '#1e88e5',
  '#43a047',
  '#fb8c00',
  '#8e24aa',
  '#00acc1',
  '#6d4c41',
];

const createCalendarMonth = (year: number, month: number): CalendarMonth => {
  const firstDate = new Date(year, month - 1, 1);
  const lastDate = new Date(year, month, 0);
  const dates = Array.from({ length: firstDate.getDay() }, () => '');

  for (let day = 1; day <= lastDate.getDate(); day += 1) {
    const currentDate = new Date(year, month - 1, day);
    const monthText = String(month).padStart(2, '0');
    const dayText = String(day).padStart(2, '0');
    const weekName = calendarWeekNames[currentDate.getDay()];

    dates.push(`${year}.${monthText}.${dayText}(${weekName})`);
  }

  return {
    label: `${year}년 ${month}월`,
    dates,
  };
};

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

const isCoord = (value: unknown): value is Coord => (
  Array.isArray(value) &&
  value.length >= 2 &&
  typeof value[0] === 'number' &&
  typeof value[1] === 'number'
);

const getRingArea = (ring: Ring) => {
  if (ring.length < 3) return 0;
  let area = 0;

  for (let index = 0; index < ring.length; index += 1) {
    const [x1, y1] = ring[index];
    const [x2, y2] = ring[(index + 1) % ring.length];
    area += x1 * y2 - x2 * y1;
  }

  return Math.abs(area / 2);
};

const toPolygonCoords = (polygon: unknown[]): Polygon | null => {
  const rings = polygon
    .map((ring) => (Array.isArray(ring) ? ring.filter(isCoord) : null))
    .filter((ring): ring is Ring => ring !== null && ring.length > 0);

  return rings.length > 0 ? rings : null;
};

const getRenderablePolygons = (coordinates: unknown, type: string): Polygon[] => {
  const rawPolygons: unknown[] = type === 'Polygon' ? [coordinates] : Array.isArray(coordinates) ? coordinates : [];
  const validPolygons = rawPolygons
    .map((polygon) => (Array.isArray(polygon) ? toPolygonCoords(polygon) : null))
    .filter((polygon): polygon is Polygon => polygon !== null && polygon[0] !== undefined && polygon[0].length >= 20 && getRingArea(polygon[0]) > 0);

  if (validPolygons.length === 0) return [];

  const largestArea = Math.max(...validPolygons.map((polygon) => getRingArea(polygon[0])));
  return validPolygons.filter((polygon) => getRingArea(polygon[0]) >= largestArea * 0.03);
};

const collectPoints = (coordinates: unknown): Coord[] => {
  const result: Coord[] = [];
  const stack: unknown[] = [coordinates];

  while (stack.length > 0) {
    const current = stack.pop();
    if (!Array.isArray(current)) continue;

    if (isCoord(current)) {
      result.push(current);
    } else {
      current.forEach((item) => stack.push(item));
    }
  }

  return result;
};

const getLargestRingCenter = (
  coordinates: unknown,
  type: string,
  transform: (point: Coord) => [number, number],
) => {
  const polygons = getRenderablePolygons(coordinates, type);
  if (polygons.length === 0) return { x: SVG_WIDTH / 2, y: SVG_HEIGHT / 2 };

  const largest = polygons.reduce((acc, polygon) => (getRingArea(polygon[0]) > getRingArea(acc[0]) ? polygon : acc));
  const points = largest[0].map(transform);
  if (points.length === 0) return { x: SVG_WIDTH / 2, y: SVG_HEIGHT / 2 };

  const sum = points.reduce((acc, point) => ({ x: acc.x + point[0], y: acc.y + point[1] }), { x: 0, y: 0 });
  return { x: sum.x / points.length, y: sum.y / points.length };
};

const makePath = (
  coordinates: unknown,
  type: string,
  transform: (point: Coord) => [number, number],
) => getRenderablePolygons(coordinates, type)
  .map((polygon) => polygon
    .map((ring) => `${ring
      .map((point, index) => {
        const [x, y] = transform(point);
        return `${index === 0 ? 'M' : 'L'} ${x.toFixed(2)} ${y.toFixed(2)}`;
      })
      .join(' ')} Z`)
    .join(' '))
  .join(' ');

const convertGeoJsonToSvgRegions = (geoJson: {
  features: { properties: Record<string, unknown>; geometry: { type: string; coordinates: unknown } }[];
}): SvgRegion[] => {
  const features = (geoJson.features || []).filter((feature) => feature.properties.NAME_1 === 'Jeollabuk-do');
  const allPoints = features.flatMap((feature) => (
    getRenderablePolygons(feature.geometry.coordinates, feature.geometry.type).flatMap(collectPoints)
  ));

  if (allPoints.length === 0) return [];

  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;

  allPoints.forEach(([x, y]) => {
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  });

  const scale = Math.min((SVG_WIDTH - SVG_PADDING * 2) / (maxX - minX), (SVG_HEIGHT - SVG_PADDING * 2) / (maxY - minY));
  const offsetX = (SVG_WIDTH - (maxX - minX) * scale) / 2;
  const offsetY = (SVG_HEIGHT - (maxY - minY) * scale) / 2;
  const transform = ([lng, lat]: Coord): [number, number] => [
    offsetX + (lng - minX) * scale,
    SVG_HEIGHT - offsetY - (lat - minY) * scale,
  ];

  return features
    .map((feature, index) => {
      const englishName = String(feature.properties.NAME_2 || '');
      const name = JEONBUK_NAME_MAP[englishName] || englishName || `지역${index + 1}`;
      const label = getLargestRingCenter(feature.geometry.coordinates, feature.geometry.type, transform);
      const offset = LABEL_OFFSET[name] || { x: 0, y: 0 };

      return {
        id: `${englishName}-${index}`,
        name,
        d: makePath(feature.geometry.coordinates, feature.geometry.type, transform),
        labelX: label.x + offset.x,
        labelY: label.y + offset.y,
      };
    })
    .sort((a, b) => JEONBUK_REGION_ORDER.indexOf(a.name) - JEONBUK_REGION_ORDER.indexOf(b.name));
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

const normalizePlannerPublicStatus = (value?: PlannerApiItem['isPublic']): PlannerStatus => {
  if (value === true || value === 'Y' || value === 'y' || value === 'true' || value === '공개') return '공개';

  return '비공개';
};

const normalizePlannerDate = (value?: string | null) => {
  if (!value) return '';
  return value.slice(0, 10).replaceAll('-', '.');
};

const makePlannerPeriod = (item: PlannerApiItem) => {
  const startDate = normalizePlannerDate(item.startDate);
  const endDate = normalizePlannerDate(item.endDate);

  if (startDate && endDate && startDate !== endDate) return `${startDate} - ${endDate}`;
  if (startDate) return startDate;

  return '기간 미정';
};

const normalizePlannerStringList = (value?: string[] | string | number[] | number | null) => {
  if (Array.isArray(value)) return value.map((item) => String(item).trim()).filter(Boolean);
  if (typeof value === 'number') return [String(value)];
  if (typeof value === 'string' && value.trim()) {
    return value.split(',').map((item) => item.trim()).filter(Boolean);
  }

  return [];
};

const normalizePlannerThemaLabel = (value: string | number) => {
  const rawValue = String(value).trim();
  const normalizedKey = rawValue.toLowerCase();

  return plannerThemaLabelMap[normalizedKey] ?? rawValue;
};

const normalizePlannerThemaList = (value?: string[] | string | number[] | number | null) => {
  const themeLabels = normalizePlannerStringList(value)
    .map(normalizePlannerThemaLabel)
    .filter((theme) => plannerThemaOptions.includes(theme));

  return Array.from(new Set(themeLabels));
};

const normalizePlannerThemaCodeList = (value?: string[] | string | number[] | number | null) => {
  return normalizePlannerThemaList(value)
    .map((theme) => plannerThemaOptions.indexOf(theme) + 1)
    .filter((themeCode) => themeCode > 0);
};

const normalizePlannerRegions = (value?: PlannerApiItem['regions'], fallback?: PlannerApiItem['region']) => {
  const rawValue = value ?? fallback;
  const regions = normalizePlannerStringList(rawValue);

  if (regions.length > 0) return regions.join(', ');

  return '지역 미선택';
};

const normalizePlannerRegionTags = (item: PlannerApiItem) => {
  const regions = normalizePlannerStringList(item.regions ?? item.region);

  return regions.length > 0 ? regions : [];
};

const normalizePlannerThemaTags = (item: PlannerApiItem) => {
  const themas = normalizePlannerThemaList(
    item.themas
    ?? item.themaList
    ?? item.themes
    ?? item.themeList
    ?? item.thema
    ?? item.theme,
  );

  return themas.length > 0 ? themas : [];
};

const getPlannerPlaceTitle = (place: PlannerApiPlace) => (
  place.title
  ?? place.name
  ?? place.placeTitle
  ?? place.contentTitle
  ?? place.tourPlace?.title
  ?? ''
);

const normalizeCoordinate = (value?: number | string | null) => {
  if (typeof value === 'number') return Number.isFinite(value) ? value : null;
  if (typeof value === 'string' && value.trim()) {
    const parsedValue = Number(value);
    return Number.isFinite(parsedValue) ? parsedValue : null;
  }

  return null;
};

const normalizePlannerPlaceDetail = (place: PlannerApiPlace, index: number): PlannerPlaceDetail | null => {
  const title = getPlannerPlaceTitle(place);

  if (!title) return null;

  return {
    contentId: place.contentId ?? place.content_id ?? place.tourPlace?.contentId ?? place.tourPlace?.content_id ?? undefined,
    title,
    image: place.firstImage ?? place.firstImage2 ?? place.image ?? place.tourPlace?.firstImage ?? place.tourPlace?.firstImage2 ?? place.tourPlace?.image ?? null,
    address: place.addr1 ?? place.address ?? place.tourPlace?.addr1 ?? place.tourPlace?.address ?? null,
    description: place.description ?? null,
    category: place.categoryName ?? place.contentTypeName ?? place.tourPlace?.categoryName ?? place.tourPlace?.contentTypeName ?? null,
    region: place.region ?? place.tourPlace?.region ?? null,
    visitOrder: place.visitOrder ?? index + 1,
    mapX: normalizeCoordinate(place.mapX ?? place.map_x ?? place.tourPlace?.mapX ?? place.tourPlace?.map_x),
    mapY: normalizeCoordinate(place.mapY ?? place.map_y ?? place.tourPlace?.mapY ?? place.tourPlace?.map_y),
  };
};

const normalizePlannerPlaceDetails = (item: PlannerApiItem): Record<string, PlannerPlaceDetail> => {
  const days = item.days ?? item.dayPlans;
  const details: Record<string, PlannerPlaceDetail> = {};

  if (!Array.isArray(days) || days.length === 0 || Array.isArray(days[0])) return details;

  days.forEach((day) => {
    if (Array.isArray(day)) return;

    const rawPlaces = day.places ?? day.placePlans ?? day.placeList ?? [];

    rawPlaces.forEach((place, index) => {
      const detail = normalizePlannerPlaceDetail(place, index);
      if (detail) details[detail.title] = detail;
    });
  });

  return details;
};

const normalizePlannerDays = (item: PlannerApiItem): Planner['days'] => {
  const days = item.days ?? item.dayPlans;

  if (!Array.isArray(days) || days.length === 0) return [['DAY 1']];

  if (Array.isArray(days[0])) {
    return days as Planner['days'];
  }

  return days.map((day, index) => {
    if (Array.isArray(day)) return day;

    const dayTitle = day.dayTitle ?? `DAY ${day.dayNo ?? day.day ?? index + 1}`;
    const rawPlaces = day.places ?? day.placePlans ?? day.placeList ?? [];
    const places = rawPlaces.map(getPlannerPlaceTitle).filter(Boolean);

    return [dayTitle, ...places] as [string, ...string[]];
  });
};

const normalizePlanner = (item: PlannerApiItem): Planner => {
  const isPublic = item.isPublic ?? item.is_public;
  const regions = normalizePlannerRegionTags(item);
  const themas = normalizePlannerThemaTags(item);

  return {
    id: item.plannerId ?? item.id ?? item.no ?? 0,
    title: item.title?.trim() || '제목 없는 플래너',
    period: makePlannerPeriod(item),
    status: normalizePlannerPublicStatus(isPublic),
    region: normalizePlannerRegions(item.regions, item.region),
    theme: themas.join(', ') || '테마 미선택',
    regions,
    themas,
    updatedAt: formatFavoriteDate(item.updatedAt ?? item.createdAt),
    createdTime: formatFavoriteDate(item.createdTime ?? item.created_time ?? item.CREATED_TIME ?? item.createdAt),
    desc: item.description ?? '',
    days: normalizePlannerDays(item),
    placeDetailsByName: normalizePlannerPlaceDetails(item),
  };
};

const parsePlannerPeriod = (period: string) => {
  const [startDate = '', endDate = ''] = period.split(' - ');

  return {
    startDate: startDate && startDate !== '날짜를 선택해주세요' && startDate !== '기간 미정' ? startDate.slice(0, 10).replaceAll('.', '-') : undefined,
    endDate: endDate ? endDate.slice(0, 10).replaceAll('.', '-') : undefined,
  };
};

const getPlannerDayCountFromPeriod = (period: string) => {
  const { startDate, endDate } = parsePlannerPeriod(period);
  if (!startDate) return 1;

  const start = new Date(startDate);
  const end = new Date(endDate ?? startDate);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end < start) return 1;

  return Math.max(1, Math.floor((end.getTime() - start.getTime()) / 86400000) + 1);
};

const makePlannerDaysByCount = (count: number, prevDays: Planner['days']): Planner['days'] => {
  return Array.from({ length: count }, (_, index) => prevDays[index] ?? [`DAY ${index + 1}`]);
};

const getPlannerPlaceDescriptionKey = (day: string, place: string, contentId?: number) => (
  `${day}::${contentId ?? place}`
);

const makePlannerPlaceDescriptions = (
  days: Planner['days'],
  details: Record<string, PlannerPlaceDetail>,
) => {
  const descriptions: Record<string, string> = {};

  days.forEach(([day, ...places]) => {
    places.forEach((place) => {
      const detail = details[place];
      const key = getPlannerPlaceDescriptionKey(day, place, detail?.contentId);
      descriptions[key] = detail?.description ?? '';
    });
  });

  return descriptions;
};

const getPlannerPlaceCategory = (placeName: string) => {
  if (/호텔|숙소|펜션|한옥|게스트|리조트/.test(placeName)) return '숙소';
  if (/식당|맛집|카페|국밥|비빔밥|한정식|빵|면옥|갈비|커피/.test(placeName)) return '음식점';

  return '관광지';
};

const normalizePlannerCandidate = (
  item: PlannerPlaceApiItem,
  source: TravelCandidate['source'],
): TravelCandidate => {
  const tab = normalizeFavoriteTab({
    contentId: item.contentId,
    contentTypeId: item.contentTypeId,
    categoryId: item.categoryId,
    categoryName: item.categoryName,
    title: item.title,
  });

  return {
    id: item.contentId,
    contentId: item.contentId,
    name: item.title,
    source,
    tab,
    type: tab,
    region: item.region ?? item.addr1?.split(' ')[0] ?? '전북',
    image: item.firstImage ?? item.firstImage2 ?? item.image ?? null,
    address: item.addr1 ?? '',
    reason: item.reason ?? item.description ?? null,
  };
};

const normalizeFavoriteCandidate = (place: FavoritePlace): TravelCandidate => ({
  id: place.contentId,
  contentId: place.contentId,
  name: place.title,
  source: '찜 목록',
  tab: place.tab,
  type: place.type,
  region: place.region,
  image: place.firstImage ?? null,
  address: place.addr1 ?? place.memo,
});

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

const normalizeReportStatus = (status?: string | null): Report['reportStatus'] => {
  if (status === 'PENDING' || status === 'ACCEPTED' || status === 'REJECTED') return status;

  return 'UNKNOWN';
};

const normalizeReportStatusName = (
  status?: string | null,
  statusName?: string | null,
): Report['reportStatusName'] => {
  if (statusName === '접수완료' || statusName === '처리완료' || statusName === '신고거절') return statusName;
  if (status === 'PENDING') return '접수완료';
  if (status === 'ACCEPTED') return '처리완료';
  if (status === 'REJECTED') return '신고거절';

  return '상태확인필요';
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
  reportStatus: normalizeReportStatus(item.reportStatus ?? item.status),
  reportStatusName: normalizeReportStatusName(item.reportStatus ?? item.status, item.reportStatusName),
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
  planners: Planner[];
  plannersLoading: boolean;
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
  const router = useRouter();
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [loadingAuth, setLoadingAuth] = useState(true);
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
  const [planners, setPlanners] = useState<Planner[]>([]);
  const [plannersLoading, setPlannersLoading] = useState(false);
  const [plannersError, setPlannersError] = useState('');

  // ⭐ 비로그인 상태에서 URL 접근 차단
  useEffect(() => {
    const token = localStorage.getItem('accessToken');

    if (!token) {
      router.push('/');
      return;
    }

    setIsAuthorized(true);
    setLoadingAuth(false);
  }, [router]);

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

  const loadPlanners = useCallback(async () => {
    try {
      setPlannersLoading(true);
      setPlannersError('');

      const response = await axiosInstance.get<PlannersResponse | PlannerApiItem[]>('/mypage/planners');
      const responseData = response.data;
      const list = Array.isArray(responseData)
        ? responseData
        : responseData.list ?? responseData.planners ?? responseData.data ?? [];

      setPlanners(list.map(normalizePlanner));
    } catch (error) {
      console.error('마이페이지 플래너 목록 조회 실패', error);
      if (typeof error === 'object' && error !== null && 'response' in error) {
        console.error('마이페이지 플래너 목록 조회 실패 응답', (error as { response?: { data?: unknown } }).response?.data);
      }
      setPlanners([]);
      setPlannersError('플래너 목록을 불러오지 못했습니다.');
    } finally {
      setPlannersLoading(false);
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

    if (!isAuthorized) return;

    loadProfile();
    loadFavorites();
    loadReviews();
    loadReports();
    loadPlanners();
  }, [isAuthorized, applyProfile, loadFavorites, loadReviews, loadReports, loadPlanners]);

  const moveMenu = useCallback((menuId: MenuId) => {
    setActiveMenu(menuId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const currentTitle = useMemo(
    () => menuItems.find((item) => item.id === activeMenu)?.label ?? '마이페이지',
    [activeMenu],
  );

  if (loadingAuth) {
    return (
      <div style={{ padding: '40px', textAlign: 'center', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <p>로딩 중...</p>
      </div>
    );
  }

  if (!isAuthorized) {
    return null;
  }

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
              planners={planners}
              plannersLoading={plannersLoading}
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
          {activeMenu === 'planner' && (
            <Planner
              favorites={favorites}
              planners={planners}
              plannersLoading={plannersLoading}
              plannersError={plannersError}
              onReload={loadPlanners}
            />
          )}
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

function Dashboard({ onMoveMenu, favorites, favoritesLoading, reviews, reviewsLoading, reports, reportsLoading, planners, plannersLoading }: DashboardProps) {
  const pendingReportCount = reports.filter((report) => report.reportStatus === 'PENDING').length;

  return (
    <div className={styles.stack}>
      <div className={styles.statsGrid}>
        <Stat title="관심 목록 수" value={favoritesLoading ? '-' : String(favorites.length)} tone="green" onClick={() => onMoveMenu('favorites')} />
        <Stat title="작성 리뷰" value={reviewsLoading ? '-' : String(reviews.length)} tone="blue" onClick={() => onMoveMenu('reviews')} />
        <Stat title="나의 여행 플래너" value={plannersLoading ? '-' : String(planners.length)} tone="gold" onClick={() => onMoveMenu('planner')} />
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
            <h3>
              <button
                type="button"
                className={styles.placeTitleButton}
                onClick={() => {
                  window.location.href = `/travel/${place.contentId}`;
                }}
              >
                {place.title}
              </button>
            </h3>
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

function Planner({ favorites, planners, plannersLoading, plannersError, onReload }: PlannerProps) {
  const [selectedPlanner, setSelectedPlanner] = useState<Planner | null>(null);
  const [plannerDetailLoadingId, setPlannerDetailLoadingId] = useState<number | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [filter, setFilter] = useState<PlannerFilter>('전체');
  const [yearFilter, setYearFilter] = useState<PlannerYearFilter>('전체');
  const [keyword, setKeyword] = useState('');
  const [toast, setToast] = useState<ToastState>(null);
  const plannerFilters: PlannerFilter[] = ['전체', '공개', '비공개'];
  const filteredPlanners = planners.filter((planner) => {
    const matchesFilter = filter === '전체' || planner.status === filter;
    const matchesYear = yearFilter === '전체' || planner.period.startsWith(yearFilter);
    const searchText = `${planner.title} ${planner.region} ${planner.desc}`.toLowerCase();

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
    regions: [],
    themas: [],
    updatedAt: '',
    createdTime: '',
    desc: '',
    days: [['DAY 1']],
    placeDetailsByName: {},
  };
  const handlePlannerComplete = async (payload: PlannerSavePayload, plannerId: number) => {
    try {
      const response = await axiosInstance.put<PlannerSaveResponse>(`/mypage/planners/${plannerId}`, payload);

      if (response.data.success === false) {
        throw new Error(response.data.message || '플래너 수정 실패');
      }

      await onReload();
      setSelectedPlanner(null);
      setToast({
        type: 'success',
        message: response.data.message || '수정완료: 플래너 정보가 정상적으로 반영되었습니다.',
      });
    } catch (error) {
      console.error('플래너 수정 실패', error);
      console.error('플래너 수정 요청 payload', payload);
      if (typeof error === 'object' && error !== null && 'response' in error) {
        console.error('플래너 수정 실패 응답', (error as { response?: { data?: unknown } }).response?.data);
      }
      setToast({
        type: 'error',
        message: '수정실패: 플래너 정보를 저장하지 못했습니다.',
      });
    }

    window.setTimeout(() => {
      setToast(null);
    }, 2400);
  };
  const handlePlannerCreateComplete = async (payload: PlannerSavePayload) => {
    try {
      const response = await axiosInstance.post<PlannerSaveResponse>('/mypage/planners', payload);

      if (response.data.success === false) {
        throw new Error(response.data.message || '플래너 생성 실패');
      }

      await onReload();
      setShowAddModal(false);
      setToast({
        type: 'success',
        message: response.data.message || '작성완료: 새 플래너가 정상적으로 생성되었습니다.',
      });
    } catch (error) {
      console.error('플래너 생성 실패', error);
      console.error('플래너 생성 요청 payload', payload);
      if (typeof error === 'object' && error !== null && 'response' in error) {
        console.error('플래너 생성 실패 응답', (error as { response?: { data?: unknown } }).response?.data);
      }
      setToast({
        type: 'error',
        message: '작성실패: 새 플래너를 저장하지 못했습니다.',
      });
    }

    window.setTimeout(() => {
      setToast(null);
    }, 2400);
  };
  const handlePlannerDelete = async (plannerId: number) => {
    try {
      const response = await axiosInstance.delete<{ success?: boolean; message?: string }>(`/mypage/planners/${plannerId}`);

      if (response.data.success === false) {
        throw new Error(response.data.message || '플래너 삭제 실패');
      }

      await onReload();
      setSelectedPlanner(null);
      setToast({
        type: 'success',
        message: response.data.message || '플래너가 삭제되었습니다.',
      });
    } catch (error) {
      console.error('플래너 삭제 실패', error);
      setToast({
        type: 'error',
        message: '삭제실패: 플래너를 삭제하지 못했습니다.',
      });
    }

    window.setTimeout(() => {
      setToast(null);
    }, 2400);
  };
  const openPlannerDetail = async (planner: Planner) => {
    setSelectedPlanner(planner);
    setPlannerDetailLoadingId(planner.id);

    try {
      const response = await axiosInstance.get<PlannerDetailResponse | PlannerApiItem>(`/mypage/planners/${planner.id}`);
      const responseData = response.data;
      const wrappedResponse = responseData as PlannerDetailResponse;
      const detail = wrappedResponse.planner
        ?? wrappedResponse.data
        ?? wrappedResponse.detail
        ?? wrappedResponse.item
        ?? (responseData as PlannerApiItem);

      if (detail) {
        setSelectedPlanner(normalizePlanner(detail));
      }
    } catch (error) {
      console.error('플래너 상세 조회 실패', error);
      setToast({
        type: 'error',
        message: '상세 일정을 불러오지 못해 목록 정보만 표시합니다.',
      });

      window.setTimeout(() => {
        setToast(null);
      }, 2400);
    } finally {
      setPlannerDetailLoadingId(null);
    }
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

            {plannersError && (
              <div className={styles.emptyPanel}>
                <h2>{plannersError}</h2>
                <p>백엔드 플래너 목록 API와 로그인 토큰 상태를 확인해주세요.</p>
              </div>
            )}

            {!plannersError && filteredPlanners.map((planner) => (
              <button
                key={planner.id}
                type="button"
                className={styles.plannerCard}
                onClick={() => openPlannerDetail(planner)}
                disabled={plannerDetailLoadingId === planner.id}
              >
                <div className={styles.plannerCardHeader}>
                  <span>{planner.status}</span>
                </div>
                <strong>{planner.title}</strong>
                <p>{planner.desc}</p>
                <div className={styles.plannerFooter}>
                  <small>작성일 {planner.createdTime}</small>
                  <em>{plannerDetailLoadingId === planner.id ? '불러오는 중' : '상세보기'}</em>
                </div>
              </button>
            ))}

            {!plannersError && filteredPlanners.length === 0 && (
              <div className={styles.emptyPanel}>
                <h2>{plannersLoading ? '플래너 목록을 불러오는 중입니다.' : '등록된 플래너가 없습니다.'}</h2>
                <p>{plannersLoading ? '잠시만 기다려주세요.' : '작성하거나 저장한 여행 플래너가 이곳에 표시됩니다.'}</p>
              </div>
            )}
          </div>
        </div>
      </section>

      {selectedPlanner && (
        <PlannerDetailModal
          planner={selectedPlanner}
          favorites={favorites}
          onClose={() => setSelectedPlanner(null)}
          onComplete={handlePlannerComplete}
          onDelete={handlePlannerDelete}
        />
      )}
      {showAddModal && (
        <PlannerDetailModal
          planner={emptyPlanner}
          favorites={favorites}
          onClose={() => setShowAddModal(false)}
          onComplete={handlePlannerCreateComplete}
          variant="create"
        />
      )}
    </div>
  );
}

function PlannerRegionMap({
  selectedRegions,
  onSelectRegion,
}: {
  selectedRegions: string[];
  onSelectRegion: (region: string) => void;
}) {
  const [mapRegions, setMapRegions] = useState<SvgRegion[]>([]);

  useEffect(() => {
    fetch('/maps/jeonbuk.json')
      .then((response) => {
        if (!response.ok) throw new Error('지도 데이터를 불러오지 못했습니다.');
        return response.json();
      })
      .then((data) => setMapRegions(convertGeoJsonToSvgRegions(data)))
      .catch((error) => {
        console.error('전북 지도 데이터 로드 실패', error);
        setMapRegions([]);
      });
  }, []);

  return (
    <div className={styles.plannerMapPanel}>
      <div className={styles.jeonbukMiniMap}>
        {mapRegions.length > 0 ? (
          <svg className={styles.jeonbukRealMap} viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`} role="img" aria-label="전북 지역 선택 지도">
            {mapRegions.map((region) => (
              <g
                key={region.id}
                className={`${styles.mapRegionGroup} ${selectedRegions.includes(region.name) ? styles.mapRegionActive : ''}`}
                onClick={() => onSelectRegion(region.name)}
              >
                <path className={styles.mapRegionPath} d={region.d} />
              </g>
            ))}
            {mapRegions.map((region) => (
              <text key={`label-${region.id}`} x={region.labelX} y={region.labelY} className={styles.mapRegionText}>
                {region.name}
              </text>
            ))}
          </svg>
        ) : (
          <span className={styles.mapLoadingText}>지도를 불러오는 중입니다.</span>
        )}
      </div>
    </div>
  );
}

function PlannerKakaoMap({ points }: { points: PlannerRoutePoint[] }) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapKey = process.env.NEXT_PUBLIC_KAKAO_MAP_KEY;

  const drawMap = useCallback(() => {
    if (!mapRef.current || points.length === 0) return;

    const kakao = (window as typeof window & { kakao?: any }).kakao;
    if (!kakao?.maps) return;

    kakao.maps.load(() => {
      if (!mapRef.current) return;

      const map = new kakao.maps.Map(mapRef.current, {
        center: new kakao.maps.LatLng(DEFAULT_MAP_CENTER.lat, DEFAULT_MAP_CENTER.lng),
        level: 5,
      });
      const bounds = new kakao.maps.LatLngBounds();
      const groupedPoints = points.reduce<Record<string, PlannerRoutePoint[]>>((groups, point) => {
        groups[point.day] = [...(groups[point.day] ?? []), point];
        return groups;
      }, {});
      let markerOrder = 1;

      Object.entries(groupedPoints).forEach(([, dayPoints], dayIndex) => {
        const dayColor = PLANNER_DAY_COLORS[dayIndex % PLANNER_DAY_COLORS.length];
        const dayPath: any[] = [];

        dayPoints.forEach((point) => {
          const position = new kakao.maps.LatLng(point.mapY, point.mapX);

          dayPath.push(position);
          bounds.extend(position);

          new kakao.maps.CustomOverlay({
            position,
            content: `
              <div style="
                width:26px;
                height:26px;
                background:${dayColor};
                color:white;
                border-radius:50%;
                display:flex;
                align-items:center;
                justify-content:center;
                font-size:12px;
                font-weight:bold;
                border:2px solid white;
                box-shadow:0 2px 6px rgba(0,0,0,0.3);
              ">
                ${markerOrder++}
              </div>
            `,
            yAnchor: 0.5,
          }).setMap(map);
        });

        if (dayPath.length > 1) {
          new kakao.maps.Polyline({
            map,
            path: dayPath,
            strokeWeight: 4,
            strokeColor: dayColor,
            strokeOpacity: 0.8,
            strokeStyle: 'solid',
          });
        }
      });

      if (!bounds.isEmpty()) {
        map.setBounds(bounds);
      }
    });
  }, [points]);

  useEffect(() => {
    if ((window as typeof window & { kakao?: any }).kakao) {
      drawMap();
    }
  }, [drawMap]);

  if (!mapKey) {
    return (
      <div className={styles.aiPlanMapPlaceholder}>
        <MapPinned size={24} />
        <span>NEXT_PUBLIC_KAKAO_MAP_KEY 설정 후 코스 지도가 표시됩니다.</span>
      </div>
    );
  }

  if (points.length === 0) {
    return (
      <div className={styles.aiPlanMapPlaceholder}>
        <MapPinned size={24} />
        <span>장소 좌표가 응답에 포함되면 DAY별 코스 지도가 표시됩니다.</span>
      </div>
    );
  }

  return (
    <>
      <Script
        src={`//dapi.kakao.com/v2/maps/sdk.js?appkey=${mapKey}&autoload=false`}
        onLoad={drawMap}
      />
      <div ref={mapRef} className={styles.aiPlanKakaoMap} />
    </>
  );
}

function PlannerDetailModal({ planner, favorites, onClose, onComplete, onDelete, variant = 'detail' }: PlannerDetailModalProps) {
  const isCreateMode = variant === 'create';
  const makeTravelMetaFromPlannerDetails = (details: Record<string, PlannerPlaceDetail>) => (
    Object.fromEntries(
      Object.values(details)
        .filter((place) => place.contentId)
        .map((place) => [
          place.title,
          {
            id: place.contentId ?? 0,
            contentId: place.contentId ?? 0,
            name: place.title,
            source: '검색' as const,
            tab: normalizeFavoriteTab({ contentId: place.contentId ?? 0, title: place.title, categoryName: place.category ?? undefined }),
            type: normalizeFavoriteTab({ contentId: place.contentId ?? 0, title: place.title, categoryName: place.category ?? undefined }),
            region: place.region ?? planner.region,
            image: place.image ?? null,
            address: place.address ?? null,
            reason: place.description ?? null,
          },
        ]),
    )
  );
  const [isEditMode, setIsEditMode] = useState(isCreateMode);
  const [editTitle, setEditTitle] = useState(planner.title);
  const [editDescription, setEditDescription] = useState(planner.desc);
  const [isPublic, setIsPublic] = useState(planner.status === '공개');
  const [editDays, setEditDays] = useState<Planner['days']>(planner.days);
  const [editPeriod, setEditPeriod] = useState(planner.period);
  const [selectedRegions, setSelectedRegions] = useState<string[]>(
    planner.region && planner.region !== '지역 미선택'
      ? planner.region.split(',').map((region) => region.trim()).filter(Boolean)
      : [],
  );
  const [selectedThemas, setSelectedThemas] = useState<string[]>(planner.themas);
  const [scheduleModal, setScheduleModal] = useState<PlannerScheduleModal>(null);
  const [travelAddSource, setTravelAddSource] = useState<TravelAddSource>('찜 목록');
  const [travelKeywordFilter, setTravelKeywordFilter] = useState<TravelKeywordFilter>('전체');
  const [travelSearchKeyword, setTravelSearchKeyword] = useState('');
  const [plannerCandidates, setPlannerCandidates] = useState<TravelCandidate[]>([]);
  const [plannerCandidatesLoading, setPlannerCandidatesLoading] = useState(false);
  const [plannerCandidatesError, setPlannerCandidatesError] = useState('');
  const [placeMetaByName, setPlaceMetaByName] = useState<Record<string, TravelCandidate>>(() => makeTravelMetaFromPlannerDetails(planner.placeDetailsByName));
  const [placeDescriptions, setPlaceDescriptions] = useState<Record<string, string>>(() => (
    makePlannerPlaceDescriptions(planner.days, planner.placeDetailsByName)
  ));
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isDeletingPlanner, setIsDeletingPlanner] = useState(false);
  const [calendarStartDate, setCalendarStartDate] = useState('');
  const [calendarEndDate, setCalendarEndDate] = useState('');
  const [calendarMonthIndex, setCalendarMonthIndex] = useState(0);
  const calendarMonths: CalendarMonth[] = Array.from({ length: 8 }, (_, index) => createCalendarMonth(2026, index + 5));
  const currentCalendarMonth = calendarMonths[calendarMonthIndex];

  useEffect(() => {
    setEditTitle(planner.title);
    setEditDescription(planner.desc);
    setIsPublic(planner.status === '공개');
    setEditDays(planner.days);
    setEditPeriod(planner.period);
    setSelectedRegions(
      planner.region && planner.region !== '지역 미선택'
        ? planner.region.split(',').map((region) => region.trim()).filter(Boolean)
        : [],
    );
    setSelectedThemas(planner.themas);
    setPlaceMetaByName(makeTravelMetaFromPlannerDetails(planner.placeDetailsByName));
    setPlaceDescriptions(makePlannerPlaceDescriptions(planner.days, planner.placeDetailsByName));
  }, [planner]);

  const addDay = () => {
    const nextDay = `DAY ${editDays.length + 1}`;
    setEditDays([...editDays, [nextDay]]);
  };

  const deleteDay = (day: string) => {
    const lastDay = editDays[editDays.length - 1]?.[0];

    if (day !== lastDay || editDays.length <= 1) return;

    setEditDays(editDays.filter(([targetDay]) => targetDay !== day));
  };

  const addPlace = (day: string, place: TravelCandidate) => {
    setEditDays(editDays.map(([targetDay, ...places]) => (
      targetDay === day ? [targetDay, ...places, place.name] : [targetDay, ...places]
    )));
    setPlaceMetaByName((prevMeta) => ({
      ...prevMeta,
      [place.name]: place,
    }));
    setPlaceDescriptions((prevDescriptions) => ({
      ...prevDescriptions,
      [getPlannerPlaceDescriptionKey(day, place.name, place.contentId)]: '',
    }));
    setScheduleModal(null);
  };

  const deletePlace = (day: string, place: string) => {
    const contentId = placeMetaByName[place]?.contentId ?? planner.placeDetailsByName[place]?.contentId;

    setEditDays(editDays.map(([targetDay, ...places]) => {
      if (targetDay !== day) return [targetDay, ...places];

      const nextPlaces = places.filter((targetPlace) => targetPlace !== place);
      return [targetDay, ...nextPlaces];
    }));
    setPlaceDescriptions((prevDescriptions) => {
      const nextDescriptions = { ...prevDescriptions };
      delete nextDescriptions[getPlannerPlaceDescriptionKey(day, place, contentId)];
      return nextDescriptions;
    });
    setScheduleModal(null);
  };

  useEffect(() => {
    if (scheduleModal?.type !== 'addPlace' || travelAddSource === '찜 목록') return;

    const timerId = window.setTimeout(async () => {
      try {
        setPlannerCandidatesLoading(true);
        setPlannerCandidatesError('');
        const source = travelAddSource === 'AI추천' ? 'ai' : 'search';
        const category = travelKeywordFilter === '전체' ? '' : travelKeywordFilter;
        const keyword = travelSearchKeyword.trim();
        const regions = selectedRegions;

        const response = await axiosInstance.get<PlannerPlaceResponse | PlannerPlaceApiItem[]>('/mypage/planner/candidates', {
          params: travelAddSource === 'AI추천'
            ? { source }
            : {
                source,
                ...(category ? { category } : {}),
                ...(keyword ? { keyword } : {}),
                ...(regions.length > 0 ? { regions: regions.join(',') } : {}),
              },
        });
        const responseData = response.data;
        const list = Array.isArray(responseData)
          ? responseData
          : responseData.list ?? responseData.places ?? responseData.data ?? [];

        setPlannerCandidates(list.map((item) => normalizePlannerCandidate(item, travelAddSource)));
      } catch (error) {
        console.error('플래너 일정 후보 조회 실패', error);
        setPlannerCandidates([]);
        setPlannerCandidatesError('일정 후보를 불러오지 못했습니다.');
      } finally {
        setPlannerCandidatesLoading(false);
      }
    }, 250);

    return () => window.clearTimeout(timerId);
  }, [
    scheduleModal,
    travelAddSource,
    travelKeywordFilter,
    travelSearchKeyword,
    selectedRegions,
  ]);

  const addPlaceCandidates = travelAddSource === '찜 목록'
    ? favorites.map(normalizeFavoriteCandidate)
    : plannerCandidates;
  const filteredAddPlaceCandidates = addPlaceCandidates.filter((item) => {
    const matchesSource = item.source === travelAddSource;
    const matchesKeyword = travelKeywordFilter === '전체' || item.tab === travelKeywordFilter;
    const searchText = `${item.name} ${item.region} ${item.type}`.toLowerCase();

    return matchesSource && matchesKeyword && searchText.includes(travelSearchKeyword.trim().toLowerCase());
  });
  const toggleSelectedRegion = (region: string) => {
    setSelectedRegions((prevRegions) => (
      prevRegions.includes(region)
        ? prevRegions.filter((prevRegion) => prevRegion !== region)
        : [...prevRegions, region]
    ));
  };
  const toggleSelectedThema = (thema: string) => {
    setSelectedThemas((prevThemas) => (
      prevThemas.includes(thema)
        ? prevThemas.filter((prevThema) => prevThema !== thema)
        : [...prevThemas, thema]
    ));
  };
  const selectPeriodDate = (date: string) => {
    if (!calendarStartDate || calendarEndDate) {
      setCalendarStartDate(date);
      setCalendarEndDate('');
      return;
    }

    if (calendarStartDate === date) {
      setCalendarEndDate('');
      return;
    }

    setCalendarEndDate(date);
  };
  const applyCalendarPeriod = () => {
    if (!calendarStartDate) return;

    const nextPeriod = calendarEndDate ? `${calendarStartDate} - ${calendarEndDate}` : calendarStartDate;

    setEditPeriod(nextPeriod);
    setEditDays((prevDays) => makePlannerDaysByCount(getPlannerDayCountFromPeriod(nextPeriod), prevDays));
    setScheduleModal(null);
  };
  const isCalendarDateBetween = (date: string) => {
    if (!calendarStartDate || !calendarEndDate) return false;

    const current = new Date(date.slice(0, 10).replaceAll('.', '-')).getTime();
    const start = new Date(calendarStartDate.slice(0, 10).replaceAll('.', '-')).getTime();
    const end = new Date(calendarEndDate.slice(0, 10).replaceAll('.', '-')).getTime();

    return current > Math.min(start, end) && current < Math.max(start, end);
  };
  const buildPlannerPayload = (): PlannerSavePayload => {
    const { startDate, endDate } = parsePlannerPeriod(editPeriod);

    return {
      title: editTitle.trim(),
      description: editDescription.trim(),
      isPublic: isPublic ? 'Y' : 'N',
      status: 'Y',
      regions: selectedRegions,
      themas: normalizePlannerThemaCodeList(selectedThemas),
      startDate,
      endDate,
      days: editDays.map(([day, ...places], index) => ({
        dayNo: Number(day.replace(/[^0-9]/g, '')) || index + 1,
        places: places.map((place, placeIndex) => {
          const placeMeta = placeMetaByName[place];
          const placeDetail = planner.placeDetailsByName[place];
          const contentId = placeMeta?.contentId ?? placeDetail?.contentId ?? 0;
          const placeDescriptionKey = getPlannerPlaceDescriptionKey(day, place, contentId);

          return {
            visitOrder: placeIndex + 1,
            contentId,
            description: placeDescriptions[placeDescriptionKey]?.trim() ?? '',
          };
        }),
      })),
    };
  };
  const handleSavePlanner = async () => {
    if (!editTitle.trim()) return;
    const hasPlaceWithoutContentId = editDays.some(([, ...places]) => (
      places.some((place) => !(placeMetaByName[place]?.contentId ?? planner.placeDetailsByName[place]?.contentId))
    ));

    if (hasPlaceWithoutContentId) {
      window.alert('일정에 contentId가 없는 장소가 있습니다. 일정 추가 모달에서 장소를 다시 선택해주세요.');
      return;
    }

    const payload = buildPlannerPayload();
    console.log('플래너 저장 요청 payload', payload);
    await onComplete(payload, planner.id);
  };
  const handleDeletePlanner = async () => {
    if (!onDelete || planner.id === 0) return;

    try {
      setIsDeletingPlanner(true);
      await onDelete(planner.id);
    } finally {
      setIsDeletingPlanner(false);
      setShowDeleteConfirm(false);
    }
  };
  const routePoints: PlannerRoutePoint[] = editDays.flatMap(([day, ...places]) => (
    places
      .map((place, index) => {
        const detail = planner.placeDetailsByName[place];

        if (!detail || detail.mapX == null || detail.mapY == null) return null;

        return {
          day,
          title: place,
          order: index + 1,
          mapX: detail.mapX,
          mapY: detail.mapY,
        };
      })
      .filter((place): place is PlannerRoutePoint => Boolean(place))
  ));

  return (
    <div className={styles.modalOverlay}>
      <section className={`${styles.modal} ${styles.plannerModal}`}>
        <div className={styles.plannerModalHeader}>
          <h2>{isCreateMode ? '플래너 작성' : isEditMode ? '플래너 수정' : '플래너 상세보기'}</h2>
          <div className={styles.modalTopActions}>
            {isEditMode && (
              <label className={styles.visibilityToggle}>
                <span>플래너 공개</span>
                <input type="checkbox" checked={isPublic} onChange={(event) => setIsPublic(event.target.checked)} />
                <em aria-hidden="true" />
              </label>
            )}
            <button type="button" onClick={onClose}>닫기</button>
          </div>
        </div>

        {isEditMode ? (
          <div className={`${styles.detailHero} ${styles.detailHeroEditing}`}>
            <div className={styles.detailHeroMain}>
              <p>{isCreateMode ? '새 플래너' : `${isPublic ? '공개' : '비공개'} 플래너`}</p>
              <div className={styles.plannerEditHero}>
                <label>
                  <span>플래너명</span>
                  <input type="text" value={editTitle} onChange={(event) => setEditTitle(event.target.value)} />
                </label>
                <label>
                  <span>여행 기간</span>
                  <button
                    type="button"
                    className={styles.dateSelectButton}
                    onClick={() => {
                      const [startDate = '', endDate = ''] = editPeriod.split(' - ');
                      setCalendarStartDate(startDate === '날짜를 선택해주세요' ? '' : startDate);
                      setCalendarEndDate(endDate);
                      setScheduleModal({ type: 'calendar' });
                    }}
                  >
                    <CalendarDays size={16} />
                    {editPeriod}
                  </button>
                </label>
                <label>
                  <span>여행 지역</span>
                  <select
                    className={styles.regionSelectBox}
                    value=""
                    onChange={(event) => {
                      if (!event.target.value) return;
                      toggleSelectedRegion(event.target.value);
                    }}
                  >
                    <option value="">지역을 선택해주세요.</option>
                    {plannerRegionOptions.map((region) => (
                      <option key={region} value={region}>{region}</option>
                    ))}
                  </select>
                  {selectedRegions.length > 0 && (
                    <div className={styles.selectedRegionList}>
                      {selectedRegions.map((region) => (
                        <button key={region} type="button" onClick={() => toggleSelectedRegion(region)}>
                          {region}
                          <span aria-hidden="true">×</span>
                        </button>
                      ))}
                    </div>
                  )}
                </label>
                <label>
                  <span>여행 테마</span>
                  <select
                    className={styles.regionSelectBox}
                    value=""
                    onChange={(event) => {
                      if (!event.target.value) return;
                      toggleSelectedThema(event.target.value);
                    }}
                  >
                    <option value="">테마를 선택해주세요.</option>
                    {plannerThemaOptions.map((thema) => (
                      <option key={thema} value={thema}>{thema}</option>
                    ))}
                  </select>
                  {selectedThemas.length > 0 && (
                    <div className={styles.selectedRegionList}>
                      {selectedThemas.map((thema) => (
                        <button key={thema} type="button" onClick={() => toggleSelectedThema(thema)}>
                          {thema}
                          <span aria-hidden="true">×</span>
                        </button>
                      ))}
                    </div>
                  )}
                </label>
                <label>
                  <span>플래너 설명</span>
                  <textarea
                    value={editDescription}
                    onChange={(event) => setEditDescription(event.target.value)}
                    aria-label="플래너 설명 수정"
                    placeholder="플래너에 대한 간단한 설명을 입력하세요."
                  />
                </label>
              </div>
            </div>
            <PlannerRegionMap selectedRegions={selectedRegions} onSelectRegion={toggleSelectedRegion} />
          </div>
        ) : (
          <div className={styles.aiPlanHeaderCard}>
            <h1>{editTitle}</h1>
            <p>{editDescription || '등록된 플래너 설명이 없습니다.'}</p>
            {(planner.regions.length > 0 || planner.themas.length > 0) && (
              <div className={styles.plannerTagGroups}>
                {planner.regions.length > 0 && (
                  <ul className={styles.plannerTagList} aria-label="플래너 지역">
                    {planner.regions.map((region) => (
                      <li key={region} className={styles.plannerTag}>
                        <MapPin size={14} />
                        {region}
                      </li>
                    ))}
                  </ul>
                )}
                {planner.themas.length > 0 && (
                  <ul className={styles.plannerTagList} aria-label="플래너 테마">
                    {planner.themas.map((thema) => (
                      <li key={thema} className={styles.plannerTag}>
                        <Sparkles size={14} />
                        {thema}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>
        )}

        {isEditMode && (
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
            <strong>{isPublic ? '공개' : '비공개'}</strong>
            <span>공개 상태</span>
          </div>
          </div>
        )}

        {isEditMode ? (
          <div className={styles.dayList}>
            {editDays.map(([day, ...places], dayIndex) => {
              const canDeleteDay = editDays.length > 1 && dayIndex === editDays.length - 1;

              return (
              <article key={day} className={styles.dayCard}>
                <div className={styles.dayCardHeader}>
                  <strong>{day}</strong>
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
                </div>
                {places.map((place, index) => {
                  const placeMeta = placeMetaByName[place];
                  const placeDetail = planner.placeDetailsByName[place];
                  const placeImage = placeMeta?.image || placeDetail?.image || PLANNER_DEFAULT_IMAGE;
                  const placeDescriptionKey = getPlannerPlaceDescriptionKey(day, place, placeMeta?.contentId ?? placeDetail?.contentId);

                  return (
                    <div key={place} className={styles.dayPlace}>
                      <div className={`${styles.dayPlaceThumb} ${styles[`thumbTone${index % 4}`]}`}>
                        <img src={placeImage} alt={place} />
                      </div>
                      <div className={styles.dayPlaceInfo}>
                        <span className={styles.dayPlaceTitle}>{place}</span>
                        <textarea
                          value={placeDescriptions[placeDescriptionKey] ?? ''}
                          onChange={(event) => {
                            const nextDescription = event.target.value;
                            setPlaceDescriptions((prevDescriptions) => ({
                              ...prevDescriptions,
                              [placeDescriptionKey]: nextDescription,
                            }));
                          }}
                          maxLength={300}
                          aria-label={`${place} 일정 설명`}
                          placeholder="이 장소에서 할 일이나 참고할 내용을 입력하세요."
                        />
                      </div>
                      <button
                        type="button"
                        aria-label={`${place} 삭제`}
                        onClick={() => deletePlace(day, place)}
                      >
                        ×
                      </button>
                    </div>
                  );
                })} 
                {places.length === 0 && (
                  <div className={styles.emptyMiniState}>
                    <strong>등록된 일정이 없습니다.</strong>
                    <span>일정 추가를 눌러 DB에 저장할 장소를 선택할 수 있습니다.</span>
                  </div>
                )}
                <button
                  type="button"
                  className={styles.addSmallButton}
                  onClick={() => setScheduleModal({ type: 'addPlace', day })}
                >
                  <CirclePlus size={16} />
                  일정 추가
                </button>
              </article>
              );
            })}
          </div>
        ) : (
          <div className={styles.aiPlanMainContent}>
            <div className={styles.aiPlanItinerarySection}>
              {editDays.map(([day, ...places]) => (
                <section key={day} className={styles.aiPlanDayGroup}>
                  <div className={styles.aiPlanDayHeader}>
                    <span className={styles.aiPlanDayLabel}>{day}</span>
                  </div>

                  <div className={styles.aiPlanPlaceList}>
                    {places.map((place, index) => {
                      const placeDetail = planner.placeDetailsByName[place];
                      const placeImage = placeDetail?.image || PLANNER_DEFAULT_IMAGE;
                      const placeCategory = placeDetail?.category || getPlannerPlaceCategory(place);
                      const placeSummary = placeDetail?.description || placeDetail?.address || '상세 장소 정보는 백엔드 상세 API 응답에 포함되면 표시됩니다.';
                      const placeContentId = placeDetail?.contentId;

                      return (
                        <article key={`${day}-${place}`} className={styles.aiPlanPlaceItem}>
                          <div className={styles.aiPlanCategoryIcon}>
                            <MapPinned size={18} />
                            {index + 1}번째 장소 · {placeCategory}
                          </div>

                          <button
                            type="button"
                            className={styles.aiPlanPlaceCard}
                            disabled={!placeContentId}
                            onClick={() => {
                              if (!placeContentId) return;
                              window.location.href = `/travel/${placeContentId}`;
                            }}
                          >
                            <img src={placeImage} alt={place} />
                            <div className={styles.aiPlanPlaceInfo}>
                              <h4>
                                {place}
                              </h4>
                              <p>{placeSummary}</p>
                              <div className={styles.aiPlanPlaceMeta}>
                                {placeDetail?.category && <span>{placeDetail.category}</span>}
                                {placeDetail?.region && <span>{placeDetail.region}</span>}
                              </div>
                            </div>
                          </button>
                        </article>
                      );
                    })}

                    {places.length === 0 && (
                      <div className={styles.emptyMiniState}>
                        <strong>등록된 일정이 없습니다.</strong>
                        <span>수정하기를 눌러 DAY별 장소를 추가할 수 있습니다.</span>
                      </div>
                    )}
                  </div>
                </section>
              ))}
            </div>

            <aside className={styles.aiPlanSidebar}>
              <div className={styles.aiPlanSideCard}>
                <h3 className={styles.aiPlanSideTitle}>코스 지도</h3>
                <PlannerKakaoMap points={routePoints} />
              </div>

              <div className={styles.aiPlanSideCard}>
                <h3 className={styles.aiPlanSideTitle}>코스 정보</h3>
                <p>총 {editDays.length}일 일정</p>
                <p>{editDays.reduce((sum, [, ...places]) => sum + places.length, 0)}개 장소</p>
                <p>{selectedRegions.length > 0 ? selectedRegions.join(', ') : '지역 미선택'}</p>
              </div>

              <div className={styles.aiPlanSideCard}>
                <h3 className={styles.aiPlanSideTitle}>DAY 구성</h3>
                <div className={styles.aiPlanLegend}>
                  {editDays.map(([day], index) => (
                    <span key={day}>
                      <i className={styles[`aiPlanLegendTone${index % 4}`]} />
                      {day}
                    </span>
                  ))}
                </div>
              </div>

              <div className={styles.aiPlanTipBox}>
                <h4>
                  <Star size={16} />
                  나의 플래너 활용 팁
                </h4>
                <ul>
                  <li>저장된 플래너는 같은 상세 화면에서 확인합니다.</li>
                  <li>수정하기를 누르면 같은 모달에서 일정과 공개 여부를 편집합니다.</li>
                </ul>
              </div>
            </aside>
          </div>
        )}

        <div className={styles.modalBottomActions}>
          {!isCreateMode && !isEditMode && onDelete && (
            <button
              type="button"
              className={styles.dangerButton}
              onClick={() => setShowDeleteConfirm(true)}
            >
              삭제
            </button>
          )}
          {isEditMode && !isCreateMode && (
            <button type="button" className={styles.secondaryButton} onClick={() => setIsEditMode(false)}>
              상세보기로 돌아가기
            </button>
          )}
          <button
            type="button"
            className={styles.primaryButton}
            onClick={isEditMode ? handleSavePlanner : () => setIsEditMode(true)}
            disabled={isEditMode && !editTitle.trim()}
          >
          {isCreateMode ? '작성완료' : isEditMode ? '수정완료' : '수정하기'}
          </button>
        </div>

        {showDeleteConfirm && (
          <div className={styles.innerModalOverlay}>
            <section className={`${styles.innerModal} ${styles.confirmModal}`}>
              <div className={styles.panelHeader}>
                <h2>플래너 삭제</h2>
                <button type="button" onClick={() => setShowDeleteConfirm(false)} disabled={isDeletingPlanner}>닫기</button>
              </div>
              <p>
                이 플래너를 삭제하시겠습니까?
                <br />
                삭제된 플래너는 마이페이지 목록에서 보이지 않습니다.
              </p>
              <div className={styles.modalBottomActions}>
                <button
                  type="button"
                  className={styles.secondaryButton}
                  onClick={() => setShowDeleteConfirm(false)}
                  disabled={isDeletingPlanner}
                >
                  취소
                </button>
                <button
                  type="button"
                  className={styles.dangerButton}
                  onClick={handleDeletePlanner}
                  disabled={isDeletingPlanner}
                >
                  {isDeletingPlanner ? '삭제 중' : '삭제'}
                </button>
              </div>
            </section>
          </div>
        )}

        {scheduleModal && (
          <div className={styles.innerModalOverlay}>
            <section className={styles.innerModal}>
              <div className={styles.panelHeader}>
                <h2>
                  {scheduleModal.type === 'calendar' && '여행 기간 선택'}
                  {scheduleModal.type === 'addPlace' && '일정 추가'}
                </h2>
                <button type="button" onClick={() => setScheduleModal(null)}>닫기</button>
              </div>

              {scheduleModal.type === 'calendar' && (
                <>
                  <p className={styles.modalHelpText}>시작일을 먼저 선택하고, 종료일을 선택한 뒤 적용하세요. 하루 일정이면 시작일만 선택하면 됩니다.</p>
                  <div className={styles.calendarMonthBar}>
                    <button
                      type="button"
                      onClick={() => setCalendarMonthIndex(Math.max(calendarMonthIndex - 1, 0))}
                      disabled={calendarMonthIndex === 0}
                    >
                      이전
                    </button>
                    <select
                      value={calendarMonthIndex}
                      onChange={(event) => setCalendarMonthIndex(Number(event.target.value))}
                      aria-label="달력 월 선택"
                    >
                      {calendarMonths.map((month, index) => (
                        <option key={month.label} value={index}>
                          {month.label}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => setCalendarMonthIndex(Math.min(calendarMonthIndex + 1, calendarMonths.length - 1))}
                      disabled={calendarMonthIndex === calendarMonths.length - 1}
                    >
                      다음
                    </button>
                  </div>
                  <div className={styles.periodSummary}>
                    <div>
                      <span>시작일</span>
                      <strong>{calendarStartDate || '선택 전'}</strong>
                    </div>
                    <div>
                      <span>종료일</span>
                      <strong>{calendarEndDate || '선택 전'}</strong>
                    </div>
                  </div>
                  <div className={styles.weekHeader} aria-hidden="true">
                    {calendarWeekNames.map((week) => (
                      <span
                        key={week}
                        className={week === '일' ? styles.sundayText : week === '토' ? styles.saturdayText : ''}
                      >
                        {week}
                      </span>
                    ))}
                  </div>
                  <div className={styles.calendarGrid}>
                    {currentCalendarMonth.dates.map((date, index) => {
                      if (!date) return <div key={`blank-${index}`} className={styles.calendarBlank} aria-hidden="true" />;

                      const dayNumber = date.match(/\.(\d{2})\(/)?.[1] ?? date;
                      const dayName = date.match(/\((.)\)/)?.[1] ?? '';
                      const isStart = calendarStartDate === date;
                      const isEnd = calendarEndDate === date;
                      const isBetween = isCalendarDateBetween(date);
                      const isSunday = dayName === '일';
                      const isSaturday = dayName === '토';

                      return (
                        <button
                          key={date}
                          type="button"
                          className={`${isSunday ? styles.holidayDate : ''} ${isSaturday ? styles.saturdayDate : ''} ${isBetween ? styles.selectedBetweenDate : ''} ${isStart ? styles.selectedStartDate : ''} ${isEnd ? styles.selectedEndDate : ''}`}
                          onClick={() => selectPeriodDate(date)}
                        >
                          <strong>{dayNumber}</strong>
                          <span>{dayName}</span>
                          {isStart && <em>시작</em>}
                          {isEnd && <em>종료</em>}
                        </button>
                      );
                    })}
                  </div>
                  <div className={styles.calendarActions}>
                    <button
                      type="button"
                      className={styles.secondaryButton}
                      onClick={() => {
                        setCalendarStartDate('');
                        setCalendarEndDate('');
                      }}
                    >
                      초기화
                    </button>
                    <button
                      type="button"
                      className={styles.primaryButton}
                      onClick={applyCalendarPeriod}
                      disabled={!calendarStartDate}
                    >
                      기간 적용
                    </button>
                  </div>
                </>
              )}

              {scheduleModal.type === 'addPlace' && (
                <>
                  <div className={styles.travelOptionTabs} aria-label="일정 추가 옵션">
                    {(['찜 목록', '검색', 'AI추천'] as TravelAddSource[]).map((source) => (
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
                    {plannerCandidatesError && (
                      <div className={styles.emptyMiniState}>
                        <strong>{plannerCandidatesError}</strong>
                        <span>백엔드 일정 후보 API와 로그인 토큰 상태를 확인해주세요.</span>
                      </div>
                    )}

                    {plannerCandidatesLoading && (
                      <div className={styles.emptyMiniState}>
                        <strong>일정 후보를 불러오는 중입니다.</strong>
                        <span>{travelAddSource === 'AI추천' ? '선택한 지역과 조건에 맞는 추천 장소를 조회하고 있습니다.' : '관광지, 숙소, 식당, 행사 데이터를 조회하고 있습니다.'}</span>
                      </div>
                    )}

                    {!plannerCandidatesLoading && !plannerCandidatesError && filteredAddPlaceCandidates.map((item) => {
                      const image = item.image || getFavoriteImageSrc({ ...item, title: item.name, firstImage: item.image, savedAt: '', memo: item.address ?? '' });
                      const address = item.address || '';

                      return (
                        <button
                          key={`${item.source}-${item.contentId}`}
                          type="button"
                          className={styles.candidatePlaceCard}
                          onClick={() => addPlace(scheduleModal.day, item)}
                        >
                          <img src={image} alt={item.name} />
                          <span>
                            <strong>{item.name}</strong>
                            <small>{address || '주소 정보가 없습니다.'}</small>
                          </span>
                        </button>
                      );
                    })}

                    {!plannerCandidatesLoading && !plannerCandidatesError && filteredAddPlaceCandidates.length === 0 && (
                      <div className={styles.emptyMiniState}>
                        <strong>검색 결과가 없습니다.</strong>
                        <span>
                          {travelAddSource === '찜 목록'
                            ? '관심 목록에 저장한 장소가 없거나 조건에 맞는 항목이 없습니다.'
                            : travelAddSource === 'AI추천'
                              ? '추천 조건에 맞는 장소가 없습니다. 지역이나 키워드를 변경해주세요.'
                              : '다른 검색어를 입력하거나 옵션을 변경해주세요.'}
                        </span>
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
        ['신고내역 상태는 어떻게 구분되나요?', '신고내역은 전체, 접수완료, 처리완료, 신고거절 상태로 구분됩니다. 사용자는 본인이 신고한 내용의 처리 흐름을 확인할 수 있습니다.'],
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
  const [statusFilter, setStatusFilter] = useState<ReportStatusFilter>('ALL');
  const reportStatusTabs: { label: string; value: ReportStatusFilter }[] = [
    { label: '전체', value: 'ALL' },
    { label: '접수완료', value: 'PENDING' },
    { label: '처리완료', value: 'ACCEPTED' },
    { label: '신고거절', value: 'REJECTED' },
  ];
  const filteredReports = reports.filter((report) => statusFilter === 'ALL' || report.reportStatus === statusFilter);

  return (
    <section className={styles.panel}>
      <div className={styles.panelHeader}>
        <h2>나의 신고내역</h2>
      </div>

      <div className={styles.reportSummaryGrid}>
        {reportStatusTabs.map((tab) => (
          <button
            key={tab.value}
            type="button"
            className={statusFilter === tab.value ? styles.activeReportSummary : ''}
            onClick={() => setStatusFilter(tab.value)}
          >
            <strong>
              {tab.value === 'ALL' ? reports.length : reports.filter((report) => report.reportStatus === tab.value).length}
            </strong>
            <span>{tab.label}</span>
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
              <em className={`${styles.reportStatus} ${styles[`status${report.reportStatus}`]}`}>{report.reportStatusName}</em>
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
  const router = useRouter();
  const [isAgreed, setIsAgreed] = useState(false);
  const [toast, setToast] = useState<ToastState>(null);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [isWithdrawing, setIsWithdrawing] = useState(false);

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

  const handleWithdrawConfirmWithApi = async () => {
    if (isWithdrawing) return;

    try {
      setIsWithdrawing(true);
      const response = await axiosInstance.delete<WithdrawResponse>('/mypage/member');

      if (response.data.success === false) {
        throw new Error(response.data.message || '회원탈퇴 처리에 실패했습니다.');
      }

      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      window.dispatchEvent(new Event('tokenUpdated'));

      setShowConfirmModal(false);
      showToast({
        type: 'success',
        message: response.data.message || '회원탈퇴가 완료되었습니다.',
      });

      const redirectUrl = response.data.redirectUrl || '/';

      window.setTimeout(() => {
        if (/^https?:\/\//.test(redirectUrl)) {
          window.location.href = redirectUrl;
          return;
        }

        router.push(redirectUrl);
      }, 700);
    } catch (error) {
      console.error('회원탈퇴 실패', error);
      showToast({
        type: 'error',
        message: error instanceof Error ? error.message : '회원탈퇴 처리 중 오류가 발생했습니다.',
      });
    } finally {
      setIsWithdrawing(false);
    }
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
              <button type="button" className={styles.backButton} onClick={handleWithdrawConfirmWithApi} disabled={isWithdrawing}>
                {isWithdrawing ? '처리 중...' : '탈퇴 진행'}
              </button>
              <button type="button" className={styles.secondaryButton} onClick={() => setShowConfirmModal(false)} disabled={isWithdrawing}>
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
