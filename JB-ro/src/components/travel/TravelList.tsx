"use client";

import styles from "./TravelList.module.css";
import {
  Search,
  Heart,
  Grid2X2,
  Landmark,
  Bed,
  Utensils,
  PartyPopper,
  MapPin,
  Building2,
} from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import LoginModal from "@/components/LoginModal/LoginModal";
import api from "@/utils/api";

type TravelCategory = "관광지" | "숙소" | "음식점" | "축제";
type SortType = "popular" | "latest";

interface TravelItem {
  contentId: number;
  contentTypeId: number;
  categoryId: number;
  categoryName: TravelCategory;
  title: string;
  firstImage: string;
  firstImage2?: string;
  addr1: string;
  addr2?: string;
  mapX?: number;
  mapY?: number;
  favoriteCount: number;
  likedYn: "Y" | "N";
  reviewCount: number;
}

interface TravelListResponse {
  list: TravelItem[];
  totalCount: number;
  currentPage: number;
  limit: number;
}

const API_URL = process.env.NEXT_PUBLIC_API_BASE_URL?.replace('/api', '') ?? 'http://localhost:8081';

const categories = [
  { label: "전체", categoryId: null, icon: Grid2X2 },
  { label: "관광지", categoryId: 1, icon: Landmark },
  { label: "음식점", categoryId: 2, icon: Utensils },
  { label: "축제", categoryId: 3, icon: PartyPopper },
  { label: "숙소", categoryId: 4, icon: Bed },
];

const regions = [
  { label: "전체 지역", regionCd: null },
  { label: "전주", regionCd: 110 },
  { label: "군산", regionCd: 130 },
  { label: "익산", regionCd: 140 },
  { label: "정읍", regionCd: 180 },
  { label: "남원", regionCd: 190 },
  { label: "김제", regionCd: 210 },
  { label: "고창", regionCd: 790 },
  { label: "부안", regionCd: 800 },
  { label: "완주", regionCd: 710 },
  { label: "무주", regionCd: 730 },
  { label: "임실", regionCd: 750 },
];

const ITEMS_PER_PAGE = 25;

export default function TravelList() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const selectedCategoryId = searchParams.get("categoryId");
  const selectedRegion = searchParams.get("region") || "";
  const selectedSort = (searchParams.get("sort") as SortType) || "popular";
  const currentPage = Number(searchParams.get("page") || "1");

  const [keyword, setKeyword] = useState("");
  const [items, setItems] = useState<TravelItem[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [userId, setUserId] = useState<number | null>(null);

  useEffect(() => {
    const token = localStorage.getItem("accessToken");
    if (!token) {
      setUserId(0);
      return;
    }
    try {
      const base64 = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
      const payload = JSON.parse(
        decodeURIComponent(
          atob(base64).split("").map(c => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2)).join("")
        )
      );
      setUserId(payload.memberId);
    } catch { setUserId(0); }
  }, []);

  const selectedCategoryLabel = useMemo(() => {
    const found = categories.find(
      (item) => String(item.categoryId) === selectedCategoryId
    );
    return found ? found.label : "전체";
  }, [selectedCategoryId]);

  const movePage = ({
    categoryId = selectedCategoryId,
    region = selectedRegion,
    sort = selectedSort,
    page = 1,
  }: {
    categoryId?: string | null;
    region?: string;
    sort?: SortType;
    page?: number;
  }) => {
    const params = new URLSearchParams();
    if (categoryId) params.set("categoryId", categoryId);
    if (region) params.set("region", region);
    if (sort !== "popular") params.set("sort", sort);
    if (page !== 1) params.set("page", String(page));

    const query = params.toString();
    router.push(query ? `/travel?${query}` : "/travel");
  };

  const fetchTravelList = async () => {
    const params = new URLSearchParams();

    if (selectedCategoryId) params.set("categoryId", selectedCategoryId);
    if (keyword.trim()) params.set("keyword", keyword.trim());
    if (selectedSort) params.set("sort", selectedSort);
    if (selectedRegion) params.set("regionCd", selectedRegion);
    params.set("page", String(currentPage));
    params.set("limit", String(ITEMS_PER_PAGE));
    if (userId !== null && userId !== 0) params.set("userId", String(userId));

    try {
      const response = await api.get(`/api/tourList?${params}`);
      const data: TravelListResponse = response.data;
      setItems(data.list);
      setTotalCount(data.totalCount);
    } catch (error) {
      console.error(error);
      setItems([]);
      setTotalCount(0);
    }
  };

  useEffect(() => {
    if (userId === null) return;
    fetchTravelList();
  }, [selectedCategoryId, selectedSort, selectedRegion, currentPage, userId]);

  const handleSearch = () => {
    fetchTravelList();
  };

  const toggleLike = async (contentId: number) => {
    if (!userId) {
      setIsLoginModalOpen(true);
      return;
    }

    try {
      const token = localStorage.getItem("accessToken");
      const response = await api.post(
        `/api/tourList/favorite/${contentId}`,
        null,
        { headers: token ? { Authorization: `Bearer ${token}` } : {} }
      );

      const result = response.data;

      setItems((prev) =>
        prev.map((item) => {
          if (item.contentId !== contentId) return item;
          const isInsert = result === "INSERT";
          return {
            ...item,
            likedYn: isInsert ? "Y" : "N",
            favoriteCount: isInsert
              ? item.favoriteCount + 1
              : Math.max(item.favoriteCount - 1, 0),
          };
        })
      );
    } catch (error: any) {
      if (error.response?.status === 401) {
        setIsLoginModalOpen(true);
        return;
      }
      console.error(error);
      alert("찜 처리 중 오류가 발생했습니다.");
    }
  };

  const getBadgeClass = (category: TravelCategory) => {
    if (category === "관광지") return styles.attraction;
    if (category === "숙소") return styles.hotel;
    if (category === "음식점") return styles.food;
    return styles.festival;
  };

  const getImageSrc = (item: TravelItem) => {
    if (item.firstImage && item.firstImage.trim() !== "") {
      return item.firstImage.startsWith('/uploads')
        ? `${API_URL}${item.firstImage}`
        : item.firstImage;
    }
    if (item.categoryName === "관광지") return "/travel/no-image-attraction.png";
    if (item.categoryName === "음식점") return "/travel/no-image-food.png";
    if (item.categoryName === "축제") return "/travel/no-image-festival.png";
    return "/travel/no-image-hotel.png";
  };

  const totalPage = Math.ceil(totalCount / ITEMS_PER_PAGE);
  const safeCurrentPage = totalPage === 0 ? 1 : Math.min(currentPage, totalPage);

  return (
    <>
      <main className={styles.page}>
        <aside className={styles.sidebar}>
          <section>
            <h3>카테고리</h3>
            {categories.map(({ label, categoryId, icon: Icon }) => (
              <button
                key={label}
                type="button"
                onClick={() =>
                  movePage({
                    categoryId: categoryId === null ? null : String(categoryId),
                    page: 1,
                  })
                }
                className={`${styles.sideBtn} ${
                  selectedCategoryLabel === label
                    ? label === "전체"
                      ? styles.active
                      : label === "관광지"
                      ? styles.attractionBtn
                      : label === "숙소"
                      ? styles.hotelBtn
                      : label === "음식점"
                      ? styles.foodBtn
                      : styles.festivalBtn
                    : ""
                }`}
              >
                <Icon size={18} />
                {label}
              </button>
            ))}
          </section>

          <section>
            <h3>지역 선택</h3>
            {regions.map(({ label, regionCd }) => (
              <button
                key={label}
                type="button"
                onClick={() =>
                  movePage({
                    region: regionCd !== null ? String(regionCd) : "",
                    page: 1,
                  })
                }
                className={`${styles.regionBtn} ${
                  selectedRegion === (regionCd !== null ? String(regionCd) : "")
                    ? styles.activeRegion
                    : ""
                }`}
              >
                {regionCd === null ? <MapPin size={15} /> : <Building2 size={14} />}
                {label}
              </button>
            ))}
          </section>

          <section>
            <h3>정렬</h3>
            <select
              className={styles.sortBox}
              value={selectedSort}
              onChange={(e) =>
                movePage({ sort: e.target.value as SortType, page: 1 })
              }
            >
              <option value="popular">인기순</option>
              <option value="latest">최신순</option>
            </select>
          </section>
        </aside>

        <section className={styles.content}>
          <div className={styles.searchBox}>
            <input
              type="text"
              placeholder="어디로 떠나고 싶으세요?"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleSearch();
              }}
            />
            <button type="button" onClick={handleSearch}>
              <Search size={22} />
            </button>
          </div>

          <div className={styles.topBar}>
            <h2>
              {selectedCategoryLabel} 목록
              <span>총 {totalCount}건</span>
            </h2>
            <div className={styles.sortArea}>
              <span>정렬</span>
              <select
                value={selectedSort}
                onChange={(e) =>
                  movePage({ sort: e.target.value as SortType, page: 1 })
                }
              >
                <option value="popular">인기순</option>
                <option value="latest">최신순</option>
              </select>
              <button
                type="button"
                className={styles.resetBtn}
                onClick={() => {
                  setKeyword("");
                  router.push("/travel");
                }}
              >
                초기화
              </button>
            </div>
          </div>

          <div className={styles.grid}>
            {items.map((item) => {
              const isLiked = item.likedYn === "Y";
              return (
                <article
                  key={item.contentId}
                  className={styles.card}
                  onClick={() => router.push(`/travel/${item.contentId}`)}
                >
                  <div className={styles.imageWrap}>
                    <img
                      src={getImageSrc(item)}
                      alt={item.title}
                    />
                    <button
                      type="button"
                      className={styles.heartBtn}
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleLike(item.contentId);
                      }}
                    >
                      <Heart
                        size={25}
                        strokeWidth={2.4}
                        fill={isLiked ? "#ff4d6d" : "transparent"}
                        color="#ff4d6d"
                      />
                    </button>
                  </div>

                  <div className={styles.cardBody}>
                    <h3>{item.title}</h3>
                    <p>{item.addr1}</p>
                    <span
                      className={`${styles.badge} ${getBadgeClass(item.categoryName)}`}
                    >
                      {item.categoryName}
                    </span>
                    <div className={styles.cardMeta}>
                      <span>♡ {item.favoriteCount}</span>
                      <span>리뷰 {item.reviewCount}</span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {items.length === 0 && (
            <p className={styles.emptyText}>조회된 여행지가 없습니다.</p>
          )}

          <div className={styles.pagination}>
            <button
              type="button"
              disabled={safeCurrentPage === 1}
              onClick={() => movePage({ page: 1 })}
            >
              ≪
            </button>
            <button
              type="button"
              disabled={safeCurrentPage === 1}
              onClick={() => movePage({ page: safeCurrentPage - 1 })}
            >
              ‹
            </button>

            {(() => {
              const pageGroupSize = 7;
              const currentGroup = Math.ceil(safeCurrentPage / pageGroupSize);
              const startPage = (currentGroup - 1) * pageGroupSize + 1;
              const endPage = Math.min(startPage + pageGroupSize - 1, totalPage);
              return Array.from(
                { length: endPage - startPage + 1 },
                (_, i) => startPage + i
              ).map((page) => (
                <button
                  key={page}
                  type="button"
                  onClick={() => movePage({ page })}
                  className={safeCurrentPage === page ? styles.current : ""}
                >
                  {page}
                </button>
              ));
            })()}

            <button
              type="button"
              disabled={safeCurrentPage === totalPage || totalPage === 0}
              onClick={() => movePage({ page: safeCurrentPage + 1 })}
            >
              ›
            </button>
            <button
              type="button"
              disabled={safeCurrentPage === totalPage || totalPage === 0}
              onClick={() => movePage({ page: totalPage })}
            >
              ≫
            </button>
          </div>
        </section>
      </main>

      <LoginModal
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
      />
    </>
  );
}