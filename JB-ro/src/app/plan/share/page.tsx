'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { CalendarDays, MapPin, UserRound } from 'lucide-react';
import Link from 'next/link'; // 1. Link 컴포넌트 추가
import styles from './SharePlan.module.css';

// interface SharedPlan {
//   id: number;
//   title: string;
//   summary: string;
//   region: string;
//   duration: string;
//   author: string;
//   image: string;
// }

/* =========================
 * 타입 정의
 * ========================= */
interface Planner {
  id: number;
  title: string;
  description: string;
  nickName: string;
  days: DayPlan[];
  regions: string[];
  themas: string[];
  image: string;
  duration: number;
}

interface DayPlan {
  day: number;
  schedule: Place[];
}

interface Place {
  order: number;
  contentId: number;
  title: string;
  category: '관광지' | '음식점' | '숙소';
  firstImage2: string;
  reason: string;
  mapX: number;
  mapY: number;
}

export default function SharePlanPage() {
  const router = useRouter();
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [loadingAuth, setLoadingAuth] = useState(true);
  const [plans, setPlans] = useState<Planner[]>([]);
  const [loading, setLoading] = useState(true);

  // ⭐ 비로그인 상태에서 URL 접근 차단
  useEffect(() => {
    const token = localStorage.getItem('accessToken');

    if (!token) {
      router.push('/');
      return;
    }

    setIsAuthorized(true);
    setLoadingAuth(false);
  }, [router]);

  useEffect(() => {
    if (!isAuthorized) return;

    fetch('http://localhost:8081/api/plans/share')
      .then((res) => {
        if (!res.ok) throw new Error('Network response was not ok');
        return res.json();
      })
      .then((data) => {
        setPlans(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch((err) => {
        console.error("데이터 로딩 실패:", err);
        setPlans([]);
        setLoading(false);
      });
  }, [isAuthorized]);

  if (loadingAuth) {
    return (
      <div style={{ padding: '40px', textAlign: 'center', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <p>로딩 중...</p>
      </div>
    );
  }

  if (!isAuthorized) {
    return null;
  }

  if (loading) return <div className={styles.container}>로딩 중...</div>;

  return (
    <div className={styles.container}>
      <header className={styles.headerSection}>
        <div>
           <h1 className={styles.headerTitle}>공유 플래너</h1>
           <p className={styles.headerDesc}>다른 여행자들이 만든 전북 여행 일정을 둘러보세요.</p>
        </div>
      </header>

      <main className={styles.grid}>
        {plans.length > 0 ? (
          plans.map((plan) => (
            /* 2. 카드 전체를 Link로 감쌉니다. 주소는 /plan/detail/[id] */
            <Link href={`/plan/detail/${plan.id}`} key={plan.id} className={styles.cardLink}>
              <article className={styles.card}>
                <div className={styles.imageWrapper}>
                  <img src={plan.image} alt={plan.title} className={styles.cardImage} />
                  <span className={styles.regionBadge}>{plan.regions}</span>
                </div>
                <div className={styles.cardContent}>
                  <h2 className={styles.cardTitle}>{plan.title}</h2>
                  <p className={styles.cardDesc}>{plan.description}</p>
                  
                  <div className={styles.metaRow}>
                    <span><CalendarDays size={13} />{plan.duration}</span>
                    <span><MapPin size={13} />{plan.regions.join(', ')}</span>
                  </div>
                  <div className={styles.cardBottom}>
                    <span className={styles.author}><UserRound size={14} />{plan.nickName}</span>
                  </div>
                </div>
              </article>
            </Link>
          ))
        ) : (
          <p>공개된 여행 플랜이 없습니다.</p>
        )}
      </main>
    </div>
  );
}