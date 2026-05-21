'use client';

import { useEffect, useState } from 'react';
import axios from 'axios';
import styles from '@/app/AdminPage/AdminPage.module.css';

interface ReportDetail {
  reportId: number;
  reviewId: number;
  reporterNickname: string;
  targetNickname: string;
  createdAt: string;
  status: string;
  handledAt: string | null;
  reportType: string;
  reason: string;
  reviewContent: string;
  reviewImage: string | null;
}

interface AdminReportDetailProps {
  reportId: number;
  onBack: () => void;
}

export default function AdminReportDetail({ reportId, onBack }: AdminReportDetailProps) {
  const [report, setReport] = useState<ReportDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    axios.get(`/api/admin/reports/${reportId}`, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => setReport(res.data))
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, [reportId]);

  const handleAccept = async () => {
    if (!report) return;
    const token = localStorage.getItem('accessToken');
    await axios.patch(`/api/admin/reports/${report.reportId}/accept?reviewId=${report.reviewId}`, {}, {
      headers: { Authorization: `Bearer ${token}` }
    });
    alert('신고가 승인되었습니다. 댓글이 숨김 처리됩니다.');
    onBack();
  };

  const handleReject = async () => {
    if (!report) return;
    const token = localStorage.getItem('accessToken');
    await axios.patch(`/api/admin/reports/${report.reportId}/reject`, {}, {
      headers: { Authorization: `Bearer ${token}` }
    });
    alert('신고가 기각되었습니다.');
    onBack();
  };

  const getStatusLabel = (status: string) => {
    if (status === 'PENDING') return '대기중';
    if (status === 'ACCEPTED') return '처리됨';
    if (status === 'REJECTED') return '반려됨';
    return status;
  };

  const getStatusClass = (status: string) => {
    if (status === 'PENDING') return styles['대기중'];
    if (status === 'ACCEPTED') return styles['처리됨'];
    if (status === 'REJECTED') return styles['반려됨'];
    return '';
  };

  if (loading) return <div className={styles.emptyState}>로딩 중...</div>;
  if (!report) return <div className={styles.emptyState}>신고를 찾을 수 없습니다.</div>;

  return (
    <div className={styles.contentSection}>
      <h2>댓글 신고 상세</h2>

      {/* 신고 기본 정보 */}
      <div style={{ background: '#fff', border: '1px solid #e8e4d9', borderRadius: '8px', padding: '24px', marginBottom: '16px' }}>
        <h3 className={styles.contentSection}>신고 기본 정보</h3>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <tbody>
            <tr>
              <td style={{ padding: '10px 0', color: '#666', width: '120px', fontSize: '14px' }}>신고자</td>
              <td style={{ padding: '10px 0', fontSize: '14px' }}>{report.reporterNickname}</td>
            </tr>
            <tr>
              <td style={{ padding: '10px 0', color: '#666', fontSize: '14px' }}>신고 대상</td>
              <td style={{ padding: '10px 0', fontSize: '14px' }}>{report.targetNickname}</td>
            </tr>
            <tr>
              <td style={{ padding: '10px 0', color: '#666', fontSize: '14px' }}>신고일</td>
              <td style={{ padding: '10px 0', fontSize: '14px' }}>{new Date(report.createdAt).toLocaleString('ko-KR')}</td>
            </tr>
            <tr>
              <td style={{ padding: '10px 0', color: '#666', fontSize: '14px' }}>처리 상태</td>
              <td style={{ padding: '10px 0' }}>
                <span className={`${styles.status} ${getStatusClass(report.status)}`}>
                  {getStatusLabel(report.status)}
                </span>
              </td>
            </tr>
            {report.handledAt && (
              <tr>
                <td style={{ padding: '10px 0', color: '#666', fontSize: '14px' }}>처리일</td>
                <td style={{ padding: '10px 0', fontSize: '14px' }}>{new Date(report.handledAt).toLocaleString('ko-KR')}</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* 신고 상세 정보 */}
      <div style={{ background: '#fff', border: '1px solid #e8e4d9', borderRadius: '8px', padding: '24px', marginBottom: '16px' }}>
        <h3 style={{ fontSize: '15px', fontWeight: 600, marginBottom: '16px' }}>신고 상세 정보</h3>
        <div style={{ marginBottom: '16px' }}>
          <div style={{ fontSize: '13px', color: '#666', marginBottom: '6px', fontWeight: 500 }}>신고유형</div>
          <div style={{ padding: '10px 14px', background: '#f9f9f9', borderRadius: '6px', fontSize: '14px' }}>
            {report.reportType}
          </div>
        </div>
        <div>
          <div style={{ fontSize: '13px', color: '#666', marginBottom: '6px', fontWeight: 500 }}>신고내용</div>
          <div style={{ padding: '10px 14px', background: '#f9f9f9', borderRadius: '6px', fontSize: '14px', minHeight: '60px' }}>
            {report.reason}
          </div>
        </div>
      </div>

      {/* 신고된 댓글 */}
      <div style={{ background: '#fff', border: '1px solid #e8e4d9', borderRadius: '8px', padding: '24px', marginBottom: '24px' }}>
        <h3 style={{ fontSize: '15px', fontWeight: 600, marginBottom: '16px' }}>신고된 댓글 내용</h3>
        <div style={{ padding: '14px', background: '#fffbf0', border: '1px solid #f7dc7b', borderRadius: '6px', fontSize: '14px', minHeight: '80px' }}>
          {report.reviewContent}
        </div>
        {report.reviewImage && (
          <img src={report.reviewImage} alt="댓글 이미지" style={{ marginTop: '12px', maxWidth: '300px', borderRadius: '6px' }} />
        )}
      </div>

      {/* 액션 버튼 */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
        <button
          onClick={onBack}
          style={{ padding: '10px 20px', border: '1px solid #ccc', borderRadius: '6px', background: '#fff', cursor: 'pointer', fontSize: '14px' }}
        >
          목록
        </button>
        {report.status === 'PENDING' && (
          <>
            <button
              onClick={handleReject}
              style={{ padding: '10px 20px', border: '1px solid #dc2626', borderRadius: '6px', background: '#fee2e2', color: '#dc2626', cursor: 'pointer', fontSize: '14px', fontWeight: 500 }}
            >
              기각
            </button>
            <button
              onClick={handleAccept}
              style={{ padding: '10px 20px', border: 'none', borderRadius: '6px', background: 'var(--color-primary-green)', color: '#fff', cursor: 'pointer', fontSize: '14px', fontWeight: 500 }}
            >
              승인 (댓글 숨김)
            </button>
          </>
        )}
      </div>
    </div>
  );
}