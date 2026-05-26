'use client';
import axiosInstance from '@/utils/axiosInstance';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import LoginModal from '../LoginModal/LoginModal';
import styles from './Header.module.css';

interface UserInfo {
  nickname: string;
  profileImg: string | null;
  role: string;
}

interface MyPageProfile {
  nickname: string;
  profile?: string | null;
}

const decodeTokenUserInfo = (token: string): UserInfo | null => {
  try {
    const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const payload = JSON.parse(
      decodeURIComponent(
        atob(base64).split('').map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2)).join('')
      )
    );

    return {
      nickname: payload.nickname || '회원',
      profileImg: payload.profileImg || payload.profile || null,
      role: payload.role || 'USER',
    };
  } catch {
    return null;
  }
};

const Header = () => {
  const [isIframe, setIsIframe] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoginGuideOpen, setIsLoginGuideOpen] = useState(false);
  const [userInfo, setUserInfo] = useState<UserInfo | null>(null);
  const [lang, setLang] = useState<'KO' | 'EN'>('KO');

  useEffect(() => {
    setIsIframe(window.self !== window.top);
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const loginError = params.get('loginError');

    if (!loginError) return;

    setIsLoginGuideOpen(true);
    const nextUrl = `${window.location.pathname}${window.location.hash}`;
    window.history.replaceState(null, '', nextUrl || '/');
  }, []);
  
  useEffect(() => {
    let isMounted = true;

    const checkToken = async () => {
      const token = localStorage.getItem('accessToken');
      if (!token) {
        setUserInfo(null);
        return;
      }

      const tokenUserInfo = decodeTokenUserInfo(token) ?? {
        nickname: '회원',
        profileImg: null,
        role: 'USER',
      };

      setUserInfo(tokenUserInfo);

      try {
        const response = await axiosInstance.get<MyPageProfile>('/mypage/profile');
        if (!isMounted) return;

        setUserInfo({
          nickname: response.data.nickname || tokenUserInfo.nickname,
          profileImg: response.data.profile || null,
          role: tokenUserInfo.role,
        });
      } catch (error) {
        console.error('헤더 프로필 조회 실패', error);
      }
    };

    void checkToken();

    // localStorage 변경 감지 (다른 탭에서의 변경)
    window.addEventListener('storage', checkToken as EventListener);

    // 커스텀 이벤트로 같은 탭에서의 localStorage 변경 감지
    window.addEventListener('tokenUpdated', checkToken as EventListener);
    window.addEventListener('profileUpdated', checkToken as EventListener);

    return () => {
      isMounted = false;
      window.removeEventListener('storage', checkToken as EventListener);
      window.removeEventListener('tokenUpdated', checkToken as EventListener);
      window.removeEventListener('profileUpdated', checkToken as EventListener);
    };
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    setUserInfo(null);
    window.location.href = '/';
  };

  const toggleLang = () => setLang(prev => prev === 'KO' ? 'EN' : 'KO');

  const handleMyPageClick = (e: React.MouseEvent) => {
    const token = localStorage.getItem('accessToken');

    if (!token) {
      e.preventDefault();
      setIsLoginGuideOpen(true);
    }
  };

  const handleProtectedClick = (e: React.MouseEvent) => {
    const token = localStorage.getItem('accessToken');

    if (!token) {
      e.preventDefault();
      setIsLoginGuideOpen(true);
    }
  };

  const openLoginFromGuide = () => {
    setIsLoginGuideOpen(false);
    setIsModalOpen(true);
  };

  if (isIframe) return null;

  return (
    <>
      <header className={styles.header}>
        <div className={styles.container}>
          <div className={styles.logo}>
            <Link href="/" className={styles.logoLink}>
              <img src="/data3.png" alt="전북路 로고" className={styles.logoImg} />
              <h1>전북路</h1>
            </Link>
          </div>

          <nav className={styles.nav}>
            <ul>
              <li><Link href="/travel">여행</Link></li>

              <li className={styles.dropdown}>
                <span className={styles.dropbtn}>플랜</span>
                <ul className={styles.dropdownContent}>
                  <li><Link href="/plan/ai" onClick={handleProtectedClick}>AI 플래너</Link></li>
                  <li><Link href="/plan/share" onClick={handleProtectedClick}>공유 플래너</Link></li>
                </ul>
              </li>

              <li className={styles.dropdown}>
                <span className={styles.dropbtn}>역사</span>
                <ul className={styles.dropdownContent}>
                  <li><Link href="/historyAI" onClick={handleProtectedClick}>챗봇</Link></li>
                  <li><Link href="/course">코스 추천</Link></li>
                </ul>
              </li>

              <li>
                {userInfo?.role === 'ADMIN' ? (
                  <Link href="/AdminPage">관리자페이지</Link>
                ) : (
                  <Link href="/MyPage" onClick={handleMyPageClick}>
                    마이페이지
                  </Link>
                )}
              </li>
            </ul>
          </nav>

          <div className={styles.auth}>
            {userInfo ? (
              <div className={styles.userInfo}>
                <div className={styles.profileBox}>
                  {userInfo.profileImg ? (
                    <img src={userInfo.profileImg} alt="프로필" className={styles.profileImg} />
                  ) : (
                    <div className={styles.profileDefault}>{userInfo.nickname?.charAt(0)}</div>
                  )}
                  <span className={styles.nickname}>{userInfo.nickname}</span>
                </div>
                <button className={styles.logoutBtn} onClick={handleLogout}>로그아웃</button>
              </div>
            ) : (
              <button className={styles.loginBtn} onClick={() => setIsModalOpen(true)}>로그인</button>
            )}

            <button className={styles.langBtn} onClick={toggleLang} aria-label="언어 선택">
              {lang === 'KO' ? '한' : 'EN'}
            </button>
          </div>
        </div>
      </header>

      {isLoginGuideOpen && (
        <div className={styles.guideOverlay} onClick={() => setIsLoginGuideOpen(false)}>
          <section className={styles.guideModal} onClick={(event) => event.stopPropagation()}>
            <strong>로그인이 필요한 메뉴입니다.</strong>
            <p>해당 기능은 로그인 후 이용하실 수 있습니다. 로그인 후 이용하시겠습니까?</p>
            <div className={styles.guideActions}>
              <button type="button" className={styles.guideCancelBtn} onClick={() => setIsLoginGuideOpen(false)}>
                취소
              </button>
              <button type="button" className={styles.guideLoginBtn} onClick={openLoginFromGuide}>
                로그인하기
              </button>
            </div>
          </section>
        </div>
      )}

      <LoginModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </>
  );
};

export default Header;
