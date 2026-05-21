'use client';

import { useState } from 'react';
import styles from '@/app/AdminPage/AdminPage.module.css';

interface User {
  id: number;
  nickname: string;
  email: string;
  role: 'ADMIN' | 'USER' | 'GUEST';
  joinDate: string;
}

interface AdminUsersProps {
  users?: User[];
}

export default function AdminUsers({ users = [] }: AdminUsersProps) {
  const [selectedUsers, setSelectedUsers] = useState<number[]>([]);

  const handleSelectUser = (userId: number) => {
    setSelectedUsers((prev) =>
      prev.includes(userId)
        ? prev.filter((id) => id !== userId)
        : [...prev, userId]
    );
  };

  const handleSelectAll = () => {
    if (selectedUsers.length === users.length) {
      setSelectedUsers([]);
    } else {
      setSelectedUsers(users.map((u) => u.id));
    }
  };

  const mockUsers: User[] = [
    {
      id: 1,
      nickname: '여행자1',
      email: 'user1@example.com',
      role: 'USER',
      joinDate: '2026-04-15',
    },
    {
      id: 2,
      nickname: '관광객2',
      email: 'user2@example.com',
      role: 'USER',
      joinDate: '2026-04-20',
    },
    {
      id: 3,
      nickname: '탐험가3',
      email: 'user3@example.com',
      role: 'USER',
      joinDate: '2026-05-01',
    },
  ];

  const displayUsers = users.length > 0 ? users : mockUsers;

  return (
    <div className={styles.contentSection}>
      <h2>사용자 관리</h2>

      <table className={styles.table}>
        <thead>
          <tr>
            <th>
              <input
                type="checkbox"
                checked={selectedUsers.length === displayUsers.length && displayUsers.length > 0}
                onChange={handleSelectAll}
              />
            </th>
            <th>닉네임</th>
            <th>이메일</th>
            <th>권한</th>
            <th>가입일</th>
            <th>작업</th>
          </tr>
        </thead>
        <tbody>
          {displayUsers.map((user) => (
            <tr key={user.id}>
              <td>
                <input
                  type="checkbox"
                  checked={selectedUsers.includes(user.id)}
                  onChange={() => handleSelectUser(user.id)}
                />
              </td>
              <td>{user.nickname}</td>
              <td>{user.email}</td>
              <td>
                <select
                  value={user.role}
                  onChange={(e) => {
                    // TODO: API 호출로 사용자 권한 변경
                    console.log(`사용자 ${user.id}의 권한을 ${e.target.value}로 변경`);
                  }}
                  style={{
                    padding: '4px 8px',
                    borderRadius: '4px',
                    border: `1px solid ${user.role === 'ADMIN' ? '#dc2626' : '#e8e4d9'}`,
                    backgroundColor: user.role === 'ADMIN' ? '#fee2e2' : 'white',
                  }}
                >
                  <option value="GUEST">GUEST</option>
                  <option value="USER">USER</option>
                  <option value="ADMIN">ADMIN</option>
                </select>
              </td>
              <td>{user.joinDate}</td>
              <td>
                <button className={styles.actionBtn}>삭제</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {displayUsers.length === 0 && (
        <div className={styles.emptyState}>
          <p>사용자가 없습니다.</p>
        </div>
      )}
    </div>
  );
}
