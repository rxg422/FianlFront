'use client';

import { useEffect, useState } from 'react';
import axios from 'axios';
import styles from '@/app/AdminPage/AdminPage.module.css';

interface DashboardStats {
  pendingReports: number;
  totalCourses: number;
}

interface RecentReport {
  reportId: number;
  reporterNickname: string;
  reportType: string;
  reason: string;
  status: string;
  createdAt: string;
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats>({ pendingReports: 0, totalCourses: 0 });
  const [recentReports, setRecentReports] = useState<RecentReport[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    axios.get('/api/admin/dashboard', {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => {
        setStats({
          pendingReports: res.data.pendingReports,
          totalCourses: res.data.totalCourses,
        });
        setRecentReports(res.data.recentReports);
      })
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
      <h2>대시보드</h2>

      <div className={styles.statsGrid}>
        <div className={`${styles.statCard} ${styles.warning}`}>
          <div className={styles.statLabel}>미처리 신고</div>
          <div className={styles.statValue}>{stats.pendingReports}</div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statLabel}>전체 코스 수</div>
          <div className={styles.statValue}>{stats.totalCourses}</div>
        </div>
      </div>

      <div className={styles.recentSection}>
        <h3>최근 신고</h3>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>신고자</th>
              <th>신고 유형</th>
              <th>신고 내용</th>
              <th>신고일</th>
              <th>상태</th>
            </tr>
          </thead>
          <tbody>
            {recentReports.map((report) => (
              <tr key={report.reportId}>
                <td>{report.reporterNickname}</td>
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
              </tr>
            ))}
          </tbody>
        </table>
        {recentReports.length === 0 && (
          <div className={styles.emptyState}>최근 신고가 없습니다.</div>
        )}
      </div>
    </div>
  );
}