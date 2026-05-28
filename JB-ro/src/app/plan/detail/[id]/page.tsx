'use client';

import React, { useEffect, useRef, useState, use } from 'react';
import Script from 'next/script';
import { Heart, MapPin, Sparkles, UserRound } from 'lucide-react';
import styles from './Detail.module.css';
import api from '@/utils/api';

const DAY_COLORS = ['#e53935', '#1e88e5', '#43a047', '#fb8c00', '#8e24aa', '#00acc1', '#6d4c41'];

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
  visitOrder: number;
  contentId: number;
  title: string;
  categoryId: number;
  firstImage2: string;
  reason: string;
  mapX: number;
  mapY: number;
}

export default function SharedPlanDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [loading, setLoading] = useState(true);
  const [plan, setPlan] = useState<Planner | null>(null);
  const mapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch(`http://localhost:8081/api/plans/detail/${id}`)
      .then(res => {
        if (!res.ok) throw new Error('Network error');
        return res.json();
      })
      .then(data => {
        console.log(data);
        setPlan(data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, [id]);

  const drawMap = () => {
    if (!plan?.days || !mapRef.current) return;

    const kakao = (window as any).kakao;
    if (!kakao?.maps) return;

    kakao.maps.load(() => {
      const map = new kakao.maps.Map(mapRef.current, {
        center: new kakao.maps.LatLng(35.8242, 127.148),
        level: 7,
      });

      const bounds = new kakao.maps.LatLngBounds();
      let markerOrder = 1;

      plan.days.forEach((day: DayPlan, idx: number) => {
        const color = DAY_COLORS[idx % DAY_COLORS.length];
        const path: any[] = [];

        day.schedule?.forEach((place: any) => {
          if (!place.mapX || !place.mapY) return;

          const pos = new kakao.maps.LatLng(place.mapY, place.mapX);
          path.push(pos);
          bounds.extend(pos);

          const content = `
            <div style="width:24px;height:24px;background:${color};color:white;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:10px;font-weight:bold;border:2px solid white;">
              ${markerOrder++}
            </div>
          `;

          new kakao.maps.CustomOverlay({ position: pos, content }).setMap(map);
        });

        if (path.length > 1) {
          new kakao.maps.Polyline({
            map,
            path,
            strokeWeight: 3,
            strokeColor: color,
            strokeOpacity: 0.7,
          }).setMap(map);
        }
      });

      if (!bounds.isEmpty()) map.setBounds(bounds);
    });
  };

  useEffect(() => {
    if (!loading && plan) drawMap();
  }, [loading, plan]);

  if (loading) return <div className={styles.loading}>정보를 불러오는 중입니다...</div>;
  if (!plan || !plan.days) return <div className={styles.loading}>플랜 정보를 찾을 수 없습니다.</div>;

  const regions = plan.regions
    ? String(plan.regions).split(',').map((region: string) => region.trim()).filter(Boolean)
    : [];

  const themes = plan.themas
    ? String(plan.themas).split(',').map((theme: string) => theme.trim()).filter(Boolean)
    : [];

  const savePlan = () => {
    api.post('api/plans/insertPlan', plan);
    alert("플래너에 저장되었습니다.");
  }

  return (
    <>
      <Script
        src={`//dapi.kakao.com/v2/maps/sdk.js?appkey=${process.env.NEXT_PUBLIC_KAKAO_MAP_KEY}&autoload=false`}
        onLoad={drawMap}
      />

      <div className={styles.container}>
        <header className={styles.headerCard}>
          <div className={styles.badgeAi}>사용자 공유 코스</div>
          <h1 className={styles.courseTitle}>{plan.title}</h1>
          <p className={styles.courseDesc}>{plan.description}</p>

          <div className={styles.metaBadges}>
            {regions.map((region: string) => (
              <span key={`region-${region}`} className={styles.metaBadge}>
                <MapPin size={14} />
                {region}
              </span>
            ))}
          </div>
          <div>
            {themes.map((theme: string) => (
              <span key={`theme-${theme}`} className={styles.metaBadge}>
                <Sparkles size={14} />
                {theme}
              </span>
            ))}
          </div>

          <p className={styles.authorName}>
            <UserRound size={14} style={{ marginRight: 4 }} />
            {plan.nickName} 님의 플랜
          </p>
        </header>

        <div className={styles.mainContent}>
          <div className={styles.itinerarySection}>
            {plan.days.map((day: DayPlan) => (
              <div key={day.day} className={styles.dayGroup}>
                <div className={styles.dayHeader}>
                  <span className={styles.dayLabel}>DAY {day.day}</span>
                </div>

                <div className={styles.placeList}>
                  {day.schedule?.map((place: Place) => (
                    <div key={place.visitOrder} className={styles.placeItem}>
                      <div className={styles.placeCard}>
                        <img src={place.firstImage2 || '/planner/planImg.png'} alt={place.title} />

                        <div className={styles.placeInfo}>
                          <h4>
                            {place.title}
                            <span style={{ fontSize: 12, color: '#888' }}>
                              [{place.categoryId==1 ? "관광지" : place.categoryId==2 ? "음식점" : "숙소"}]
                            </span>
                          </h4>
                          <p>{place.reason}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <aside className={styles.sidebar}>

            {/* 지도 */}
            <div className={styles.sideCard}>
              <h3 className={styles.sideTitle}>코스 지도</h3>
              <div
                ref={mapRef}
                style={{
                  width: '100%',
                  height: '300px',
                  borderRadius: '12px',
                  background: '#eee',
                }}
              />
            </div>

            {/* 코스 정보 */}
            <div className={styles.sideCard}>
              <h3 className={styles.sideTitle}>코스 정보</h3>
              <p>총 {plan.days.length}일 일정</p>

              {/* 날짜별 색상 범례 */}
              <div
                style={{
                  marginTop: '12px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '6px',
                }}
              >
                {plan.days.map((day, index) => (
                  <div
                    key={day.day}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      fontSize: '12px',
                    }}
                  >
                    <span
                      style={{
                        width: '12px',
                        height: '12px',
                        borderRadius: '50%',
                        backgroundColor:
                          DAY_COLORS[index % DAY_COLORS.length],
                        display: 'inline-block',
                      }}
                    />
                    DAY {day.day}
                  </div>
                ))}
              </div>
            </div>

            {/* 저장 버튼 */}
            <button className={styles.saveBtn} onClick={savePlan}>
              <Heart size={18} fill="white" />
              내 플래너에 추가하기
            </button>

          </aside>

          {/* 저장 버튼 */}

        </div>
      </div>
    </>
  );
}