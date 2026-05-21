'use client';

import styles from '@/app/AdminPage/AdminPage.module.css';

interface DashboardStats {
  totalUsers: number;
  totalReports: number;
  totalComments: number;
  pendingReports: number;
}

interface ReportData {
  id: number;
  userNickname: string;
  reportType: string;
  reportReason: string;
  reportedContent: string;
  reportDate: string;
  status: '대기중' | '처리됨' | '반려됨';
}

interface AdminDashboardProps {
  stats: DashboardStats;
  reports: ReportData[];
}

export default function AdminDashboard({ stats, reports }: AdminDashboardProps) {
  return (
    <div className={styles.contentSection}>
      <h2>대시보드</h2>

      {/* 통계 카드 */}
      <div className={styles.statsGrid}>
        <div className={styles.statCard}>
          <div className={styles.statLabel}>총 사용자</div>
          <div className={styles.statValue}>{stats.totalUsers}</div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statLabel}>총 신고</div>
          <div className={styles.statValue}>{stats.totalReports}</div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statLabel}>총 댓글</div>
          <div className={styles.statValue}>{stats.totalComments}</div>
        </div>
        <div className={`${styles.statCard} ${styles.warning}`}>
          <div className={styles.statLabel}>대기 중인 신고</div>
          <div className={styles.statValue}>{stats.pendingReports}</div>
        </div>
      </div>

      {/* 최근 신고 섹션 */}
      <div className={styles.recentSection}>
        <h3>최근 신고</h3>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>신고자</th>
              <th>신고 유형</th>
              <th>사유</th>
              <th>신고 날짜</th>
              <th>상태</th>
              <th>작업</th>
            </tr>
          </thead>
          <tbody>
            {reports.slice(0, 5).map((report) => (
              <tr key={report.id}>
                <td>{report.userNickname}</td>
                <td>{report.reportType}</td>
                <td>{report.reportReason}</td>
                <td>{report.reportDate}</td>
                <td>
                  <span className={`${styles.status} ${styles[report.status]}`}>
                    {report.status}
                  </span>
                </td>
                <td>
                  <button className={styles.actionBtn}>처리</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
