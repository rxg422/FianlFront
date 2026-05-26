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
  const [statusFilter, setStatusFilter] = useState('전체');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [keyword, setKeyword] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const PAGE_SIZE = 10;

  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    axios.get('/api/admin/reports', {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => setReports(res.data))
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const handleReset = () => {
    setStatusFilter('전체');
    setStartDate('');
    setEndDate('');
    setKeyword('');
    setCurrentPage(1);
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

  const filtered = reports.filter(report => {
    const matchStatus = statusFilter === '전체' || getStatusLabel(report.status) === statusFilter;
    const matchKeyword = !keyword || (
      report.reporterNickname.includes(keyword) ||
      report.placeTitle.includes(keyword) ||
      report.reportType.includes(keyword) ||
      report.reason.includes(keyword)
    );
    const reportDate = new Date(report.createdAt).toISOString().slice(0, 10);
    const matchStart = !startDate || reportDate >= startDate;
    const matchEnd = !endDate || reportDate <= endDate;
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
      <h2>신고 관리</h2>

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
          <option>대기중</option>
          <option>처리됨</option>
          <option>반려됨</option>
        </select>
        <input
          type="text"
          className={styles.filterSearchBox}
          placeholder="신고자, 여행지, 신고유형, 신고내용 검색"
          value={keyword}
          onChange={e => handleFilterChange(() => setKeyword(e.target.value))}
        />
        <div className={styles.filterBtnGroup}>
          <button className={styles.btnReset} onClick={handleReset}>초기화</button>
        </div>
      </div>

      <div className={styles.totalCount}>
        총 <span>{filtered.length}</span>건
      </div>

      <table className={styles.table}>
        <thead>
          <tr>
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
          {paged.map((report) => (
            <tr key={report.reportId}>
              <td>{report.reporterNickname}</td>
              <td>{report.targetNickname}</td>
              <td>
                <div className={styles.ellipsis}>{report.placeTitle}</div>
              </td>
              <td>{report.reportType}</td>
              <td>
                <div className={styles.ellipsisLg}>{report.reason}</div>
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

      {filtered.length === 0 && (
        <div className={styles.emptyState}><p>신고가 없습니다.</p></div>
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