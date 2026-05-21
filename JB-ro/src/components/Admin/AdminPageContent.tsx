'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import AdminHeader from './AdminHeader';
import AdminSidebar from './AdminSidebar';
import AdminDashboard from './AdminDashboard';
import AdminReports from './AdminReports';
import AdminUsers from './AdminUsers';
import styles from '@/app/AdminPage/AdminPage.module.css';

type MenuId = 'home' | 'recent' | 'comments' | 'reports' | 'course' | 'ratings';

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

// Mockup 데이터
const MOCKUP_STATS: DashboardStats = {
  totalUsers: 245,
  totalReports: 18,
  totalComments: 892,
  pendingReports: 3,
};

const MOCKUP_REPORTS: ReportData[] = [
  {
    id: 1,
    userNickname: '사용자1',
    reportType: '부적절한 콘텐츠',
    reportReason: '욕설 포함',
    reportedContent: '부적절한 댓글...',
    reportDate: '2026-05-20',
    status: '대기중',
  },
  {
    id: 2,
    userNickname: '사용자2',
    reportType: '스팸',
    reportReason: '광고 성격의 댓글',
    reportedContent: '상품 광고...',
    reportDate: '2026-05-19',
    status: '처리됨',
  },
  {
    id: 3,
    userNickname: '사용자3',
    reportType: '사기',
    reportReason: '거짓 정보',
    reportedContent: '잘못된 정보...',
    reportDate: '2026-05-18',
    status: '대기중',
  },
];

export default function AdminPageContent() {
  const router = useRouter();
  const [currentMenu, setCurrentMenu] = useState<MenuId>('home');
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

  const handleLogout = () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    router.push('/');
  };

  const renderContent = () => {
    switch (currentMenu) {
      case 'home':
        return <AdminDashboard stats={MOCKUP_STATS} reports={MOCKUP_REPORTS} />;
      case 'reports':
        return <AdminReports reports={MOCKUP_REPORTS} />;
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
        return <AdminDashboard stats={MOCKUP_STATS} reports={MOCKUP_REPORTS} />;
    }
  };

  return (
    <div className={styles.adminContainer}>
      <AdminHeader adminInfo={adminInfo} onLogout={handleLogout} />

      <div className={styles.adminContent}>
        <AdminSidebar currentMenu={currentMenu} onMenuChange={setCurrentMenu} />
        <main className={styles.mainContent}>{renderContent()}</main>
      </div>
    </div>
  );
}
