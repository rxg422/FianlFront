'use client';

import { useState } from 'react';
import styles from './LoginModal.module.css';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8081/api';
const AUTH_BASE_URL = API_BASE_URL.replace(/\/api\/?$/, '').replace(/\/$/, '');

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

type PolicyType = 'terms' | 'privacy';

const policyContent: Record<PolicyType, { title: string; body: string[] }> = {
  terms: {
    title: '이용약관 안내',
    body: [
      '전북로는 전북 관광지, 문화재, 여행 플래너 정보를 제공하는 서비스입니다.',
      '회원은 소셜 로그인으로 서비스를 이용할 수 있으며, 관심 목록, 리뷰, 플래너 등 개인화 기능을 사용할 수 있습니다.',
      '서비스 이용 중 타인의 권리를 침해하거나 부적절한 콘텐츠를 등록하는 행위는 제한될 수 있습니다.',
      '상세 약관 페이지는 정식 서비스 배포 단계에서 별도 문서로 제공할 예정입니다.',
    ],
  },
  privacy: {
    title: '개인정보처리방침 안내',
    body: [
      '전북로는 소셜 로그인 제공자로부터 이메일, 닉네임, 프로필 이미지 등 서비스 이용에 필요한 최소 정보를 전달받을 수 있습니다.',
      '수집된 정보는 회원 식별, 마이페이지 표시, 관심 목록 및 리뷰 관리 목적으로 사용됩니다.',
      '회원탈퇴 시 회원 상태는 비활성화 처리되며, 운영 정책에 따라 필요한 기록만 일정 기간 보관될 수 있습니다.',
      '상세 개인정보처리방침은 정식 서비스 배포 단계에서 별도 문서로 제공할 예정입니다.',
    ],
  },
};

const LoginModal = ({ isOpen, onClose }: Props) => {
  const [policyType, setPolicyType] = useState<PolicyType | null>(null);

  if (!isOpen) return null;

  const selectedPolicy = policyType ? policyContent[policyType] : null;

  const handleKakaoLogin = () => {
    window.location.href = `${AUTH_BASE_URL}/oauth2/authorization/kakao`;
  };

  const handleNaverLogin = () => {
    window.location.href = `${AUTH_BASE_URL}/oauth2/authorization/naver`;
  };

  const handleGoogleLogin = () => {
    window.location.href = `${AUTH_BASE_URL}/oauth2/authorization/google`;
  };

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
        <button className={styles.closeBtn} onClick={onClose}>✕</button>

        <div className={styles.header}>
          <h2>전북로 시작하기</h2>
          <p>소셜 계정으로 간편하게 로그인하세요.</p>
        </div>

        <div className={styles.socialButtons}>
          <button className={`${styles.socialBtn} ${styles.kakao}`} onClick={handleKakaoLogin}>
            <span className={styles.icon}>💬</span> 카카오로 시작하기
          </button>
          <button className={`${styles.socialBtn} ${styles.naver}`} onClick={handleNaverLogin}>
            <span className={styles.icon}>N</span> 네이버로 시작하기
          </button>
          <button className={`${styles.socialBtn} ${styles.google}`} onClick={handleGoogleLogin}>
            <span className={styles.icon}>G</span> Google로 시작하기
          </button>
        </div>

        <div className={styles.footer}>
          <p>
            로그인 시 전북로의{' '}
            <button type="button" onClick={() => setPolicyType('terms')}>이용약관</button>
            {' '}및{' '}
            <button type="button" onClick={() => setPolicyType('privacy')}>개인정보처리방침</button>
            에 동의하게 됩니다.
          </p>
        </div>

        {selectedPolicy && (
          <div className={styles.policyOverlay} onClick={() => setPolicyType(null)}>
            <section className={styles.policyModal} onClick={(event) => event.stopPropagation()}>
              <div className={styles.policyHeader}>
                <h3>{selectedPolicy.title}</h3>
                <button type="button" onClick={() => setPolicyType(null)}>닫기</button>
              </div>
              <div className={styles.policyBody}>
                {selectedPolicy.body.map((text) => (
                  <p key={text}>{text}</p>
                ))}
              </div>
            </section>
          </div>
        )}
      </div>
    </div>
  );
};

export default LoginModal;
