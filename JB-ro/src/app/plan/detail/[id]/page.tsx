'use client';

import React, { useEffect, useRef, useState, use } from 'react';
import Script from 'next/script';
import { MapPin, Sparkles, UserRound } from 'lucide-react';
import styles from './Detail.module.css';

const DAY_COLORS = ['#e53935', '#1e88e5', '#43a047', '#fb8c00', '#8e24aa', '#00acc1', '#6d4c41'];

export default function SharedPlanDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [loading, setLoading] = useState(true);
  const [plan, setPlan] = useState<any>(null);
  const mapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch(`http://localhost:8081/api/plans/detail/${id}`)
      .then(res => {
        if (!res.ok) throw new Error('Network error');
        return res.json();
      })
      .then(data => {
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

      plan.days.forEach((day: any, idx: number) => {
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

  const regions = plan.region
    ? String(plan.region).split(',').map((region: string) => region.trim()).filter(Boolean)
    : [];

  const themes = plan.theme
    ? String(plan.theme).split(',').map((theme: string) => theme.trim()).filter(Boolean)
    : [];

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
          <p className={styles.courseDesc}>{plan.summary}</p>

          <div className={styles.metaBadges}>
            {regions.map((region: string) => (
              <span key={`region-${region}`} className={styles.metaBadge}>
                <MapPin size={14} />
                {region}
              </span>
            ))}

            {themes.map((theme: string) => (
              <span key={`theme-${theme}`} className={styles.metaBadge}>
                <Sparkles size={14} />
                {theme}
              </span>
            ))}
          </div>

          <p className={styles.authorName}>
            <UserRound size={14} style={{ marginRight: 4 }} />
            {plan.author} 님의 플랜
          </p>
        </header>

        <div className={styles.mainContent}>
          <div className={styles.itinerarySection}>
            {plan.days.map((day: any) => (
              <div key={day.day} className={styles.dayGroup}>
                <div className={styles.dayHeader}>
                  <span className={styles.dayLabel}>DAY {day.day}</span>
                </div>

                <div className={styles.placeList}>
                  {day.schedule?.map((place: any) => (
                    <div key={place.order} className={styles.placeItem}>
                      <div className={styles.placeCard}>
                        <img src={place.firstImage2 || '/planner/planImg.png'} alt={place.title} />

                        <div className={styles.placeInfo}>
                          <h4>
                            {place.title}
                            <span style={{ fontSize: 12, color: '#888' }}>
                              [{place.category}]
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
            <div className={styles.sideCard}>
              <h3 className={styles.sideTitle}>코스 지도</h3>
              <div ref={mapRef} style={{ width: '100%', height: '350px', borderRadius: '12px' }} />
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}