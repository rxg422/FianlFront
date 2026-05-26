'use client';

import { useEffect, useState } from 'react';
import axios from 'axios';
import styles from '@/app/AdminPage/AdminPage.module.css';

interface UserItem {
  no: number;
  email: string;
  nickname: string;
  role: string;
  status: string;
  createdAt: string;
}

export default function AdminUsers() {
  const [users, setUsers] = useState<UserItem[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [keyword, setKeyword] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const SIZE = 10;

  const fetchUsers = (kw: string, st: string, pg: number) => {
    const token = localStorage.getItem('accessToken');
    setLoading(true);
    axios.get('/api/admin/users', {
      headers: { Authorization: `Bearer ${token}` },
      params: { keyword: kw, status: st, page: pg, size: SIZE }
    })
      .then(res => {
        setUsers(res.data.users);
        setTotalCount(res.data.totalCount);
      })
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchUsers(keyword, statusFilter, page);
  }, [keyword, statusFilter, page]);

  const handleSearch = () => {
    setKeyword(searchInput);
    setPage(1);
  };

  const handleReset = () => {
    setSearchInput('');
    setKeyword('');
    setStatusFilter('ALL');
    setPage(1);
  };

  const handleStatusChange = (no: number, newStatus: string) => {
    const token = localStorage.getItem('accessToken');
    axios.patch(`/api/admin/users/${no}/status`, null, {
      headers: { Authorization: `Bearer ${token}` },
      params: { status: newStatus }
    })
      .then(() => fetchUsers(keyword, statusFilter, page))
      .catch(err => console.error(err));
  };

  const totalPages = Math.ceil(totalCount / SIZE);

  if (loading) return <div className={styles.emptyState}>로딩 중...</div>;

  return (
    <div className={styles.contentSection}>
      <h2>회원 관리</h2>

      <div className={styles.filterBar}>
        <div className={styles.filterGroup}>
          <span className={styles.filterLabel}>상태</span>
          <select
            className={styles.filterSelect}
            value={statusFilter}
            onChange={e => { setStatusFilter(e.target.value); setPage(1); }}
          >
            <option value="ALL">전체</option>
            <option value="Y">활성</option>
            <option value="B">정지</option>
            <option value="N">탈퇴</option>
          </select>
        </div>
        <input
          className={styles.filterInput}
          placeholder="닉네임 또는 이메일 검색"
          value={searchInput}
          onChange={e => setSearchInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleSearch()}
          style={{ width: '240px' }}
        />
        <button className={styles.btnSearch} onClick={handleSearch}>검색</button>
        <button className={styles.btnReset} onClick={handleReset}>초기화</button>
      </div>

      <div className={styles.totalCount}>
        전체 <span>{totalCount}</span>명
      </div>

      <table className={styles.table}>
        <thead>
          <tr>
            <th>번호</th>
            <th>닉네임</th>
            <th>이메일</th>
            <th>권한</th>
            <th>가입일</th>
            <th>상태</th>
          </tr>
        </thead>
        <tbody>
          {users.map((user) => (
            <tr key={user.no}>
              <td>{user.no}</td>
              <td>{user.nickname}</td>
              <td>{user.email}</td>
              <td>{user.role}</td>
              <td>{user.createdAt}</td>
              <td>
                {user.status === 'N' ? (
                  <span className={`${styles.status} ${styles['반려됨']}`}>탈퇴</span>
                ) : (
                  <select
                    value={user.status}
                    onChange={e => handleStatusChange(user.no, e.target.value)}
                    style={{
                      padding: '4px 8px',
                      borderRadius: '4px',
                      border: `1px solid ${user.status === 'B' ? '#dc2626' : '#e8e4d9'}`,
                      backgroundColor: user.status === 'B' ? '#fee2e2' : '#eaf2ee',
                      color: user.status === 'B' ? '#dc2626' : '#2b5c45',
                      fontSize: '12px',
                      fontWeight: '600',
                      cursor: 'pointer',
                    }}
                  >
                    <option value="Y">활성</option>
                    <option value="B">정지</option>
                  </select>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {users.length === 0 && (
        <div className={styles.emptyState}>회원이 없습니다.</div>
      )}

      {totalPages > 1 && (
        <div className={styles.pagination}>
          <button onClick={() => setPage(p => p - 1)} disabled={page === 1}>이전</button>
          {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
            <button
              key={p}
              onClick={() => setPage(p)}
              className={p === page ? styles.currentPage : ''}
            >
              {p}
            </button>
          ))}
          <button onClick={() => setPage(p => p + 1)} disabled={page === totalPages}>다음</button>
        </div>
      )}
    </div>
  );
}