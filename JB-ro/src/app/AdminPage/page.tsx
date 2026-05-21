'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import AdminPageContent from '@/components/Admin/AdminPageContent';
import styles from './AdminPage.module.css';

export default function AdminPage() {
  const router = useRouter();
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('accessToken');

    if (!token) {
      router.push('/');
      return;
    }

    try {
      const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
      const payload = JSON.parse(
        decodeURIComponent(
          atob(base64).split('').map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2)).join('')
        )
      );

      if (payload.role !== 'ADMIN') {
        // ADMIN이 아니면 홈으로 리다이렉트
        router.push('/');
      } else {
        setIsAdmin(true);
      }
    } catch (error) {
      console.error('토큰 디코딩 실패:', error);
      router.push('/');
    } finally {
      setLoading(false);
    }
  }, [router]);

  if (loading) {
    return (
      <div className={styles.loadingContainer}>
        <p>로딩 중...</p>
      </div>
    );
  }

  if (!isAdmin) {
    return null; // 리다이렉트 진행 중
  }

  return <AdminPageContent />;
}
