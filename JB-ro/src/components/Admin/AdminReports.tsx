'use client';

import styles from '@/app/AdminPage/AdminPage.module.css';

interface ReportData {
  id: number;
  userNickname: string;
  reportType: string;
  reportReason: string;
  reportedContent: string;
  reportDate: string;
  status: '대기중' | '처리됨' | '반려됨';
}

interface AdminReportsProps {
  reports: ReportData[];
}

export default function AdminReports({ reports }: AdminReportsProps) {
  return (
    <div className={styles.contentSection}>
      <h2>신고 관리</h2>

      <table className={styles.table}>
        <thead>
          <tr>
            <th>신고 ID</th>
            <th>신고자</th>
            <th>신고 유형</th>
            <th>사유</th>
            <th>신고된 콘텐츠</th>
            <th>신고 날짜</th>
            <th>상태</th>
            <th>작업</th>
          </tr>
        </thead>
        <tbody>
          {reports.map((report) => (
            <tr key={report.id}>
              <td>#{report.id}</td>
              <td>{report.userNickname}</td>
              <td>{report.reportType}</td>
              <td>{report.reportReason}</td>
              <td>
                <div style={{ maxWidth: '150px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {report.reportedContent}
                </div>
              </td>
              <td>{report.reportDate}</td>
              <td>
                <span className={`${styles.status} ${styles[report.status]}`}>
                  {report.status}
                </span>
              </td>
              <td>
                <div style={{ display: 'flex', gap: '4px' }}>
                  <button className={styles.actionBtn}>승인</button>
                  <button className={styles.actionBtn}>거부</button>
                </div>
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
