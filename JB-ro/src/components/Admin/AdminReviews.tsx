'use client';

import { useEffect, useState } from 'react';
import axios from 'axios';
import styles from '@/app/AdminPage/AdminPage.module.css';

interface ReviewListItem {
  reviewId: number;
  writerNickname: string;
  placeTitle: string;
  content: string;
  reviewImage: string | null;
  reviewActive: string;
  createdAt: string;
}

interface AdminReviewsProps {
  onDetail: (reviewId: number) => void;
}

export default function AdminReviews({ onDetail }: AdminReviewsProps) {
  const [reviews, setReviews] = useState<ReviewListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('전체');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [keyword, setKeyword] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const PAGE_SIZE = 10;

  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    axios.get('/api/admin/reviews', {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => setReviews(res.data))
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const handleHide = async (reviewId: number, e: React.MouseEvent) => {
    e.stopPropagation();
    const token = localStorage.getItem('accessToken');
    await axios.patch(`/api/admin/reviews/${reviewId}/hide`, {}, {
      headers: { Authorization: `Bearer ${token}` }
    });
    setReviews(prev => prev.map(r =>
      r.reviewId === reviewId ? { ...r, reviewActive: 'N' } : r
    ));
  };

  const handleShow = async (reviewId: number, e: React.MouseEvent) => {
    e.stopPropagation();
    const token = localStorage.getItem('accessToken');
    await axios.patch(`/api/admin/reviews/${reviewId}/show`, {}, {
      headers: { Authorization: `Bearer ${token}` }
    });
    setReviews(prev => prev.map(r =>
      r.reviewId === reviewId ? { ...r, reviewActive: 'Y' } : r
    ));
  };

  const handleReset = () => {
    setStatusFilter('전체');
    setStartDate('');
    setEndDate('');
    setKeyword('');
    setCurrentPage(1);
  };

  const filtered = reviews.filter(review => {
    const matchStatus = statusFilter === '전체' ||
      (statusFilter === '게시중' && review.reviewActive === 'Y') ||
      (statusFilter === '숨김' && review.reviewActive === 'N');
    const matchKeyword = !keyword || (
      review.writerNickname.includes(keyword) ||
      review.placeTitle.includes(keyword) ||
      review.content.includes(keyword)
    );
    const reviewDate = new Date(review.createdAt).toISOString().slice(0, 10);
    const matchStart = !startDate || reviewDate >= startDate;
    const matchEnd = !endDate || reviewDate <= endDate;
    return matchStatus && matchKeyword && matchStart && matchEnd;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paged = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const handleFilterChange = (fn: () => void) => {
    fn();
    setCurrentPage(1);
  };

  if (loading) return <div className={styles.emptyState}>로딩 중...</div>;

  return (
    <div className={styles.contentSection}>
      <h2>댓글 관리</h2>

      <div className={styles.filterBar}>
        <div className={styles.filterGroup}>
          <span className={styles.filterLabel}>기간</span>
          <input
            type="date"
            className={styles.filterInput}
            value={startDate}
            onChange={e => handleFilterChange(() => setStartDate(e.target.value))}
          />
          <span className={styles.filterLabel}>~</span>
          <input
            type="date"
            className={styles.filterInput}
            value={endDate}
            onChange={e => handleFilterChange(() => setEndDate(e.target.value))}
          />
        </div>
        <select
          className={styles.filterSelect}
          value={statusFilter}
          onChange={e => handleFilterChange(() => setStatusFilter(e.target.value))}
        >
          <option>전체</option>
          <option>게시중</option>
          <option>숨김</option>
        </select>
        <input
          type="text"
          className={styles.filterSearchBox}
          placeholder="작성자, 여행지, 댓글내용 검색"
          value={keyword}
          onChange={e => handleFilterChange(() => setKeyword(e.target.value))}
        />
        <div className={styles.filterBtnGroup}>
          <button className={styles.btnReset} onClick={handleReset}>초기화</button>
        </div>
      </div>

      

      
<table className={styles.reviewTable}>
  <thead>
    <tr>
      <th className={styles.colWriter}>작성자</th>
      <th className={styles.colPlace}>여행지</th>
      <th className={styles.colContent}>댓글 내용</th>
      <th className={styles.colAction}>작업</th>
    </tr>
  </thead>
  <tbody>
    {paged.map((review) => (
      <tr key={review.reviewId}>
        <td className={styles.colWriter}>{review.writerNickname}</td>
        <td className={styles.colPlace}>
          <div className={styles.ellipsis}>{review.placeTitle}</div>
        </td>
        <td className={styles.colContent}>{review.content}</td>
        <td className={styles.colAction}>
          <div className={styles.actionBtnGroup}>
            <button
              className={styles.actionBtn}
              onClick={() => onDetail(review.reviewId)}
            >
              상세
            </button>
            {review.reviewActive === 'Y' ? (
              <button
                className={styles.actionBtnDanger}
                onClick={(e) => handleHide(review.reviewId, e)}
              >
                숨김
              </button>
            ) : (
              <button
                className={styles.actionBtn}
                onClick={(e) => handleShow(review.reviewId, e)}
              >
                복구
              </button>
            )}
          </div>
        </td>
      </tr>
    ))}
  </tbody>
</table>

      {filtered.length === 0 && (
        <div className={styles.emptyState}><p>댓글이 없습니다.</p></div>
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
    </div>
  );
}