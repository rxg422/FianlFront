'use client';

import { useEffect, useState } from 'react';
import axios from 'axios';
import styles from '@/app/AdminPage/AdminPage.module.css';

const API_URL = process.env.NEXT_PUBLIC_API_BASE_URL?.replace('/api', '') ?? 'http://localhost:8081';

interface ReviewDetail {
  reviewId: number;
  contentId: number;
  writerNickname: string;
  placeTitle: string;
  content: string;
  reviewImage: string | null;
  reviewActive: string;
  createdAt: string;
}

interface AdminReviewDetailProps {
  reviewId: number;
  onBack: () => void;
}

export default function AdminReviewDetail({ reviewId, onBack }: AdminReviewDetailProps) {
  const [review, setReview] = useState<ReviewDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    axios.get(`/api/admin/reviews/${reviewId}`, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => setReview(res.data))
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, [reviewId]);

  const handleHide = async () => {
    if (!review) return;
    const token = localStorage.getItem('accessToken');
    await axios.patch(`/api/admin/reviews/${review.reviewId}/hide`, {}, {
      headers: { Authorization: `Bearer ${token}` }
    });
    setReview({ ...review, reviewActive: 'N' });
    alert('댓글이 숨김 처리되었습니다.');
  };

  const handleShow = async () => {
    if (!review) return;
    const token = localStorage.getItem('accessToken');
    await axios.patch(`/api/admin/reviews/${review.reviewId}/show`, {}, {
      headers: { Authorization: `Bearer ${token}` }
    });
    setReview({ ...review, reviewActive: 'Y' });
    alert('댓글이 복구되었습니다.');
  };

  const getStatusClass = (active: string) => active === 'Y' ? styles['처리됨'] : styles['반려됨'];

  if (loading) return <div className={styles.emptyState}>로딩 중...</div>;
  if (!review) return <div className={styles.emptyState}>댓글을 찾을 수 없습니다.</div>;

  return (
    <div className={styles.contentSection}>
      <h2>댓글 상세</h2>

      <div className={styles.sectionBox}>
        <h3>기본 정보</h3>
        <table className={styles.detailTable}>
          <tbody>
            <tr>
              <td className={styles.detailLabel}>작성자</td>
              <td className={styles.detailValue}>{review.writerNickname}</td>
            </tr>
            <tr>
              <td className={styles.detailLabel}>여행지</td>
              <td className={styles.detailValue}>{review.placeTitle}</td>
            </tr>
            <tr>
              <td className={styles.detailLabel}>작성일</td>
              <td className={styles.detailValue}>{new Date(review.createdAt).toLocaleString('ko-KR')}</td>
            </tr>
            <tr>
              <td className={styles.detailLabel}>상태</td>
              <td className={styles.detailValue}>
                <span className={`${styles.status} ${getStatusClass(review.reviewActive)}`}>
                  {review.reviewActive === 'Y' ? '게시중' : '숨김'}
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className={styles.sectionBox}>
        <h3>댓글 내용</h3>
        <div className={styles.reviewContentBox}>{review.content}</div>
        {review.reviewImage && (
          <img
            src={`${API_URL}${review.reviewImage}`}
            alt="댓글 이미지"
            className={styles.reviewThumb}
          />
        )}
      </div>

      <div className={styles.actionRow}>
        <button className={styles.btnDefault} onClick={onBack}>목록</button>
        {review.reviewActive === 'Y' ? (
          <button className={styles.btnDanger} onClick={handleHide}>숨김 처리</button>
        ) : (
          <button className={styles.btnPrimary} onClick={handleShow}>복구</button>
        )}
      </div>
    </div>
  );
}