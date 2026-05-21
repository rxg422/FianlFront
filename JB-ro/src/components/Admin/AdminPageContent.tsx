'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import AdminHeader from './AdminHeader';
import AdminSidebar from './AdminSidebar';
import AdminDashboard from './AdminDashboard';
import AdminReports from './AdminReports';
import AdminReportDetail from './AdminReportDetail';
import AdminUsers from './AdminUsers';
import styles from '@/app/AdminPage/AdminPage.module.css';

type MenuId = 'home' | 'recent' | 'comments' | 'reports' | 'course' | 'ratings';
type ReportView = { type: 'list' } | { type: 'detail'; reportId: number };

export default function AdminPageContent() {
  const router = useRouter();
  const [currentMenu, setCurrentMenu] = useState<MenuId>('home');
  const [reportView, setReportView] = useState<ReportView>({ type: 'list' });
  const [adminInfo, setAdminInfo] = useState({ nickname: '관리자', profileImg: null as string | null });

  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      try {
        const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
        const payload = JSON.parse(
          decodeURIComponent(
            atob(base64).split('').map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2)).join('')
          )
        );
        setAdminInfo({
          nickname: payload.nickname || '관리자',
          profileImg: payload.profileImg || null,
        });
      } catch (error) {
        console.error('토큰 디코딩 실패:', error);
      }
    }
  }, []);

  const handleMenuChange = (menu: MenuId) => {
    setCurrentMenu(menu);
    setReportView({ type: 'list' });
  };

  const handleLogout = () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    router.push('/');
  };

  const renderContent = () => {
    switch (currentMenu) {
      case 'home':
        return <AdminDashboard />;
      case 'reports':
        if (reportView.type === 'detail') {
          return (
            <AdminReportDetail
              reportId={reportView.reportId}
              onBack={() => setReportView({ type: 'list' })}
            />
          );
        }
        return (
          <AdminReports
            onDetail={(reportId) => setReportView({ type: 'detail', reportId })}
          />
        );
      case 'recent':
      case 'comments':
      case 'course':
      case 'ratings':
        return (
          <div className={styles.contentSection}>
            <h2>개발 중</h2>
            <div className={styles.emptyState}>
              <p>이 메뉴는 개발 중입니다.</p>
            </div>
          </div>
        );
      default:
        return <AdminDashboard />;
    }
  };

  return (
    <div className={styles.adminContainer}>
      <AdminHeader adminInfo={adminInfo} onLogout={handleLogout} />
      <div className={styles.adminContent}>
        <AdminSidebar currentMenu={currentMenu} onMenuChange={handleMenuChange} />
        <main className={styles.mainContent}>{renderContent()}</main>
      </div>
    </div>
  );
}