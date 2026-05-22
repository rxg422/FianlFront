'use client';

import { useEffect, useState, useRef } from 'react';
import axios from 'axios';
import styles from '@/app/AdminPage/AdminPage.module.css';
import AdminCoursePlaceSearch from './AdminCoursePlaceSearch';

interface PlaceSearchItem {
  contentId: number;
  title: string;
  addr1: string;
  firstImage: string | null;
}

interface CoursePlaceItem {
  placeId: number;
  placeTitle: string;
  placeDesc: string;
  placeOrder: number;
}

interface CourseDayItem {
  courseDayId?: number;
  dayNo: number;
  dayTitle: string;
  places: CoursePlaceItem[];
}

interface LdongItem {
  lDongSignguCd: number;
  lDongSignguNm: string;
}

interface AdminCourseFormProps {
  courseId?: number;
  onBack: () => void;
  onSaved: () => void;
}

export default function AdminCourseForm({ courseId, onBack, onSaved }: AdminCourseFormProps) {
  const isEdit = !!courseId;
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [ldongList, setLdongList] = useState<LdongItem[]>([]);
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [duration, setDuration] = useState('');
  const [region, setRegion] = useState<number | ''>('');
  const [theme, setTheme] = useState('');
  const [totalDistance, setTotalDistance] = useState('');
  const [historyYear, setHistoryYear] = useState('');
  const [historySummary, setHistorySummary] = useState('');
  const [introTitle, setIntroTitle] = useState('');
  const [introText, setIntroText] = useState('');
  const [heroImage, setHeroImage] = useState('');
  const [activeYn, setActiveYn] = useState('Y');
  const [days, setDays] = useState<CourseDayItem[]>([
    { dayNo: 1, dayTitle: 'DAY 1', places: [] }
  ]);
  const [tips, setTips] = useState<string[]>(['']);
  const [showPlaceSearch, setShowPlaceSearch] = useState<{ dayIndex: number } | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const autoResize = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    e.target.style.height = 'auto';
    e.target.style.height = e.target.scrollHeight + 'px';
  };

  const autoResizeOnFocus = (e: React.FocusEvent<HTMLTextAreaElement>) => {
    e.target.style.height = 'auto';
    e.target.style.height = e.target.scrollHeight + 'px';
  };

  // textarea 전체 높이 자동 조절
  useEffect(() => {
    const textareas = document.querySelectorAll('textarea');
    textareas.forEach(textarea => {
      textarea.style.height = 'auto';
      textarea.style.height = textarea.scrollHeight + 'px';
    });
  }, [historySummary, introText, days, tips]);

  // LDONG 목록 로드
  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    axios.get('/api/admin/courses/ldong', {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => setLdongList(res.data))
      .catch(err => console.error(err));
  }, []);

  // 수정 모드면 기존 데이터 로드
  useEffect(() => {
    if (!isEdit) return;
    const token = localStorage.getItem('accessToken');
    setLoading(true);
    axios.get(`/api/admin/courses/${courseId}`, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => {
        const d = res.data;
        setTitle(d.title ?? '');
        setSubtitle(d.subtitle ?? '');
        setDuration(d.duration ?? '');
        setRegion(d.region ?? '');
        setTheme(d.theme ?? '');
        setTotalDistance(d.totalDistance ?? '');
        setHistoryYear(d.historyYear ?? '');
        setHistorySummary(d.historySummary ?? '');
        setIntroTitle(d.introTitle ?? '');
        setIntroText(d.introText ?? '');
        setHeroImage(d.heroImage || '');
        setActiveYn(d.activeYn ?? 'Y');
        setDays(d.days?.length > 0 ? d.days : [{ dayNo: 1, dayTitle: 'DAY 1', places: [] }]);
        setTips(d.tips?.length > 0 ? d.tips : ['']);
      })
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, [courseId, isEdit]);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const token = localStorage.getItem('accessToken');
    const formData = new FormData();
    formData.append('image', file);
    try {
      const res = await axios.post('/api/admin/courses/image', formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        }
      });
      setHeroImage(res.data.imageUrl);
    } catch (err) {
      console.error(err);
      alert('이미지 업로드 실패했습니다.');
    }
    e.target.value = '';
  };

  const addDay = () => {
    setDays(prev => [...prev, {
      dayNo: prev.length + 1,
      dayTitle: `DAY ${prev.length + 1}`,
      places: []
    }]);
  };

  const removeDay = (index: number) => {
    if (days.length <= 1) return;
    setDays(prev => prev.filter((_, i) => i !== index));
  };

  const addPlace = (dayIndex: number, place: PlaceSearchItem) => {
    setDays(prev => prev.map((day, i) => {
      if (i !== dayIndex) return day;
      return {
        ...day,
        places: [...day.places, {
          placeId: place.contentId,
          placeTitle: place.title,
          placeDesc: '',
          placeOrder: day.places.length + 1
        }]
      };
    }));
    setShowPlaceSearch(null);
  };

  const removePlace = (dayIndex: number, placeIndex: number) => {
    setDays(prev => prev.map((day, i) => {
      if (i !== dayIndex) return day;
      const newPlaces = day.places
        .filter((_, pi) => pi !== placeIndex)
        .map((p, pi) => ({ ...p, placeOrder: pi + 1 }));
      return { ...day, places: newPlaces };
    }));
  };

  const updatePlaceDesc = (dayIndex: number, placeIndex: number, desc: string) => {
    setDays(prev => prev.map((day, i) => {
      if (i !== dayIndex) return day;
      return {
        ...day,
        places: day.places.map((p, pi) =>
          pi === placeIndex ? { ...p, placeDesc: desc } : p
        )
      };
    }));
  };

  const addTip = () => setTips(prev => [...prev, '']);

  const removeTip = (index: number) => {
    if (tips.length <= 1) return;
    setTips(prev => prev.filter((_, i) => i !== index));
  };

  const updateTip = (index: number, value: string) => {
    setTips(prev => prev.map((t, i) => i === index ? value : t));
  };

  const handleSave = async () => {
    if (!title.trim()) { alert('제목을 입력해주세요.'); return; }
    const token = localStorage.getItem('accessToken');
    setSaving(true);
    const payload = {
      title, subtitle, duration,
      region: region || null,
      theme, totalDistance, historyYear,
      historySummary, introTitle, introText,
      heroImage, activeYn,
      days: days.map((day, i) => ({
        dayNo: i + 1,
        dayTitle: day.dayTitle,
        places: day.places.map((p, pi) => ({
          placeId: p.placeId,
          placeDesc: p.placeDesc,
          placeOrder: pi + 1
        }))
      })),
      tips: tips.filter(t => t.trim())
    };

    try {
      if (isEdit) {
        await axios.put(`/api/admin/courses/${courseId}`, payload, {
          headers: { Authorization: `Bearer ${token}` }
        });
        alert('수정되었습니다.');
      } else {
        await axios.post('/api/admin/courses', payload, {
          headers: { Authorization: `Bearer ${token}` }
        });
        alert('등록되었습니다.');
      }
      onSaved();
    } catch (err) {
      console.error(err);
      alert('저장 실패했습니다.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className={styles.emptyState}>로딩 중...</div>;

  return (
    <div className={styles.contentSection}>
      <h2>{isEdit ? '코스 수정' : '코스 등록'}</h2>

      {/* 기본 정보 */}
      <div className={styles.sectionBox}>
        <h3>기본 정보</h3>
        <div className={styles.formGrid}>
          <div className={styles.formField}>
            <label className={styles.formLabel}>제목 *</label>
            <input
              className={styles.formInput}
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="코스 제목"
            />
          </div>
          <div className={styles.formField}>
            <label className={styles.formLabel}>부제목</label>
            <input
              className={styles.formInput}
              value={subtitle}
              onChange={e => setSubtitle(e.target.value)}
              placeholder="코스 부제목"
            />
          </div>
          <div className={styles.formField}>
            <label className={styles.formLabel}>지역</label>
            <select
              className={styles.formSelect}
              value={region}
              onChange={e => setRegion(Number(e.target.value))}
            >
              <option value="">지역 선택</option>
              {ldongList.map(l => (
                <option key={l.lDongSignguCd} value={l.lDongSignguCd}>
                  {l.lDongSignguNm}
                </option>
              ))}
            </select>
          </div>
          <div className={styles.formField}>
            <label className={styles.formLabel}>테마</label>
            <input
              className={styles.formInput}
              value={theme}
              onChange={e => setTheme(e.target.value)}
              placeholder="예: 조선·전주·역사탐방"
            />
          </div>
          <div className={styles.formField}>
            <label className={styles.formLabel}>소요시간</label>
            <input
              className={styles.formInput}
              value={duration}
              onChange={e => setDuration(e.target.value)}
              placeholder="예: 1박 2일"
            />
          </div>
          <div className={styles.formField}>
            <label className={styles.formLabel}>총거리</label>
            <input
              className={styles.formInput}
              value={totalDistance}
              onChange={e => setTotalDistance(e.target.value)}
              placeholder="예: 약 8.5km"
            />
          </div>
          <div className={styles.formField}>
            <label className={styles.formLabel}>역사 연도</label>
            <input
              className={styles.formInput}
              value={historyYear}
              onChange={e => setHistoryYear(e.target.value)}
              placeholder="예: 조선시대"
            />
          </div>
          <div className={styles.formField}>
            <label className={styles.formLabel}>활성화</label>
            <select
              className={styles.formSelect}
              value={activeYn}
              onChange={e => setActiveYn(e.target.value)}
            >
              <option value="Y">활성</option>
              <option value="N">비활성</option>
            </select>
          </div>
          <div className={`${styles.formField} ${styles.formFieldFull}`}>
            <label className={styles.formLabel}>역사 요약</label>
            <textarea
              className={styles.formTextarea}
              value={historySummary}
              onChange={e => { setHistorySummary(e.target.value); autoResize(e); }}
              onFocus={autoResizeOnFocus}
              placeholder="역사 요약 내용"
              rows={1}
            />
          </div>
          <div className={styles.formField}>
            <label className={styles.formLabel}>인트로 제목</label>
            <input
              className={styles.formInput}
              value={introTitle}
              onChange={e => setIntroTitle(e.target.value)}
              placeholder="인트로 제목"
            />
          </div>
          <div className={`${styles.formField} ${styles.formFieldFull}`}>
            <label className={styles.formLabel}>인트로 내용</label>
            <textarea
              className={styles.formTextarea}
              value={introText}
              onChange={e => { setIntroText(e.target.value); autoResize(e); }}
              onFocus={autoResizeOnFocus}
              placeholder="인트로 내용"
              rows={1}
            />
          </div>
          <div className={`${styles.formField} ${styles.formFieldFull}`}>
  <label className={styles.formLabel}>대표 이미지</label>
  <div className={styles.heroImageRow}>
    <input
      ref={fileInputRef}
      type="file"
      accept="image/jpeg,image/png,image/webp"
      style={{ display: 'none' }}
      onChange={handleImageUpload}
    />
    {!heroImage ? (
      <button
        className={styles.btnSearch}
        type="button"
        onClick={() => fileInputRef.current?.click()}
      >
        파일 선택
      </button>
    ) : (
      <div className={styles.heroPreviewWrap}>
        <img src={heroImage} alt="대표 이미지 미리보기" className={styles.heroPreview} />
        <button
          className={styles.heroDeleteBtn}
          type="button"
          onClick={() => setHeroImage('')}
        >
          ✕
        </button>
      </div>
    )}
  </div>
</div>
        </div>
      </div>

      {/* DAY 구성 */}
      <div className={styles.sectionBox}>
        <div className={styles.sectionBoxHeader}>
          <h3>DAY 구성</h3>
          <button className={styles.btnPrimary} onClick={addDay}>+ DAY 추가</button>
        </div>
        {days.map((day, dayIndex) => (
          <div key={dayIndex} className={styles.dayBox}>
            <div className={styles.dayBoxHeader}>
              <input
                className={styles.formInput}
                value={day.dayTitle}
                onChange={e => setDays(prev => prev.map((d, i) =>
                  i === dayIndex ? { ...d, dayTitle: e.target.value } : d
                ))}
                placeholder={`DAY ${dayIndex + 1} 제목`}
              />
              {days.length > 1 && dayIndex === days.length - 1 && (
                <button className={styles.btnDanger} onClick={() => removeDay(dayIndex)}>삭제</button>
              )}
            </div>
            {day.places.map((place, placeIndex) => (
              <div key={placeIndex} className={styles.placeItem}>
                <span className={styles.placeOrder}>{placeIndex + 1}</span>
                <div className={styles.placeInfo}>
                  <strong>{place.placeTitle}</strong>
                  <textarea
                    className={styles.formTextarea}
                    value={place.placeDesc}
                    onChange={e => { updatePlaceDesc(dayIndex, placeIndex, e.target.value); autoResize(e); }}
                    onFocus={autoResizeOnFocus}
                    placeholder="장소 설명 (선택)"
                    rows={1}
                  />
                </div>
                <button
                  className={styles.btnDanger}
                  onClick={() => removePlace(dayIndex, placeIndex)}
                >
                  삭제
                </button>
              </div>
            ))}
            <button
              className={styles.btnSearch}
              onClick={() => setShowPlaceSearch({ dayIndex })}
            >
              + 장소 추가
            </button>
          </div>
        ))}
      </div>

      {/* 꿀팁 */}
      <div className={styles.sectionBox}>
        <div className={styles.sectionBoxHeader}>
          <h3>꿀팁</h3>
          <button className={styles.btnPrimary} onClick={addTip}>+ 팁 추가</button>
        </div>
        {tips.map((tip, index) => (
          <div key={index} className={styles.tipItem}>
            <span className={styles.placeOrder}>{index + 1}</span>
            <textarea
              className={styles.formTextarea}
              value={tip}
              onChange={e => { updateTip(index, e.target.value); autoResize(e); }}
              onFocus={autoResizeOnFocus}
              placeholder="팁 내용"
              rows={1}
            />
            {tips.length > 1 && (
              <button className={styles.btnDanger} onClick={() => removeTip(index)}>삭제</button>
            )}
          </div>
        ))}
      </div>

      {/* 액션 버튼 */}
      <div className={styles.actionRow}>
        <button className={styles.btnDefault} onClick={onBack}>취소</button>
        <button className={styles.btnPrimary} onClick={handleSave} disabled={saving}>
          {saving ? '저장 중...' : isEdit ? '수정완료' : '등록완료'}
        </button>
      </div>

      {/* 여행지 검색 모달 */}
      {showPlaceSearch && (
        <AdminCoursePlaceSearch
          onSelect={(place) => addPlace(showPlaceSearch.dayIndex, place)}
          onClose={() => setShowPlaceSearch(null)}
        />
      )}
    </div>
  );
}