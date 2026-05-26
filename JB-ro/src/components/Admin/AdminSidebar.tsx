import {
  Home,
  Eye,
  MessageSquare,
  AlertCircle,
  Bookmark,
  Users,
  type LucideIcon,
} from 'lucide-react';
import styles from '@/app/AdminPage/AdminPage.module.css';

type MenuId = 'home' | 'recent' | 'comments' | 'reports' | 'course' | 'ratings';

interface MenuItem {
  id: MenuId;
  label: string;
  icon: LucideIcon;
}

const MENU_ITEMS: MenuItem[] = [
  { id: 'home', label: 'HOME', icon: Home },
  { id: 'ratings', label: '회원관리', icon: Users },
  { id: 'recent', label: '여행지 이미지 관리', icon: Eye },
  { id: 'comments', label: '댓글 관리', icon: MessageSquare },
  { id: 'reports', label: '신고 관리', icon: AlertCircle },
  { id: 'course', label: '추천 코스 관리', icon: Bookmark },
];

interface AdminSidebarProps {
  currentMenu: MenuId;
  onMenuChange: (menu: MenuId) => void;
}

export default function AdminSidebar({ currentMenu, onMenuChange }: AdminSidebarProps) {
  return (
    <aside className={styles.sidebar}>
      <div className={styles.menuSection}>
        {MENU_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              className={`${styles.menuItem} ${currentMenu === item.id ? styles.active : ''}`}
              onClick={() => onMenuChange(item.id)}
            >
              <Icon size={20} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>
    </aside>
  );
}
