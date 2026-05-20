'use client';

import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import {
  Home,
  MessageSquare,
  AlertCircle,
  Bookmark,
  Star,
  Eye,
  LogOut,
  type LucideIcon,
} from 'lucide-react';
import styles from './AdminPage.module.css';

type MenuId = 'home' | 'recent' | 'comments' | 'reports' | 'course' | 'ratings';

type MenuItem = {
  id: MenuId;
  label: string;
  icon: LucideIcon;
};

type ReportData = {
  id: number;
  userNickname: string;
  reportType: string;
  reportReason: string;
  reportedContent: string;
  reportDate: string;
  status: '대기중' | '처리됨' | '반려됨';
};

type DashboardStats = {
  totalUsers: number;
  totalReports: number;
  totalComments: number;
  pendingReports: number;
};

const MENU_ITEMS: MenuItem[] = [
  { id: 'home', label: 'HOME', icon: Home },
  { id: 'recent', label: '최근 관리', icon: Eye },
  { id: 'comments', label: '댓글 관리', icon: MessageSquare },
  { id: 'reports', label: '신고 관리', icon: AlertCircle },
  { id: 'course', label: '추천 코스 관리', icon: Bookmark },
  { id: 'ratings', label: '코스 평점', icon: Star },
];

// Mockup 데이터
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
  {
    id: 4,
    userNickname: '사용자4',
    reportType: '부적절한 콘텐츠',
    reportReason: '음란물',
    reportedContent: '부적절한 이미지...',
    reportDate: '2026-05-17',
    status: '반려됨',
  },
];

const MOCKUP_STATS: DashboardStats = {
  totalUsers: 245,
  totalReports: 18,
  totalComments: 892,
  pendingReports: 3,
};

export default function AdminPage() {
  const router = useRouter();
  const [currentMenu, setCurrentMenu] = useState<MenuId>('home');
  const [adminInfo, setAdminInfo] = useState({ nickname: '관리자', profileImg: null as string | null });

  useEffect(() => {
    // 토큰에서 관리자 정보 추출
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
        return <HomeContent stats={MOCKUP_STATS} />;
      case 'recent':
        return <RecentContent />;
      case 'comments':
        return <CommentsContent />;
      case 'reports':
        return <ReportsContent reports={MOCKUP_REPORTS} />;
      case 'course':
        return <CourseContent />;
      case 'ratings':
        return <RatingsContent />;
      default:
        return <HomeContent stats={MOCKUP_STATS} />;
    }
  };

  return (
    <div className={styles.adminContainer}>
      {/* 헤더 */}
      <header className={styles.adminHeader}>
        <div className={styles.headerContent}>
          <h1>전북路 - 관리자</h1>
          <div className={styles.adminProfile}>
            <div className={styles.profileInfo}>
              <span className={styles.label}>관리자:</span>
              <span className={styles.nickname}>{adminInfo.nickname}</span>
            </div>
            <button className={styles.logoutBtn} onClick={handleLogout}>
              <LogOut size={18} />
              로그아웃
            </button>
          </div>
        </div>
      </header>

      <div className={styles.adminContent}>
        {/* 사이드바 */}
        <aside className={styles.sidebar}>
          <div className={styles.menuSection}>
            {MENU_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  className={`${styles.menuItem} ${currentMenu === item.id ? styles.active : ''}`}
                  onClick={() => setCurrentMenu(item.id)}
                >
                  <Icon size={20} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </aside>

        {/* 메인 콘텐츠 */}
        <main className={styles.mainContent}>{renderContent()}</main>
      </div>
    </div>
  );
}

// HOME 콘텐츠
function HomeContent({ stats }: { stats: DashboardStats }) {
  return (
    <div className={styles.contentSection}>
      <h2>대시보드</h2>
      <div className={styles.statsGrid}>
        <div className={styles.statCard}>
          <div className={styles.statLabel}>전체 사용자</div>
          <div className={styles.statValue}>{stats.totalUsers}</div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statLabel}>전체 신고</div>
          <div className={styles.statValue}>{stats.totalReports}</div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statLabel}>전체 댓글</div>
          <div className={styles.statValue}>{stats.totalComments}</div>
        </div>
        <div className={`${styles.statCard} ${styles.warning}`}>
          <div className={styles.statLabel}>처리 대기중</div>
          <div className={styles.statValue}>{stats.pendingReports}</div>
        </div>
      </div>

      {/* 최근 신고 미리보기 */}
      <div className={styles.recentSection}>
        <h3>최근 신고</h3>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>ID</th>
              <th>신고자</th>
              <th>신고 유형</th>
              <th>신고 사유</th>
              <th>신고 날짜</th>
              <th>상태</th>
            </tr>
          </thead>
          <tbody>
            {MOCKUP_REPORTS.slice(0, 3).map((report) => (
              <tr key={report.id}>
                <td>{report.id}</td>
                <td>{report.userNickname}</td>
                <td>{report.reportType}</td>
                <td>{report.reportReason}</td>
                <td>{report.reportDate}</td>
                <td className={`${styles.status} ${styles[report.status]}`}>{report.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// 최근 관리 콘텐츠
function RecentContent() {
  return (
    <div className={styles.contentSection}>
      <h2>최근 관리</h2>
      <div className={styles.emptyState}>
        <p>최근 관리 항목이 없습니다.</p>
      </div>
    </div>
  );
}

// 댓글 관리 콘텐츠
function CommentsContent() {
  return (
    <div className={styles.contentSection}>
      <h2>댓글 관리</h2>
      <div className={styles.emptyState}>
        <p>댓글 관리 기능을 개발 중입니다.</p>
      </div>
    </div>
  );
}

// 신고 관리 콘텐츠
function ReportsContent({ reports }: { reports: ReportData[] }) {
  return (
    <div className={styles.contentSection}>
      <h2>신고 관리</h2>
      <table className={styles.table}>
        <thead>
          <tr>
            <th>ID</th>
            <th>신고자</th>
            <th>신고 유형</th>
            <th>신고 사유</th>
            <th>신고 대상</th>
            <th>신고 날짜</th>
            <th>상태</th>
            <th>작업</th>
          </tr>
        </thead>
        <tbody>
          {reports.map((report) => (
            <tr key={report.id}>
              <td>{report.id}</td>
              <td>{report.userNickname}</td>
              <td>{report.reportType}</td>
              <td>{report.reportReason}</td>
              <td>{report.reportedContent}</td>
              <td>{report.reportDate}</td>
              <td className={`${styles.status} ${styles[report.status]}`}>{report.status}</td>
              <td>
                <button className={styles.actionBtn}>자세히</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// 추천 코스 관리 콘텐츠
function CourseContent() {
  return (
    <div className={styles.contentSection}>
      <h2>추천 코스 관리</h2>
      <div className={styles.emptyState}>
        <p>추천 코스 관리 기능을 개발 중입니다.</p>
      </div>
    </div>
  );
}

// 코스 평점 콘텐츠
function RatingsContent() {
  return (
    <div className={styles.contentSection}>
      <h2>코스 평점</h2>
      <div className={styles.emptyState}>
        <p>코스 평점 조회 기능을 개발 중입니다.</p>
      </div>
    </div>
  );
}
