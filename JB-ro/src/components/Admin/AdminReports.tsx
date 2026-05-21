'use client';

import { useEffect, useState } from 'react';
import axios from 'axios';
import styles from '@/app/AdminPage/AdminPage.module.css';

interface ReportListItem {
  reportId: number;
  reviewId: number;
  reporterNickname: string;
  targetNickname: string;
  placeTitle: string;
  reportType: string;
  reason: string;
  status: string;
  createdAt: string;
}

interface AdminReportsProps {
  onDetail: (reportId: number) => void;
}

export default function AdminReports({ onDetail }: AdminReportsProps) {
  const [reports, setReports] = useState<ReportListItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    axios.get('/api/admin/reports', {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => setReports(res.data))
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, []);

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

  return (
    <div className={styles.contentSection}>
      <h2>신고 관리</h2>
      <table className={styles.table}>
        <thead>
          <tr>
            <th>신고 ID</th>
            <th>신고자</th>
            <th>신고 대상</th>
            <th>여행지</th>
            <th>신고 유형</th>
            <th>신고 내용</th>
            <th>신고일</th>
            <th>상태</th>
            <th>작업</th>
          </tr>
        </thead>
        <tbody>
          {reports.map((report) => (
            <tr key={report.reportId}>
              <td>#{report.reportId}</td>
              <td>{report.reporterNickname}</td>
              <td>{report.targetNickname}</td>
              <td>
                <div style={{ maxWidth: '120px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {report.placeTitle}
                </div>
              </td>
              <td>{report.reportType}</td>
              <td>
                <div style={{ maxWidth: '150px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {report.reason}
                </div>
              </td>
              <td>{new Date(report.createdAt).toLocaleDateString('ko-KR')}</td>
              <td>
                <span className={`${styles.status} ${getStatusClass(report.status)}`}>
                  {getStatusLabel(report.status)}
                </span>
              </td>
              <td>
                <button
                  className={styles.actionBtn}
                  onClick={() => onDetail(report.reportId)}
                >
                  상세
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {reports.length === 0 && (
        <div className={styles.emptyState}>
          <p>신고가 없습니다.</p>
        </div>
      )}
    </div>
  );
}