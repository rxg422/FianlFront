import { LogOut } from 'lucide-react';
import styles from '@/app/AdminPage/AdminPage.module.css';

interface AdminHeaderProps {
  adminInfo: {
    nickname: string;
    profileImg: string | null;
  };
  onLogout: () => void;
}

export default function AdminHeader({ adminInfo, onLogout }: AdminHeaderProps) {
  return (
    <header className={styles.adminHeader}>
      <div className={styles.headerContent}>
        <h1>전북路 - 관리자</h1>
        <div className={styles.adminProfile}>
          <div className={styles.profileInfo}>
            <span className={styles.label}>관리자:</span>
            <span className={styles.nickname}>{adminInfo.nickname}</span>
          </div>
          <button className={styles.logoutBtn} onClick={onLogout}>
            <LogOut size={18} />
            로그아웃
          </button>
        </div>
      </div>
    </header>
  );
}
