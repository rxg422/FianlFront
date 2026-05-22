'use client';

import { useEffect, useState } from 'react';
import axios from 'axios';
import styles from '@/app/AdminPage/AdminPage.module.css';

interface CourseListItem {
  courseId: number;
  title: string;
  regionName: string;
  theme: string;
  dayCount: number;
  activeYn: string;
  createdAt: string;
}

interface AdminCoursesProps {
  onRegister: () => void;
  onEdit: (courseId: number) => void;
}

export default function AdminCourses({ onRegister, onEdit }: AdminCoursesProps) {
  const [courses, setCourses] = useState<CourseListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('전체');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [keyword, setKeyword] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const PAGE_SIZE = 10;
  const getDayLabel = (dayCount: number) => {
  if (dayCount <= 1) return '당일';
  return `${dayCount - 1}박 ${dayCount}일`;
};

  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    axios.get('/api/admin/courses', {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => setCourses(res.data))
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const handleToggle = async (courseId: number, activeYn: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const token = localStorage.getItem('accessToken');
    const endpoint = activeYn === 'Y' ? 'inactive' : 'active';
    await axios.patch(`/api/admin/courses/${courseId}/${endpoint}`, {}, {
      headers: { Authorization: `Bearer ${token}` }
    });
    setCourses(prev => prev.map(c =>
      c.courseId === courseId ? { ...c, activeYn: activeYn === 'Y' ? 'N' : 'Y' } : c
    ));
  };

  const handleReset = () => {
    setStatusFilter('전체');
    setStartDate('');
    setEndDate('');
    setKeyword('');
    setCurrentPage(1);
  };

  const handleFilterChange = (fn: () => void) => {
    fn();
    setCurrentPage(1);
  };

  const filtered = courses.filter(course => {
    const matchStatus = statusFilter === '전체' ||
      (statusFilter === '활성' && course.activeYn === 'Y') ||
      (statusFilter === '비활성' && course.activeYn === 'N');
    const matchKeyword = !keyword || (
      course.title.includes(keyword) ||
      (course.regionName && course.regionName.includes(keyword)) ||
      (course.theme && course.theme.includes(keyword))
    );
    const courseDate = new Date(course.createdAt).toISOString().slice(0, 10);
    const matchStart = !startDate || courseDate >= startDate;
    const matchEnd = !endDate || courseDate <= endDate;
    return matchStatus && matchKeyword && matchStart && matchEnd;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paged = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  if (loading) return <div className={styles.emptyState}>로딩 중...</div>;

  return (
    <div className={styles.contentSection}>
      <div className={styles.sectionHeader}>
        <h2>추천 코스 관리</h2>
        <button className={styles.btnPrimary} onClick={onRegister}>
          + 코스 등록
        </button>
      </div>

      {/* 필터바 */}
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
          <option>활성</option>
          <option>비활성</option>
        </select>
        <input
          type="text"
          className={styles.filterSearchBox}
          placeholder="제목, 지역, 테마 검색"
          value={keyword}
          onChange={e => handleFilterChange(() => setKeyword(e.target.value))}
        />
        <div className={styles.filterBtnGroup}>
          <button className={styles.btnReset} onClick={handleReset}>초기화</button>
        </div>
      </div>

      <table className={styles.table}>
        <thead>
          <tr>
            <th>제목</th>
            <th>지역</th>
            <th>테마</th>
            <th>일정</th>
            <th>등록일</th>
            <th>상태</th>
            <th>작업</th>
          </tr>
        </thead>
        <tbody>
          {paged.map((course) => (
            <tr key={course.courseId}>
              <td>
                <div className={styles.ellipsisLg}>{course.title}</div>
              </td>
              <td>{course.regionName ?? '-'}</td>
              <td>
                <div className={styles.ellipsis}>{course.theme ?? '-'}</div>
              </td>
              <td>{getDayLabel(course.dayCount)}</td> 
              <td>{new Date(course.createdAt).toLocaleDateString('ko-KR')}</td>
              <td>
                <span className={`${styles.status} ${course.activeYn === 'Y' ? styles['처리됨'] : styles['반려됨']}`}>
                  {course.activeYn === 'Y' ? '활성' : '비활성'}
                </span>
              </td>
              <td>
                <div className={styles.actionBtnGroup}>
                  <button
                    className={styles.actionBtn}
                    onClick={() => onEdit(course.courseId)}
                  >
                    수정
                  </button>
                  {course.activeYn === 'Y' ? (
                    <button
                      className={styles.actionBtnDanger}
                      onClick={(e) => handleToggle(course.courseId, course.activeYn, e)}
                    >
                      비활성
                    </button>
                  ) : (
                    <button
                      className={styles.actionBtn}
                      onClick={(e) => handleToggle(course.courseId, course.activeYn, e)}
                    >
                      활성화
                    </button>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {filtered.length === 0 && (
        <div className={styles.emptyState}><p>코스가 없습니다.</p></div>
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