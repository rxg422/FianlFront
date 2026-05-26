'use client';

import { useEffect, useState } from 'react';
import axios from 'axios';
import styles from '@/app/AdminPage/AdminPage.module.css';
import { Search } from 'lucide-react';

interface PlaceListItem {
  contentId: number;
  title: string;
  addr1: string;
  firstImage: string | null;
  imageCount: number;
  reviewImageCount: number;
}

interface AdminPlacesProps {
  onDetail: (contentId: number, title: string) => void;
}

export default function AdminPlaces({ onDetail }: AdminPlacesProps) {
  const [places, setPlaces] = useState<PlaceListItem[]>([]);
  const API_URL = process.env.NEXT_PUBLIC_API_BASE_URL?.replace('/api', '') ?? 'http://localhost:8081';
  const [loading, setLoading] = useState(true);
  const [keyword, setKeyword] = useState('');
  const [noImageOnly, setNoImageOnly] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const PAGE_SIZE = 10;

  const fetchPlaces = async (kw: string, noImg: boolean) => {
    const token = localStorage.getItem('accessToken');
    setLoading(true);
    try {
      const res = await axios.get('/api/admin/places', {
        headers: { Authorization: `Bearer ${token}` },
        params: {
          keyword: kw || undefined,
          noImageOnly: noImg
        }
      });
      setPlaces(res.data);
      setCurrentPage(1);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlaces('', false);
  }, []);

  const handleSearch = () => fetchPlaces(keyword, noImageOnly);

  const handleNoImageToggle = () => {
    const next = !noImageOnly;
    setNoImageOnly(next);
    fetchPlaces(keyword, next);
  };

  const totalPages = Math.max(1, Math.ceil(places.length / PAGE_SIZE));
  const paged = places.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  return (
    <div className={styles.contentSection}>
      <h2>여행지 이미지 관리</h2>

      <div className={styles.filterBar}>
        <div className={styles.searchInputWrap}>
          <input
            type="text"
            className={styles.filterSearchBox}
            placeholder="여행지명, 지역 검색"
            value={keyword}
            onChange={e => setKeyword(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSearch()}
          />
          <button className={styles.searchIconBtn} onClick={handleSearch}>
            <Search size={16} />
          </button>
        </div>
        <label className={styles.checkLabel}>
          <input
            type="checkbox"
            checked={noImageOnly}
            onChange={handleNoImageToggle}
          />
          이미지 없는 여행지만 보기
        </label>
      </div>

      {loading ? (
        <div className={styles.emptyState}>로딩 중...</div>
      ) : (
        <>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>여행지</th>
                <th>주소</th>
                <th>대표이미지</th>
                <th>등록된 이미지</th>
                <th>리뷰 이미지</th>
                <th>작업</th>
              </tr>
            </thead>
            <tbody>
              {paged.map(place => (
                <tr key={place.contentId}>
                  <td>
                    <div className={styles.ellipsisLg}>{place.title}</div>
                  </td>
                  <td>
                    <div className={styles.ellipsis}>{place.addr1}</div>
                  </td>
                  <td>
                    {place.firstImage ? (
  <img
    src={place.firstImage.startsWith('/uploads') 
      ? `${API_URL}${place.firstImage}` 
      : place.firstImage}
    alt={place.title}
    className={styles.placeThumb}
  />
) : (
  <span className={`${styles.status} ${styles['반려됨']}`}>없음</span>
)}
                  </td>
                  <td>{place.imageCount}장</td>
                  <td>
                    {place.reviewImageCount > 0 ? (
                      <span className={`${styles.status} ${styles['처리됨']}`}>
                        {place.reviewImageCount}장
                      </span>
                    ) : (
                      <span className={styles.status}>0장</span>
                    )}
                  </td>
                  <td>
                    <button
                      className={styles.actionBtn}
                      onClick={() => onDetail(place.contentId, place.title)}
                    >
                      이미지 관리
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {places.length === 0 && (
            <div className={styles.emptyState}>여행지가 없습니다.</div>
          )}

          {totalPages > 1 && (
            <div className={styles.pagination}>
              <button onClick={() => setCurrentPage(1)} disabled={currentPage === 1}>«</button>
              <button onClick={() => setCurrentPage(p => Math.max(p - 1, 1))} disabled={currentPage === 1}>‹</button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                <button
                  key={page}
                  className={currentPage === page ? styles.currentPage : ''}
                  onClick={() => setCurrentPage(page)}
                >
                  {page}
                </button>
              ))}
              <button onClick={() => setCurrentPage(p => Math.min(p + 1, totalPages))} disabled={currentPage === totalPages}>›</button>
              <button onClick={() => setCurrentPage(totalPages)} disabled={currentPage === totalPages}>»</button>
            </div>
          )}
        </>
      )}
    </div>
  );
}