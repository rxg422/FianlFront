'use client';
import { useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Suspense } from 'react';

function OAuth2CallbackContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const accessToken = searchParams.get('accessToken') ?? searchParams.get('token') ?? searchParams.get('access_token') ?? searchParams.get('jwt');
  const refreshToken = searchParams.get('refreshToken') ?? searchParams.get('refresh_token');
  const error = searchParams.get('error');

  useEffect(() => {
    const handleToken = (token: string, refresh?: string) => {
      if (!token) {
        router.replace('/');
        return;
      }

      localStorage.setItem('accessToken', token);
      if (refresh) {
        localStorage.setItem('refreshToken', refresh);
      }

      window.dispatchEvent(new Event('tokenUpdated'));

      try {
        const base64 = token
          .split('.')[1]
          .replace(/-/g, '+')
          .replace(/_/g, '/');
        const payload = JSON.parse(
          decodeURIComponent(
            atob(base64)
              .split('')
              .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
              .join('')
          )
        );
        const redirectPath =
          payload.nicknameSet === false ? '/nickname-setup' : '/';
        router.replace(redirectPath);
      } catch (e) {
        console.error('Token decode error:', e);
        router.replace('/');
      }
    };

    const handleMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      if (event.data.type === 'OAUTH2_TOKEN') {
        handleToken(
          event.data.accessToken ?? event.data.token ?? event.data.access_token ?? event.data.jwt,
          event.data.refreshToken ?? event.data.refresh_token,
        );
      }
    };

    window.addEventListener('message', handleMessage);

    if (error) {
      if (error === 'blocked') {
        router.replace('/?loginError=blocked');
      } else {
        router.replace('/?loginError=' + encodeURIComponent(error));
      }
    } else if (accessToken) {
      handleToken(accessToken, refreshToken ?? undefined);
    }

    return () => {
      window.removeEventListener('message', handleMessage);
    };
  }, [accessToken, refreshToken, error, router]);

  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh', fontSize: '1rem', color: '#7A6A58' }}>
      로그인 처리 중...
    </div>
  );
}

export default function OAuth2Callback() {
  return (
    <Suspense fallback={
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh', fontSize: '1rem', color: '#7A6A58' }}>
        로그인 처리 중...
      </div>
    }>
      <OAuth2CallbackContent />
    </Suspense>
  );
}