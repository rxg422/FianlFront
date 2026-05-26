'use client';

import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import styles from './HistoryAI.module.css';
import { Send, Bot } from 'lucide-react';
import api from '@/utils/api'; // getGeminiResponse는 삭제합니다.

interface Message {
  id: string;
  sender: 'user' | 'bot';
  text: string;
}



// React key 중복 방지를 위한 고유 ID 생성 함수
const createMessageId = () => {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }

  return `${Date.now()}-${Math.random()}`;
};

const History = () => {
  const router = useRouter();
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [loadingAuth, setLoadingAuth] = useState(true);
  const [messages, setMessages] = useState<Message[]>([
    { id: createMessageId(), sender: 'bot', text: '안녕하세요! 전북 역사 AI 챗봇입니다. 원하시는 시대나 인물, 지역에 대해 무엇이든 물어보세요.' },
  ]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messageAreaRef = useRef<HTMLDivElement>(null);
  const hasLoadedHistoryRef = useRef(false);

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

  const suggestions = [
    '후백제를 세운 견훤은 어떤 사람이야?',
    '전주 한옥마을의 유래를 알려줘',
    '군산 근대화 거리 추천 코스 있어?',
    '조선왕조 발상지 유적지 추천해줘',
  ];

  // 채팅창 내부 스크롤만 맨 아래로 이동
  const scrollToBottom = () => {
    const el = messageAreaRef.current;
    if (!el) return;

    el.scrollTop = el.scrollHeight;
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  // [이전 내역 불러오기] - 기존 백엔드 API 유지
  useEffect(() => {
    // Next.js 개발 모드에서 useEffect가 두 번 실행되어 내역이 중복 추가되는 것을 방지
    if (hasLoadedHistoryRef.current) return;
    hasLoadedHistoryRef.current = true;

    const loadHistory = async () => {
      try {
        const user = await api.get('/api/auth/me');
        const userNo = user.data.memberId;

        const response = await api.get('/api/chat/history', {params: {userNo: userNo}}) ?? "";

        console.log(response);

        if (response.data && response.data.length > 0) {
          const historyMsgs: Message[] = [];
          response.data.forEach((item: any, index: number) => {
            historyMsgs.push({ id: `history-${index}-user-${createMessageId()}`, sender: 'user', text: item.question });
            historyMsgs.push({ id: `history-${index}-bot-${createMessageId()}`, sender: 'bot', text: item.answer });
          });
          setMessages(prev => [...prev, ...historyMsgs]);
        }
      } catch (error) {
        console.error("내역 로드 실패:", error);
      }
    };
    loadHistory();
  }, []);

  /**
   * 메시지 전송 핸들러 (백엔드 에이전트 호출로 수정)
   */
  const handleSendMessage = async (text: string) => {
    if (!text.trim() || isLoading) return;

    // 1. 화면에 사용자 메시지 즉시 추가
    const userMsgId = createMessageId();
    setMessages(prev => [...prev, { id: userMsgId, sender: 'user', text }]);
    setInputText('');
    setIsLoading(true);

    try {
      const user = await api.get('/api/auth/me');
      const userNo = user.data.memberId;
      // 2. [수정 포인트] 프론트 직접 호출 대신 백엔드 Grok 에이전트 호출
      // 백엔드 컨트롤러에 새로 만들 'chat/save' 엔드포인트를 호출합니다.
      const response = await api.post('/api/chat/save', { 
        userId: userNo,
        question: text 
      });

      // 3. 백엔드에서 받은 Grok의 답변을 화면에 추가
      const aiReply = response.data.answer; 

      setMessages(prev => [...prev, {
        id: createMessageId(),
        sender: 'bot',
        text: aiReply,
      }]);

    } catch (error) {
      console.error("에이전트 응답 에러:", error);
      setMessages(prev => [...prev, {
        id: createMessageId(),
        sender: 'bot',
        text: "죄송합니다. 서버와 연결할 수 없습니다. 잠시 후 다시 시도해주세요.",
      }]);
    } finally {
      setIsLoading(false);
    }
  };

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

  return (
    <div className={styles.chatPage}>
      <div className={styles.chatContainer}>
        <header className={styles.chatHeader}>
          <div className={styles.botProfile}><Bot size={28} /></div>
          <div className={styles.headerInfo}>
            <h2>전북 역사 AI 챗봇</h2>
            <p>나만의 역사 해설사</p>
          </div>
        </header>

        <div className={styles.messageArea} ref={messageAreaRef}>
          {messages.map((msg) => (
            <div key={msg.id} className={`${styles.messageWrapper} ${msg.sender === 'user' ? styles.isUser : styles.isBot}`}>
              {msg.sender === 'bot' && <div className={styles.botIcon}><Bot size={18} /></div>}
              <div className={styles.messageBubble}>{msg.text}</div>
            </div>
          ))}
          {/* 로딩 표시 */}
          {isLoading && (
            <div className={`${styles.messageWrapper} ${styles.isBot}`}>
              <div className={styles.botIcon}><Bot size={18} /></div>
              <div className={styles.messageBubble}>역사 기록을 찾는 중입니다...</div>
            </div>
          )}
        </div>

        <div className={styles.inputArea}>
          <div className={styles.suggestions}>
            {suggestions.map((s) => (
              <button 
                key={s} 
                onClick={() => handleSendMessage(s)} 
                className={styles.suggestBtn}
                disabled={isLoading}
              >
                {s}
              </button>
            ))}
          </div>

          <form className={styles.inputForm} onSubmit={(e) => { e.preventDefault(); handleSendMessage(inputText); }}>
            <input
              type="text"
              placeholder={isLoading ? "답변을 생성 중입니다..." : "궁금한 역사를 물어보세요..."}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              disabled={isLoading}
            />
            <button type="submit" disabled={!inputText.trim() || isLoading} className={styles.sendBtn}>
              <Send size={20} />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default History;