'use client';

import { useEffect, useState } from 'react';
import axios from 'axios';
import styles from '@/app/AdminPage/AdminPage.module.css';

const API_URL = process.env.NEXT_PUBLIC_API_BASE_URL?.replace('/api', '') ?? 'http://localhost:8081';

interface ReviewImageItem {
  reviewId: number;
  reviewImage: string;
  writerNickname: string;
  content: string;
}

interface PlaceImageItem {
  imageId: number;
  imgName: string;
  originImgUrl: string;
}

interface AdminPlaceImagesProps {
  contentId: number;
  placeTitle: string;
  onBack: () => void;
}

export default function AdminPlaceImages({ contentId, placeTitle, onBack }: AdminPlaceImagesProps) {
  const [reviewImages, setReviewImages] = useState<ReviewImageItem[]>([]);
  const [placeImages, setPlaceImages] = useState<PlaceImageItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [registering, setRegistering] = useState<number | null>(null);
  const [deleting, setDeleting] = useState<number | null>(null);

  const fetchData = async () => {
    const token = localStorage.getItem('accessToken');
    const headers = { Authorization: `Bearer ${token}` };
    try {
      const [reviewRes, placeRes] = await Promise.all([
        axios.get(`/api/admin/places/${contentId}/review-images`, { headers }),
        axios.get(`/api/admin/places/${contentId}/images`, { headers })
      ]);
      setReviewImages(reviewRes.data);
      setPlaceImages(placeRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [contentId]);

  const handleRegister = async (image: ReviewImageItem) => {
    const token = localStorage.getItem('accessToken');
    setRegistering(image.reviewId);
    try {
      await axios.post(`/api/admin/places/${contentId}/images`, {
        imageUrl: image.reviewImage,
        imgName: `${placeTitle} - ${image.writerNickname}님의 리뷰 이미지`
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert('이미지가 등록되었습니다!');
      fetchData();
    } catch (err) {
      console.error(err);
      alert('등록 실패했습니다.');
    } finally {
      setRegistering(null);
    }
  };

  const handleDelete = async (imageId: number) => {
    if (!confirm('이미지를 삭제하시겠습니까?')) return;
    const token = localStorage.getItem('accessToken');
    setDeleting(imageId);
    try {
      await axios.delete(`/api/admin/places/images/${imageId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert('이미지가 삭제되었습니다.');
      fetchData();
    } catch (err) {
      console.error(err);
      alert('삭제 실패했습니다.');
    } finally {
      setDeleting(null);
    }
  };

  const getImgSrc = (url: string) => {
    if (!url) return '';
    if (url.startsWith('/uploads')) return `${API_URL}${url}`;
    return url;
  };

  if (loading) return <div className={styles.emptyState}>로딩 중...</div>;

  return (
    <div className={styles.contentSection}>
      <div className={styles.sectionHeader}>
        <h2>{placeTitle} - 이미지 관리</h2>
        <button className={styles.btnDefault} onClick={onBack}>목록으로</button>
      </div>

      {/* 등록된 이미지 */}
      <div className={styles.sectionBox}>
        <h3>등록된 이미지 ({placeImages.length}장)</h3>
        {placeImages.length === 0 ? (
          <div className={styles.emptyState}>등록된 이미지가 없습니다.</div>
        ) : (
          <div className={styles.reviewImageGrid}>
            {placeImages.map(image => (
              <div key={image.imageId} className={styles.reviewImageCard}>
                <img
                  src={getImgSrc(image.originImgUrl)}
                  alt={image.imgName}
                  className={styles.reviewImageCardImg}
                />
                <div className={styles.reviewImageCardInfo}>
                  <strong>{image.imgName}</strong>
                </div>
                <button
                  className={styles.btnDanger}
                  style={{ margin: '0 12px 12px' }}
                  onClick={() => handleDelete(image.imageId)}
                  disabled={deleting === image.imageId}
                >
                  {deleting === image.imageId ? '삭제 중...' : '삭제'}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 리뷰 이미지 */}
      <div className={styles.sectionBox}>
        <h3>리뷰 이미지 ({reviewImages.length}장)</h3>
        {reviewImages.length === 0 ? (
          <div className={styles.emptyState}>등록된 리뷰 이미지가 없습니다.</div>
        ) : (
          <div className={styles.reviewImageGrid}>
            {reviewImages.map(image => (
              <div key={image.reviewId} className={styles.reviewImageCard}>
                <img
                  src={getImgSrc(image.reviewImage)}
                  alt={`${image.writerNickname}님의 리뷰`}
                  className={styles.reviewImageCardImg}
                />
                <div className={styles.reviewImageCardInfo}>
                  <strong>{image.writerNickname}</strong>
                  <p>{image.content}</p>
                </div>
                <button
                  className={styles.btnPrimary}
                  onClick={() => handleRegister(image)}
                  disabled={registering === image.reviewId}
                >
                  {registering === image.reviewId ? '등록 중...' : '여행지 이미지로 등록'}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className={styles.actionRow}>
        <button className={styles.btnDefault} onClick={onBack}>목록으로</button>
      </div>
    </div>
  );
}