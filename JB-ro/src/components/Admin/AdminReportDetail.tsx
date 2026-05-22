'use client';

import { useEffect, useState } from 'react';
import axios from 'axios';
import styles from '@/app/AdminPage/AdminPage.module.css';

const API_URL = process.env.NEXT_PUBLIC_API_BASE_URL?.replace('/api', '') ?? 'http://localhost:8081';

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

      <div className={styles.sectionBox}>
        <h3>신고 기본 정보</h3>
        <table className={styles.detailTable}>
          <tbody>
            <tr>
              <td className={styles.detailLabel}>신고자</td>
              <td className={styles.detailValue}>{report.reporterNickname}</td>
            </tr>
            <tr>
              <td className={styles.detailLabel}>신고 대상</td>
              <td className={styles.detailValue}>{report.targetNickname}</td>
            </tr>
            <tr>
              <td className={styles.detailLabel}>신고일</td>
              <td className={styles.detailValue}>{new Date(report.createdAt).toLocaleString('ko-KR')}</td>
            </tr>
            <tr>
              <td className={styles.detailLabel}>처리 상태</td>
              <td className={styles.detailValue}>
                <span className={`${styles.status} ${getStatusClass(report.status)}`}>
                  {getStatusLabel(report.status)}
                </span>
              </td>
            </tr>
            {report.handledAt && (
              <tr>
                <td className={styles.detailLabel}>처리일</td>
                <td className={styles.detailValue}>{new Date(report.handledAt).toLocaleString('ko-KR')}</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className={styles.sectionBox}>
        <h3>신고 상세 정보</h3>
        <div className={styles.detailFieldGroup}>
          <div className={styles.detailFieldLabel}>신고유형</div>
          <div className={styles.detailFieldValue}>{report.reportType}</div>
        </div>
        <div className={styles.detailFieldGroup}>
          <div className={styles.detailFieldLabel}>신고내용</div>
          <div className={styles.detailFieldValue}>{report.reason}</div>
        </div>
      </div>

      <div className={styles.sectionBox}>
        <h3>신고된 댓글 내용</h3>
        <div className={styles.reviewContentBox}>{report.reviewContent}</div>
        {report.reviewImage && (
          <img
            src={`${API_URL}${report.reviewImage}`}
            alt="댓글 이미지"
            className={styles.reviewThumb}
          />
        )}
      </div>

      <div className={styles.actionRow}>
        <button className={styles.btnDefault} onClick={onBack}>목록</button>
        {report.status === 'PENDING' && (
          <>
            <button className={styles.btnDanger} onClick={handleReject}>기각</button>
            <button className={styles.btnPrimary} onClick={handleAccept}>승인 (댓글 숨김)</button>
          </>
        )}
      </div>
    </div>
  );
}