'use client';

import { useEffect, useState } from 'react';
import axios from 'axios';
import styles from '@/app/AdminPage/AdminPage.module.css';
import { Search } from 'lucide-react';

interface PlaceSearchItem {
  contentId: number;
  title: string;
  addr1: string;
  firstImage: string | null;
}

interface AdminCoursePlaceSearchProps {
  onSelect: (place: PlaceSearchItem) => void;
  onClose: () => void;
}

const CATEGORIES = [
  { label: '전체', value: null },
  { label: '관광지', value: 1 },
  { label: '음식점', value: 2 },
  { label: '축제', value: 3 },
  { label: '숙소', value: 4 },
];

export default function AdminCoursePlaceSearch({ onSelect, onClose }: AdminCoursePlaceSearchProps) {
  const [keyword, setKeyword] = useState('');
  const [categoryId, setCategoryId] = useState<number | null>(null);
  const [results, setResults] = useState<PlaceSearchItem[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchPlaces = async (kw: string, catId: number | null) => {
    const token = localStorage.getItem('accessToken');
    setLoading(true);
    try {
      const params: Record<string, string> = {};
      if (kw.trim()) params.keyword = kw.trim();
      if (catId !== null) params.categoryId = String(catId);
      const res = await axios.get('/api/admin/courses/places/search', {
        headers: { Authorization: `Bearer ${token}` },
        params
      });
      setResults(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // 처음 열면 전체 목록 바로 로드
  useEffect(() => {
    fetchPlaces('', null);
  }, []);

  const handleKeywordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
  setKeyword(e.target.value);
};

  const handleCategoryChange = (catId: number | null) => {
    setCategoryId(catId);
    fetchPlaces(keyword, catId);
  };
  const handleSearch = () => {
  fetchPlaces(keyword, categoryId);
};

  return (
    <div className={styles.modalOverlay}>
      <div className={styles.modal}>
        <div className={styles.modalHeader}>
          <h3>여행지 검색</h3>
          <button className={styles.btnDefault} onClick={onClose}>닫기</button>
        </div>

        {/* 카테고리 필터 */}
        <div className={styles.categoryTabs}>
          {CATEGORIES.map(cat => (
            <button
              key={cat.label}
              className={`${styles.categoryTab} ${categoryId === cat.value ? styles.categoryTabActive : ''}`}
              onClick={() => handleCategoryChange(cat.value)}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* 검색창 */}
        <div className={styles.searchInputWrap}>
  <input
    type="text"
    className={styles.filterSearchBox}
    placeholder="여행지명, 지역 검색"
    value={keyword}
    onChange={handleKeywordChange}
    onKeyDown={e => e.key === 'Enter' && handleSearch()}
  />
 <button className={styles.searchIconBtn} onClick={handleSearch}>
  <Search size={16} />
</button>
</div>

        {/* 결과 목록 */}
        <div className={styles.placeSearchList}>
          {loading && <div className={styles.emptyState}>불러오는 중...</div>}
          {!loading && results.length === 0 && (
            <div className={styles.emptyState}>검색 결과가 없습니다.</div>
          )}
          {!loading && results.map(place => (
            <div
              key={place.contentId}
              className={styles.placeSearchItem}
              onClick={() => onSelect(place)}
            >
              {place.firstImage ? (
                <img src={place.firstImage} alt={place.title} className={styles.placeSearchThumb} />
              ) : (
                <div className={styles.placeSearchThumbEmpty} />
              )}
              <div>
                <strong>{place.title}</strong>
                <p>{place.addr1}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}